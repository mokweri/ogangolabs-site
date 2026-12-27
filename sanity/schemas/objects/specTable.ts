import { defineArrayMember, defineField, defineType } from 'sanity';

export const specTable = defineType({
  name: 'specTable',
  title: 'Table',
  type: 'object',
  fields: [
    defineField({
      name: 'columns',
      title: 'Column headings',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.required().min(2).max(5),
    }),
    defineField({
      name: 'rows',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'row',
          type: 'object',
          fields: [
            defineField({
              name: 'cells',
              type: 'array',
              description: 'One for each column, in order.',
              of: [defineArrayMember({ type: 'string' })],
              validation: (rule) =>
                rule.required().custom((cells, { path, document }) => {
                  // path: ['body', { _key }, 'rows', { _key }, 'cells']
                  const key = (path?.[1] as { _key?: string })?._key;
                  const blocks = document?.body as
                    { _key: string; columns?: string[] }[] | undefined;
                  const columns = blocks?.find((b) => b._key === key)?.columns;
                  return (
                    !columns ||
                    cells?.length === columns.length ||
                    `This row needs ${columns.length} cells, one for each column.`
                  );
                }),
            }),
          ],
          preview: {
            select: { cells: 'cells' },
            prepare: ({ cells }) => ({
              title: Object.values(cells ?? {}).join(' | '),
            }),
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { columns: 'columns' },
    prepare: ({ columns }) => ({
      title: Object.values(columns ?? {}).join(' | '),
      subtitle: 'Table',
    }),
  },
});
