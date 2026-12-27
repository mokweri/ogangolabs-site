import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { sanityClient } from 'sanity:client';
import { articleListQuery } from '../lib/sanity/queries';
import { site } from '../lib/site';
import { listTitle } from '../lib/titles';

export const GET: APIRoute = async (context) => {
  const articles = await sanityClient.fetch(articleListQuery);
  return rss({
    title: site.name,
    description: site.tagline,
    site: context.site!,
    trailingSlash: false,
    items: articles.map((article) => ({
      title: listTitle(article),
      link: `/articles/${article.slug}`,
      pubDate: new Date(article.publishedAt),
      description: article.summary,
      categories: [
        ...(article.hardware ?? []).map(({ name }) => name),
        ...article.tags.map(({ name }) => name),
      ],
    })),
    customData: '<language>en</language>',
  });
};
