import { defineField, defineType } from 'sanity';

export const keyResult = defineType({
  name: 'keyResult',
  title: 'Key result',
  type: 'object',
  description: 'The one number you measured that matters most.',
  options: { columns: 2 },
  fields: [
    defineField({
      name: 'value',
      type: 'string',
      description: 'For example 3.2× or 14.',
      validation: (rule) => rule.required().max(8),
    }),
    defineField({
      name: 'unit',
      type: 'string',
      description: 'Optional. For example ms, % or boards.',
      validation: (rule) => rule.max(10),
    }),
    defineField({
      name: 'caption',
      type: 'string',
      description: 'For example “throughput vs baseline”.',
      validation: (rule) => rule.required().max(60),
    }),
  ],
});
