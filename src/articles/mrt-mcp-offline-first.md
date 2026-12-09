---
title: 把捷運資料接上 AI：設計一個離線優先的 MCP 伺服器
description: 我們把 TDX 運輸資料與中央氣象署資料包成 17 個 MCP 工具，讓 AI 助理能查捷運票價、班距、出入口與天氣。本文說明權杖快取、離線優先、OData 查詢的設計，以及路線估算目前的限制。
date: 2026-12-09
author: 龍禹丞
tags: [MCP, LLM, Node.js, 開放資料]
related:
  href: /research/multimodal-ai-llm/
  label: 多模態 AI 與 LLM
---

在 2025 捷運盃黑客松，我們的作品〈Nxt-Gen 捷運 Go〉想改善一個常見的情況：客服機器人通常只能從預先寫好的常見問題裡挑答案。旅客如果問「從台北車站到信義安和要多少錢？」或「現在要下雨了，該從哪個出口出站？」，問法一變，機器人就答不上來。

大型語言模型（LLM）很會理解問題，但它不知道今天的票價、也不知道現在有沒有下雨。我們需要讓模型能「查資料」，而且查得到的必須是正確、最新的資料。這篇文章整理背後那個 MCP 伺服器的設計。

## MCP 是什麼，為什麼用它

MCP（Model Context Protocol）是一種開放協定，讓 AI 應用以統一的格式連接外部工具。伺服器端宣告「我有哪些工具、每個工具需要哪些參數」，AI 應用（例如 Claude Desktop 或 Cursor）就能在對話中自行判斷何時呼叫哪個工具。

好處是工具只要寫一次，就能接到不同的 AI 應用，不必為每個平台各寫一套整合程式。

## 17 個工具：捷運 12 個、天氣 5 個

我們把資料來源拆成小而明確的工具，每個工具只做一件事：

| 類別 | 工具 |
| --- | --- |
| 路網與車站 | `get_metro_network`、`get_metro_stations`、`get_metro_station_exit`、`get_metro_station_platform`、`get_metro_station_transfer` |
| 營運資訊 | `get_metro_liveboard`、`get_metro_live_position`、`get_metro_alerts`、`get_metro_firstlast_timetable`、`get_metro_frequency`、`get_metro_s2s_travel_time` |
| 票價 | `get_metro_fare` |
| 天氣 | `get_weather_observations`、`get_rainfall_observations`、`get_weather_stations`、`get_weather_forecast`、`get_weather_alerts` |

工具切得細，模型比較容易選對；每個工具的 `description` 也直接寫明參數格式，例如車站代碼要填 `BL12` 而不是「台北車站」。這些描述是給模型看的使用說明，寫得越具體，模型越少亂填參數。

票價工具支援九個軌道系統：台北捷運、高雄捷運、桃園捷運、台中捷運、高雄輕軌、淡海輕軌、貓空纜車、新北捷運與安坑輕軌。

## 權杖管理：提前五分鐘換新

運輸資料來自交通部的 TDX 運輸資料流通服務，需要用 OAuth Client Credentials 換取 access token。每次查詢都重新換一次權杖既慢又浪費額度，所以我們把權杖快取起來，並在到期前五分鐘就主動更新：

```javascript
// 現有權杖距離到期還有 5 分鐘以上，就直接沿用
if (this.accessToken && this.tokenExpiresAt &&
    new Date() < new Date(this.tokenExpiresAt - 5 * 60 * 1000)) {
  return this.accessToken;
}
const response = await axios.post(this.tokenUrl, /* client_credentials */);
this.accessToken = response.data.access_token;
const expiresIn = response.data.expires_in || 3600;
this.tokenExpiresAt = new Date(Date.now() + expiresIn * 1000);
```

留五分鐘緩衝，是為了避免「拿到權杖時還有效、送出請求時剛好過期」的邊界情況。如果使用者直接提供了 Bearer Token，就優先使用它，跳過這整段流程。

