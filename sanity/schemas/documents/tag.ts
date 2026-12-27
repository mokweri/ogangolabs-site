import { defineField, defineType } from 'sanity';
import { slugField } from '../slug';

export const tag = defineType({
  name: 'tag',
  title: 'Tag',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    slugField('name', 'tags'),
    defineField({
      name: 'description',
      type: 'string',
      description: 'Optional. One line at the top of the tag’s page.',
    }),
  ],
  preview: { select: { title: 'name', subtitle: 'description' } },
});
