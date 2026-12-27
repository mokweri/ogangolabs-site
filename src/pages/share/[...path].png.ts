import type { APIRoute, GetStaticPaths } from 'astro';
import { sanityClient } from 'sanity:client';
import { boardDrawing } from '../../lib/boards';
import {
  articleListQuery,
  hardwareQuery,
  seriesQuery,
  tagsQuery,
} from '../../lib/sanity/queries';
import { shareImage } from '../../lib/share-image';

/** One picture for each page, at /share followed by the page's own address. */
export const getStaticPaths = (async () => {
  const [articles, tags, hardware, series] = await Promise.all([
    sanityClient.fetch(articleListQuery),
    sanityClient.fetch(tagsQuery),
    sanityClient.fetch(hardwareQuery),
    sanityClient.fetch(seriesQuery),
  ]);
  const page = (path: string, title: string, more = {}) => ({
    params: { path },
    props: { title, ...more },
  });
  return [
    page('home', 'Build it. Measure it. Explain it.'),
    page('articles', 'Articles'),
    page('tags', 'Tags'),
    page('about', 'Named after home.'),
    page('subscribe', 'Know when the next build is done.'),
    ...tags.map(({ slug, name }) => page(`tags/${slug}`, name)),
    ...series.map(({ slug, title }) => page(`series/${slug}`, title)),
    ...hardware.map((board) =>
      page(`hardware/${board.slug}`, board.name, { board }),
    ),
    ...articles.map((article) =>
      page(`articles/${article.slug}`, article.title, {
        result: article.keyResult,
        board: article.hardware?.[0],
      }),
    ),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { title, result, board } = props;
  const drawing = await boardDrawing(board?.drawing, board?.customDrawing);
  const png = await shareImage({ title, result, drawing });
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