憑證一律從環境變數讀取（`TDX_CLIENT_ID`、`TDX_CLIENT_SECRET`），寫在使用者自己的 MCP 設定檔中，不放進程式碼。

## 離線優先：能查本地，就不打 API

捷運的路網、車站與票價表並不會每分鐘變動。如果每次對話都去打遠端 API，不但慢，遇到網路或服務不穩時，AI 助理就會整個失靈。

因此我們採用「離線優先（Offline-first）」設計：先用腳本把相對穩定的資料下載成本地 JSON，查詢時優先讀本地資料。其中票價表最大，約 5.5 MB，涵蓋九個系統。

```javascript
// 先查離線票價表
const fareInfo = OfflineDataHelper.getFareInfo(railSystem, fromStation, toStation);

// 有資料、且呼叫端沒有要求即時精確資料，就直接回傳
if (fareInfo && !options.requireExactData) {
  return { data: [/* 票價 */], queryInfo: { source: 'offline',
           note: '票價僅供參考，實際票價以現場為準' } };
}
// 否則才呼叫 TDX API
```

兩個設計細節：

1. **回傳結果標註來源**。每筆結果都帶有 `source: 'offline'` 或來自 API 的標記，讓模型和使用者知道這是快取資料還是即時資料。離線票價也會附上「僅供參考」的提醒。
2. **呼叫端可以要求精確資料**。傳入 `requireExactData: true` 時會略過本地資料，直接查 API。

即時到站、列車位置、營運通阻這類資料則必須即時查詢，不適合離線。查詢這類資料前，客戶端會先做一次很輕的可用性檢查（只向 TDX 要 1 筆車站資料，`$top: 1`）；檢查失敗就切換到離線模式，而不是讓整個對話卡住。

## 讓模型自己縮小查詢範圍：OData

TDX API 支援 OData 查詢參數，我們把其中常用的幾個直接開放給模型：`$select`（只取需要的欄位）、`$filter`（過濾條件）、`$orderby`、`$top` 與 `$skip`。本地資料也實作了 `$filter` 與 `$select`，讓離線查詢的行為盡量和線上一致。

這件事對 LLM 特別重要：模型的上下文長度有限，一次塞進整個車站清單會浪費大量 token。讓模型用 `$top=5` 或 `$select=StationName` 只拿需要的部分，回答會更快，也更不容易被無關資料干擾。

## 誠實面對限制：路線時間是估出來的

專案中的路線規劃函式，目前用的是相當粗略的估算：

- 同一條線：以兩站的直線距離乘上每公里 2 分鐘。
- 需要轉乘：找出名稱相同、分屬兩條線的轉乘站，取直線距離總和最短者，再加 3 分鐘轉乘時間。

```javascript
const transferTime = 3; // 轉乘時間 3 分鐘
const totalEstimatedTime = Math.ceil(totalDistance * 2) + transferTime;
```

直線距離忽略了路線彎曲、停站時間與班距，只能當作粗略參考；遇到需要轉乘兩次以上的路線，也只會回傳「需規劃轉乘」。比較好的做法是把車站建成圖（graph），用 `get_metro_s2s_travel_time` 提供的實際站間行駛時間當作邊的權重，再跑 Dijkstra 之類的最短路徑演算法。這是我們接下來想改善的方向。

我們把這個限制寫出來，是因為 AI 助理很容易把估算值說得像精確答案。工具的回傳值和描述應該清楚標示哪些是估算，讓模型在回答時也能轉述這個不確定性。

## 小結

- **工具要小而明確**，描述寫給模型看，參數格式要具體。
- **權杖要快取並提前更新**，憑證只放在環境變數。
- **穩定資料離線、即時資料線上**，並在結果中標註來源。
- **估算就說是估算**，不要讓模型把粗略數字講成事實。

想了解這條研究線的其他成果，可以看〈[多模態 AI 與 LLM](/research/multimodal-ai-llm/)〉。
