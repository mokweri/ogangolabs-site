export const projectId = '9oe68f3f';

/**
 * 'development' holds sample content and is the default everywhere.
 * Only Netlify uses 'production', set in netlify.toml.
 */
export const dataset: string =
  import.meta.env?.PUBLIC_SANITY_DATASET ??
  (typeof process === 'undefined'
    ? undefined
    : process.env.PUBLIC_SANITY_DATASET) ??
  'development';
