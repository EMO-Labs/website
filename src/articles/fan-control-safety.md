---
title: 在 Mac 上安全地手動控制風扇：權限分離、心跳租約與自動恢復
description: 手動調整風扇轉速，最怕程式當掉後風扇停在低速。本文說明 Fan Control 如何用最小權限的輔助程式、12 秒心跳租約、先寫紀錄再改硬體，以及獨立的感測器監看，讓任何異常都會把風扇交回系統自動控制。
date: 2026-12-09
author: 龍禹丞
tags: [macOS, Swift, 系統程式, 安全設計]
repo: https://github.com/eqwgeryfgbdf/Fan-Control
related:
  href: /works/fan-control/
  label: Fan Control
---

讀取風扇轉速很簡單，難的是「寫入」。只要把風扇設成手動模式並調低轉速，接下來不論 App 當掉、使用者強制結束、電腦睡眠還是網路斷線，風扇都可能一直停在那個轉速，而晶片仍在發熱。

[Fan Control](/works/fan-control/) 是我們做的 macOS 選單列風扇工具。這篇文章不談介面，而是談它最核心的一個設計原則：**任何不確定的狀況，都要把風扇交回系統自動控制。**

## 讀取：透過 SMC，但不亂猜

Mac 的風扇與溫度資訊由 SMC（System Management Controller）提供，程式透過 IOKit 開啟 `AppleSMC` 服務，以四個字元的鍵值（例如 `F0Ac` 這類格式）讀寫資料。這部分的資料格式與鍵值對應參考了開源專案 Stats（MIT 授權），並在專案中保留授權聲明。

一個重要的原則是：**SMC 鍵值不是 Apple 公開、穩定的 API**，不同晶片的溫度感測器鍵值都不一樣。我們為 M1、M2、M3、M4 與常見的 Intel 機型分別維護對照表，遇到不認識的晶片時，寧可顯示「—」，也不把未知的鍵值當成 CPU 或 GPU 溫度：

```swift
// Additional generations are added only with a documented mapping.
// Unknown keys must not be relabelled as CPU/GPU temperatures.
if !chip.contains("Apple") { return (["TC0P", "TCAD"], ["TG0D", "TGDD"]) }
return ([], [])
```

顯示的「CPU 溫度」是該機型所有可讀、有效感測器的平均值，不是機殼溫度，也不是環境溫度。這些說明都寫在文件裡，避免使用者誤解數字的意義。

## 權限分離：App 不碰硬體

讀取感測器不需要管理員權限，但寫入風扇設定需要。我們沒有讓整個 App 以 root 執行，而是拆成兩個程式：

- **App**：一般權限，負責介面與顯示。
- **控制服務（helper）**：透過 Apple 的 `SMAppService` 註冊，經使用者在「系統設定 › 一般 › 登入項目與延伸功能」核准後才會執行。App 本身不收集、也不儲存管理員密碼。

兩者之間的通訊介面刻意做得很窄，只有四個動作：設定目標轉速、恢復自動、ping、心跳。**沒有任意寫入 SMC 鍵值、沒有執行 shell 指令、也沒有檔案路徑參數**。控制服務只接受同一個 Apple 開發團隊簽章、指定 bundle identifier 的 App 連線；App 也會反過來驗證控制服務的簽章。

即使 App 被攻破，攻擊者能做的也只有「設定一個在韌體允許範圍內的轉速」或「恢復自動」。

## 先寫紀錄，再改硬體

控制服務在改變任何風扇之前，會先把「我接管了哪些風扇」寫進一個只有 root 能讀寫的紀錄檔（權限 0600），然後才真正寫入硬體。

這個順序很關鍵：如果先改硬體、再寫紀錄，中間剛好當機，重新啟動後的服務根本不知道有風扇被改過。先寫紀錄，就算在任何時間點中斷，重新啟動的服務都能讀到紀錄、把那些風扇恢復自動。恢復失敗時，紀錄也會保留，之後持續重試。

