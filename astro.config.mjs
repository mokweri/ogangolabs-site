import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import { defineConfig } from 'astro/config';
import { dataset, projectId } from './sanity/project';

export default defineConfig({
  // Netlify provides the main address: ogangolabs.com once the domain is connected.
  site: process.env.URL || 'https://ogangolabs.com',
  // Addresses without a slash at the end, such as /articles/my-build.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sanity({
      projectId,
      dataset,
      apiVersion: '2025-02-19',
      useCdn: false,
      studioBasePath: '/studio',
    }),
    // Needed by the Studio only. Public pages must not load it.
    react(),
    // /tags repeats the page of the most used tag. The last two follow a sign-up.
    sitemap({
      filter: (page) =>
        !/\/(studio|tags|check-your-inbox|subscribed)$/.test(page),
    }),
  ],
});
