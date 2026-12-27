import type { ArticleListQueryResult } from './sanity/types';

export type ListArticle = ArticleListQueryResult[number];

export interface Choice {
  name: string;
  slug: string;
  count: number;
}

/** The boards or tags in use, with the number of articles, most used first. */
export function choices(
  articles: ListArticle[],
  group: 'hardware' | 'tags',
): Choice[] {
  const found = new Map<string, Choice>();
  for (const article of articles)
    for (const { name, slug } of article[group] ?? []) {
      const choice = found.get(slug) ?? { name, slug, count: 0 };
      choice.count++;
      found.set(slug, choice);
    }
  return [...found.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

export const articleCount = (count: number) =>
  `${count} ${count === 1 ? 'article' : 'articles'}`;