寫入後也不是「送出指令就算成功」。程式會回讀風扇的模式與目標值，確認韌體真的接受了，才告訴使用者設定成功；而實際轉速需要一點時間才會穩定，介面上把「目標轉速」和「實際轉速」分開顯示。

## 心跳租約：12 秒沒消息就收回

手動控制是一份「租約（lease）」。App 必須定期送出心跳，證明自己還活著；控制服務若超過 12 秒沒收到心跳，就視為租約到期，自動恢復。

計時用的時鐘**包含睡眠時間**。否則電腦睡了一整晚，醒來時程式還以為租約只過了幾秒。App 也會在系統睡眠前與正常結束時，主動要求恢復自動。

會觸發自動恢復的情況包括：

| 情況 | 恢復原因 |
| --- | --- |
| App 連線中斷 | connectionLost |
| 超過 12 秒沒有心跳 | leaseExpired |
| 系統熱狀態達到 serious 或 critical | thermal |
| 感測器讀值持續失效 | sensors |
| 控制服務重新啟動或停止 | serviceRestart／serviceStopping |

## 心跳正常，不代表一切正常

這是我們在 v1.0.3 加入的設計：**介面還在回應、心跳也照常送出，並不代表硬體狀態是好的**。

因此控制服務在手動控制期間會自己獨立取樣。只要以下任一條件連續 3 秒成立，就會恢復自動，不管 App 的心跳多正常：

- 被接管的風扇讀不到轉速，或數值不合理（非有限數、負數、超過 20,000 RPM、模式不在預期範圍）。
- 開始手動控制時讀得到的 CPU 或 GPU 溫度，之後讀不到了。

```swift
if readable(current, fans: controller.journal.fans) {
    invalidSince = nil
} else {
    if invalidSince == nil { invalidSince = now }
    if now - (invalidSince ?? now) >= Self.sensorFailureSeconds {   // 3 秒
        try recover(reason: .sensors)
    }
}
```

## 先撤銷租約，再嘗試恢復

恢復流程的第一行，是把目前的擁有者清掉：

```swift
public func recover(reason: RecoveryReason) throws {
    // Revoke the lease before attempting recovery. A failed restore must remain
    // retryable even if the former client continues sending heartbeats.
    owner = nil; recoveryReason = reason
    try controller.restore()
    clearSession()
}
```

為什麼要先撤銷？假設恢復失敗了，而原本的 App 還在送心跳——如果租約沒撤銷，心跳會讓系統以為一切正常，恢復就再也不會重試。先撤銷，就保證「恢復」這件事一定會被持續追到完成。恢復完成之前，也不接受新的手動控制。

另外，如果發現是**別的程式**把風扇設成手動，我們不會默默搶過來接管。

## 測試：能模擬的就模擬，不能的就說清楚

核心邏輯被抽成獨立的 `FanCore` 模組，測試涵蓋：寫入前的數值範圍與非有限數檢查、改硬體前先寫紀錄、外部程式手動控制的處理、寫入失敗後的恢復、紀錄檔恢復、溫度缺失，以及心跳逾時邊界。感測器失效的情境用模擬硬體做故障注入。

同樣重要的是寫清楚**沒有測過什麼**：目前只有開發者的 M4 Mac mini 做過實機讀取、調速與恢復驗證；macOS 15、Intel 機型與實體多風扇調速都還沒有實機測試。能編譯出 Intel 版本，不等於在 Intel 機器上測試過。

## 小結

- **權限最小化**：介面與硬體控制分開，通訊介面只開放必要的動作。
- **先記錄、後動作**：任何時間點中斷都能恢復。
- **租約要會過期**：沉默就視為失聯，計時要包含睡眠。
- **獨立監看**：不因為上層看起來正常，就相信底層也正常。
- **失敗要能重試**：先撤銷租約，確保恢復一定會完成。

Fan Control 的原始碼公開在 GitHub，功能介紹與下載請見〈[Fan Control](/works/fan-control/)〉。
