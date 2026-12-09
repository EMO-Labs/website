// 技術文章：src/articles/*.md，檔名即網址代稱（slug）
import type { MarkdownInstance } from 'astro';

export type ArticleFrontmatter = {
  title: string;
  description: string;
  /** YAML 會把日期解析成 Date，載入時統一轉成 YYYY-MM-DD */
  date: string | Date;
  author: string;
  tags: string[];
  repo?: string;
  related?: { href: string; label: string };
};

export type Article = Omit<ArticleFrontmatter, 'date'> & {
  date: string;
  slug: string;
  minutes: number;
  Content: MarkdownInstance<ArticleFrontmatter>['Content'];
};

const modules = import.meta.glob<MarkdownInstance<ArticleFrontmatter>>('../articles/*.md', { eager: true });

export const articles: Article[] = Object.entries(modules)
  .map(([path, mod]) => {
    const slug = path.split('/').pop()!.replace(/\.md$/, '');
    // 中文閱讀速度約每分鐘 400 字，程式碼一併計入
    const chars = mod.rawContent().replace(/\s/g, '').length;
    const fm = mod.frontmatter;
    const date = (fm.date instanceof Date ? fm.date.toISOString() : String(fm.date)).slice(0, 10);
    return { ...fm, date, slug, minutes: Math.max(1, Math.round(chars / 400)), Content: mod.Content };
  })
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title, 'zh-Hant')));

export const articlesFor = (href: string) => articles.filter((a) => a.related?.href === href);
