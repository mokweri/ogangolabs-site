import { defineArrayMember, defineField, defineType } from 'sanity';

export const resultChart = defineType({
  name: 'resultChart',
  title: 'Result chart',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'For example “Throughput, relative to the baseline”.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unit',
      type: 'string',
      description: 'Added after every number. For example × or ms.',
    }),
    defineField({
      name: 'better',
      title: 'Which direction is better?',
      type: 'string',
      options: {
        list: [
          { title: 'Higher', value: 'higher' },
          { title: 'Lower', value: 'lower' },
        ],
        layout: 'radio',
      },
      initialValue: 'higher',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'bars',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'bar',
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'value',
              type: 'number',
              validation: (rule) => rule.required().min(0),
            }),
            defineField({
              name: 'highlight',
              title: 'This is the design being presented',
              type: 'boolean',
              initialValue: false,
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'value' } },
        }),
      ],
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'caption',
      title: 'How it was measured',
      type: 'text',
      rows: 2,
      description: 'Clock, network, input size and how it was timed.',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'caption' } },
});
