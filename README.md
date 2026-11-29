# EMO-LAB 網站

以 [Astro](https://astro.build/) 建置的 EMO-LAB 靜態網站，部署到 Cloudflare Workers（靜態資產）。

## 內容來源

內容整理自 <https://www.yucheng208.net/>（張育丞）與 <https://roy.emo-lab.com/zho/>（龍禹丞），以**兩站共同列出**的論文、專利與榮譽為主。資料集中在：

- `src/data/lab.ts`：成員、研究方向、共同論文、共同專利、共同榮譽
- `src/data/products.ts`：產品（Fan Control、Container Desk、解碼你的名字）
- `public/images/`：品牌素材（logo、主視覺、研究圖、小墨貼圖）、團隊照片與產品截圖

## 開發

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 輸出到 dist/
```

## 部署到 Cloudflare

`wrangler.jsonc` 使用帳號中既有的 Worker 名稱 `emo-lab-website`。

```bash
npx wrangler login
npm run deploy
```
