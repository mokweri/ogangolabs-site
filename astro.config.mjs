import react from '@astrojs/react';
import sanity from '@sanity/astro';
import { defineConfig } from 'astro/config';
import { dataset, projectId } from './sanity/project';

export default defineConfig({
  site: 'https://ogangolabs.com',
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
  ],
});
