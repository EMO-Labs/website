// 由頁面清單產生 sitemap，新增研究或作品時會自動收錄
import type { APIRoute } from 'astro';
import { research } from '../data/research';
import { products } from '../data/products';
import { articles } from '../data/articles';
import { updated } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const paths = [
    '/',
    '/research/',
    ...research.map((r) => `/research/${r.slug}/`),
    '/articles/',
    ...articles.map((a) => `/articles/${a.slug}/`),
    '/works/',
    ...products.map((p) => `/works/${p.slug}/`),
    '/publications/',
    '/honors/',
    '/about/',
    '/contact/',
    '/privacy/',
  ];
  const urls = paths
    .map((p) => `  <url><loc>${new URL(p, site)}</loc><lastmod>${updated}</lastmod></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
