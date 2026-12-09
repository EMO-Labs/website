# EMO-LAB 網站

以 [Astro](https://astro.build/) 建置的 EMO-LAB 靜態網站，部署到 Cloudflare Workers（靜態資產）。

## 內容來源

內容整理自 <https://www.yucheng208.net/>（張育丞）與 <https://roy.emo-lab.com/zho/>（龍禹丞），以**兩站共同列出**的論文、專利與榮譽為主。資料集中在：

- `src/data/lab.ts`：成員、共同論文、共同專利、共同榮譽
- `src/data/research.ts`：三個研究主題的完整內容（問題、方法、成果、名詞解釋）
- `src/data/products.ts`：作品（Fan Control、Container Desk、解碼你的名字）的功能、規格與常見問題
- `src/articles/*.md`：技術文章（檔名即網址代稱），由 `src/data/articles.ts` 載入
- `src/data/site.ts`：導覽列與「內容最後核對」日期
- `public/images/`：品牌素材（logo、主視覺影片、研究圖、小墨貼圖）、團隊照片與作品截圖

## 頁面

| 路徑 | 內容 |
| --- | --- |
| `/` | 首頁：介紹與各區精選 |
| `/research/`、`/research/<slug>/` | 研究方向與各主題詳細頁 |
| `/articles/`、`/articles/<slug>/` | 技術文章列表與內文 |
| `/works/`、`/works/<slug>/` | 作品與各作品介紹頁 |
| `/publications/` | 論文與專利 |
| `/honors/` | 榮譽（可篩選） |
| `/about/`、`/contact/`、`/privacy/` | 關於、聯絡、隱私權政策（含 AdSense 必要揭露） |
| `/sitemap.xml` | 由 `src/pages/sitemap.xml.ts` 依頁面清單自動產生 |

### 內容原則

研究與作品頁只寫有出處可查的事實；沒有公開數據（準確率、資料集規模等）的部分不寫、不估。技術文章以專案原始碼為依據；新增文章時在 frontmatter 填寫 `title`、`description`、`date`、`author`、`tags`，可選 `repo`（僅限公開 repo）與 `related`（對應的研究或作品頁）。新增內容後，請一併更新 `src/data/site.ts` 的 `updated` 日期。

## 開發

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 輸出到 dist/
```

## 部署到 Cloudflare

`wrangler.jsonc` 使用帳號中既有的 Worker 名稱 `website`。

```bash
npx wrangler login
npm run deploy
```
