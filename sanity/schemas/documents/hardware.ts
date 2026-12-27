import { defineField, defineType } from 'sanity';
import { slugField } from '../slug';

export const hardware = defineType({
  name: 'hardware',
  title: 'Board',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    slugField('name', 'hardware'),
    defineField({
      name: 'description',
      type: 'text',
      rows: 2,
      description: 'What the board is, in a sentence or two.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'drawing',
      type: 'string',
      description:
        'Leave empty if there is no drawing. The space stays blank on the site.',
      options: {
        // The values match the drawings in src/components/art/BoardArt.astro.
        list: [
          { title: 'ZCU104', value: 'zcu104' },
          { title: 'PYNQ-Z2', value: 'pynq' },
          { title: 'Jetson Orin Nano', value: 'jetson' },
          { title: 'STM32F746G Discovery', value: 'stm32' },
          { title: 'Raspberry Pi Pico W', value: 'pico' },
        ],
      },
    }),
    defineField({
      name: 'customDrawing',
      title: 'Or upload a drawing',
      type: 'file',
      description: 'An SVG in the same style, using the site’s art colours.',
      options: { accept: '.svg,image/svg+xml' },
      hidden: ({ document }) => Boolean(document?.drawing),
    }),
  ],
  preview: { select: { title: 'name', subtitle: 'description' } },
});
