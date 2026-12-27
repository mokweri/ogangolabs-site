import { defineField, defineType, type UrlRule } from 'sanity';
import { youtubeId } from '../../../src/lib/youtube';

// A field's own validation replaces its type's, so both places need this rule.
const isYoutube = (rule: UrlRule) =>
  rule.custom(
    (url) =>
      !url ||
      youtubeId(url) !== null ||
      'Paste the address of a YouTube video.',
  );

export const youtubeUrl = defineType({
  name: 'youtubeUrl',
  title: 'YouTube address',
  type: 'url',
  validation: isYoutube,
});

export const videoEmbed = defineType({
  name: 'videoEmbed',
  title: 'Video',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      title: 'YouTube address',
      type: 'url',
      validation: (rule) => isYoutube(rule.required()),
    }),
    defineField({ name: 'caption', type: 'string' }),
  ],
  preview: { select: { title: 'caption', subtitle: 'url' } },
});
