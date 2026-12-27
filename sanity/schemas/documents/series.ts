import { defineArrayMember, defineField, defineType } from 'sanity';
import { slugField } from '../slug';

export const series = defineType({
  name: 'series',
  title: 'Series',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    slugField('title', 'series'),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      description: 'What the whole build is, in a sentence or two.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      type: 'string',
      options: {
        list: [
          { title: 'Ongoing', value: 'ongoing' },
          { title: 'Complete', value: 'complete' },
        ],
        layout: 'radio',
      },
      initialValue: 'ongoing',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'plannedParts',
      title: 'Planned number of parts',
      type: 'number',
      description: 'Used for “Part 2 of 4”.',
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: 'upcomingParts',
      title: 'Titles of parts not published yet',
      type: 'array',
      description: 'Optional. Shown quietly on the series page.',
      of: [
        defineArrayMember({
          name: 'upcomingPart',
          type: 'object',
          fields: [
            defineField({
              name: 'partNumber',
              title: 'Part number',
              type: 'number',
              validation: (rule) => rule.required().integer().positive(),
            }),
            defineField({
              name: 'title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: 'title', part: 'partNumber' },
            prepare: ({ title, part }) => ({ title, subtitle: `Part ${part}` }),
          },
        }),
      ],
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'status' } },
});
