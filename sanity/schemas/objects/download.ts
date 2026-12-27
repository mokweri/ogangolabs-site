import { defineField, defineType } from 'sanity';

export const download = defineType({
  name: 'download',
  title: 'File',
  type: 'object',
  fields: [
    defineField({
      name: 'file',
      type: 'file',
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: 'label',
      title: 'File name to show',
      type: 'string',
      description: 'For example tile_loop.cpp.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'kind',
      title: 'What it is',
      type: 'string',
      description: 'For example HLS source, Schematic or Waveform capture.',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'kind' } },
});
