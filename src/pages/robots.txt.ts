import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\nDisallow: /studio\n\nSitemap: ${new URL('/sitemap-index.xml', site)}\n`,
  );
