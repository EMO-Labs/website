---
title: 自動清理映像檔，但絕不誤刪：Container Desk 的 7 天保留設計
description: 容器映像檔越積越多，自動清理很方便，但刪錯一個就可能讓服務起不來。本文拆解 Container Desk 如何判斷「誰還在用」、處理同一映像的多個名稱、防止時鐘倒退，並在每次刪除前重新確認。
date: 2026-12-09
author: 龍禹丞
tags: [macOS, Swift, 容器, Apple Container]
repo: https://github.com/eqwgeryfgbdf/AppleContainer-Desktop
related:
  href: /works/container-desk/
  label: Container Desk
---

用容器開發一陣子，硬碟就會被映像檔塞滿：測試過的版本、拉下來看看的工具、升級後留下的舊版。手動清理很麻煩，但自動清理有個致命風險——**刪掉一個其實還在用的映像，下一次啟動容器就會失敗。**

[Container Desk](/works/container-desk/) 是我們為 Apple Container 引擎做的 macOS 圖形管理工具。1.1 版加入了「未使用映像檔自動清理」，預設從首次觀察到映像未被使用起保留 7 天，App 開啟期間每小時檢查一次。這篇文章說明我們怎麼讓這個功能「寧可不刪，也不刪錯」。

## 第一步：先把名稱統一

同一個映像可以有很多種寫法。`nginx`、`docker.io/nginx`、`index.docker.io/library/nginx:latest`，指的其實是同一個東西。如果比對時不統一，就可能誤判「沒有容器在用 `nginx`」——因為容器設定裡寫的是另一種寫法。

所以我們先把所有名稱正規化（以下為節錄並簡化的程式碼）：

```swift
static func normalized(_ reference: String) -> String {
    var r = reference
    let first = r.split(separator: "/").first.map(String.init) ?? ""
    if !r.contains("/") { r = "docker.io/library/" + r }            // nginx
    else if !first.contains("."), !first.contains(":"), first != "localhost" {
        r = "docker.io/" + r                                         // user/app
    }
    else if r.hasPrefix("index.docker.io/") { r = "docker.io/" + r.dropFirst(16) }
    // 沒有標籤也沒有 digest，補上 :latest
    if !r.contains("@"), !(r.split(separator: "/").last?.contains(":") ?? false) { r += ":latest" }
    return r
}
```

規則的判斷依據是：第一段如果含有 `.` 或 `:`（例如 `ghcr.io`、`localhost:5000`），代表它是倉庫位址；否則就是 Docker Hub 上的使用者名稱。

## 第二步：找出「受保護」的映像

以下映像一律不刪：

- 任何容器（不論執行中或已停止）正在使用的映像。
- 使用者手動釘選（pin）的映像。
- App 在「映像更新」功能中留下的備份標籤，用於回復舊版。

但只看名稱還不夠。**同一個映像可能有多個標籤**，也可能包含多個平台變體（variant），它們共用相同的 digest。只保護「容器設定中寫到的那個名稱」，同一份內容的其他名稱就可能被當成未使用。

所以我們用 digest 做「擴散」：只要一個映像和任何受保護的映像共用 digest，它也變成受保護；新加入的受保護映像又可能帶進更多 digest——一直重複，直到集合不再變化為止。

```swift
var changed = true
while changed {
    let before = protected
    for image in parsed where protected.contains(image.reference) {
        usedDigests.formUnion(image.digests)
    }
    for image in parsed where !image.digests.isDisjoint(with: usedDigests) {
        protected.insert(image.reference)
    }
    changed = before != protected
}
```

這在演算法上叫做求不動點（fixed point）。迴圈一定會停止，因為受保護集合只會變大，而映像數量是有限的。

## 第三步：計時要「看身分」，不只看名稱

每個未受保護的映像，會記錄「第一次被觀察到未使用的時間」，滿 7 天才成為刪除候選。

這裡有一個陷阱：**名稱相同，內容可能已經換過了**。例如今天重新拉了一次 `myapp:latest`，它其實是全新的映像，計時應該從頭開始，而不是延續舊版本的計時。

所以每個觀察紀錄除了名稱，還存了「身分」：所有 digest 加上建立時間。只要身分不同，就重新開始計時：

```swift
if state.observations[image.reference]?.identity != image.identity {
    state.observations[image.reference] =
        .init(identity: image.identity, digests: image.digests, unusedSince: now)
}
```

## 第四步：防止時鐘倒退

如果使用者把系統時間往回調，`now - unusedSince` 會算出奇怪的結果。我們的處理很保守：只要發現這次掃描的時間早於上次掃描，就把所有觀察紀錄清空，全部重新計時。

```swift
// A backward clock change must not turn observations into immediately eligible items.
if let last = state.lastScan, now < last { state.observations = [:] }
```

寧可多等 7 天，也不要因為時間錯亂而立刻刪掉一批映像。

## 第五步：刪除前再確認一次

找出候選清單之後，並不是一口氣全部刪掉。清單是幾秒前的快照，這段時間內，使用者可能剛好用某個映像建立了新容器。

所以每刪一個之前，都會：

1. **重新讀取一次**最新的映像與容器清單，重新計算保護集合。
2. **確認這個映像仍然是候選**，而且使用者沒有在過程中關閉清理功能。
3. 用**非強制**的刪除指令（不加 force），讓引擎自己再把關一次。
4. 刪除後立刻寫入紀錄，保留最近 50 筆刪除歷史。

```swift
for candidate in candidates {
    guard enabled() else { return }
    let fresh = try await inventory(state)
    let eligible = fresh.observe(&state, now: now, days: days)
    try save(state)
    guard eligible.contains(candidate), enabled() else { continue }
    _ = try await command(["image", "delete", "--", candidate.reference])
    ...
}
```

另外，**狀態檔寫入失敗就不刪除**。如果連紀錄都存不下來，就無法保證下次掃描的判斷正確。

## 第六步：看不懂就暫停

自動化最危險的時刻，是遇到沒預期過的狀況卻照樣執行。以下情況都會讓清理直接暫停，而不是猜測著繼續：

- 引擎回傳的映像或容器資料缺少必要欄位（名稱、digest、狀態）。
- 映像清單中出現重複的名稱。
- 狀態檔超過 8 MB，或版本號不是預期的版本。
- 偵測到正在執行的 BuildKit 建置容器——建置過程中使用的映像，不一定會出現在容器設定裡。

## 同樣的態度：Compose 匯入

這種「看不懂就停下來」的原則，也用在 Docker Compose 檔的匯入上。Container Desk 只支援經過驗證的設定子集，遇到不支援的寫法時，會直接指出是哪一個欄位，而不是默默忽略：

- YAML 錨點與別名（anchor／alias）、單一檔案中的多份文件：不支援。
- 未知的設定鍵：回報完整路徑，例如 `services.web.deploy`，請使用者移除或另外設定。
- 多行或跳脫字元的環境變數值：不支援。

默默忽略一個設定，使用者會以為容器已經照設定跑起來了；明確拒絕，雖然麻煩一點，但不會有「看起來成功、其實不對」的情況。

## 小結

- **先統一名稱**，比對才有意義。
- **用 digest 擴散保護範圍**，處理同一映像的多個名稱與變體。
- **計時綁定內容身分**，內容換了就重新計時。
- **時鐘倒退就重來**，寧可晚刪。
- **刪除前重新確認**，並使用非強制刪除。
- **資料看不懂就暫停**，不猜測、不強行。

Container Desk 是免費開源的專案，原始碼公開在 GitHub，功能介紹請見〈[Container Desk](/works/container-desk/)〉。
