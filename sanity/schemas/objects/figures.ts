import { defineField, defineType } from 'sanity';

const alt = defineField({
  name: 'alt',
  title: 'Description for people who cannot see it',
  type: 'string',
  validation: (rule) => rule.required(),
});

const caption = defineField({
  name: 'caption',
  type: 'string',
  description: 'What it shows, and what to look at in it.',
});

export const figure = defineType({
  name: 'figure',
  title: 'Photo',
  type: 'image',
  options: { hotspot: true },
  fields: [alt, caption],
  validation: (rule) => rule.required().assetRequired(),
});

export const diagram = defineType({
  name: 'diagram',
  title: 'Diagram (SVG)',
  type: 'object',
  fields: [
    defineField({
      name: 'file',
      type: 'file',
      description:
        'Use the site’s colour variables in the SVG so it follows the light and dark themes.',
      options: { accept: '.svg,image/svg+xml' },
      validation: (rule) => rule.required().assetRequired(),
    }),
    alt,
    caption,
  ],
  preview: { select: { title: 'caption', subtitle: 'alt' } },
});
