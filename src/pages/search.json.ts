import type { APIRoute } from 'astro';
import { sanityClient } from 'sanity:client';
import { normalise } from '../lib/filter';
import { searchQuery } from '../lib/sanity/queries';

const readable = new Set(
  'text code filename caption alt title label cells columns'.split(' '),
);

/** Collects the words a reader would see, at any depth. */
function words(value: unknown, isReadable = false): string[] {
  if (typeof value === 'string') return isReadable ? [value] : [];
  if (Array.isArray(value))
    return value.flatMap((item) => words(item, isReadable));
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([key, item]) =>
      words(item, readable.has(key)),
    );
  return [];
}

/** The text of every article by page address. Loaded when a reader starts searching. */
export const GET: APIRoute = async () => {
  const articles = await sanityClient.fetch(searchQuery);
  return Response.json(
    Object.fromEntries(
      articles.map(({ slug, body }) => [
        slug,
        normalise(words(body).join(' ')),
      ]),
    ),
  );
};
