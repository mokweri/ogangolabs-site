import { defineField } from 'sanity';

/** The last part of a page's address, generated from another field. */
export const slugField = (source: string, path: string) =>
  defineField({
    name: 'slug',
    title: 'Page address',
    type: 'slug',
    description: `The end of the address: ogangolabs.com/${path}/… Press Generate. Avoid changing it once published, because old links would stop working.`,
    options: { source, maxLength: 80 },
    validation: (rule) => rule.required(),
  });
