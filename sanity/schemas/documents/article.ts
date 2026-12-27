import { defineArrayMember, defineField, defineType } from 'sanity';
import { slugField } from '../slug';

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  groups: [
    { name: 'basics', title: 'Basics', default: true },
    { name: 'body', title: 'Body' },
    { name: 'extras', title: 'Series, video and files' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'basics',
      description:
        'For a series, leave out the series name and part number. They are added in lists.',
      validation: (rule) => rule.required(),
    }),
    { ...slugField('title', 'articles'), group: 'basics' },
    defineField({
      name: 'publishedAt',
      title: 'Date',
      type: 'datetime',
      group: 'basics',
      description: 'Shown on the article. Lists are sorted by it.',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Plain summary',
      type: 'text',
      rows: 2,
      group: 'basics',
      description:
        'One sentence on what the build does, for someone outside the field.',
      validation: (rule) => [
        rule.required(),
        rule.max(180).warning('Try to keep this to one short sentence.'),
      ],
    }),
    defineField({
      name: 'keyResult',
      title: 'Key result',
      type: 'keyResult',
      group: 'basics',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'hardware',
      title: 'Boards',
      type: 'array',
      group: 'basics',
      description: 'The first board is the one drawn beside the article.',
      of: [defineArrayMember({ type: 'reference', to: { type: 'hardware' } })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      group: 'basics',
      of: [defineArrayMember({ type: 'reference', to: { type: 'tag' } })],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'body',
      type: 'body',
      group: 'body',
      description:
        'Use Heading for the main sections. They build the contents list. The usual ones are The problem, The constraints, The architecture, The decisions, The build, The results, The lessons.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'series',
      type: 'reference',
      to: { type: 'series' },
      group: 'extras',
      description: 'Only if this is one part of a longer build.',
    }),
    defineField({
      name: 'partNumber',
      title: 'Part number',
      type: 'number',
      group: 'extras',
      hidden: ({ document }) => !document?.series,
      validation: (rule) =>
        rule
          .integer()
          .positive()
          .custom(async (partNumber, { document, getClient }) => {
            const series = document?.series as { _ref?: string } | undefined;
            if (!series?._ref) return true;
            if (!partNumber) return 'Say which part of the series this is.';
            const taken = await getClient({ apiVersion: '2025-02-19' }).fetch(
              `count(*[_type == "article" && series._ref == $series && partNumber == $partNumber && !(_id in [$id, "drafts." + $id])])`,
              {
                series: series._ref,
                partNumber,
                id: document!._id.replace(/^drafts\./, ''),
              },
            );
            return taken === 0 || 'Another article already has this number.';
          }),
    }),
    defineField({
      name: 'video',
      title: 'Companion video',
      type: 'youtubeUrl',
      group: 'extras',
      description:
        'Shown after the article. To place a video inside the text, add it in the body instead.',
    }),
    defineField({
      name: 'downloads',
      title: 'Files for this build',
      type: 'array',
      group: 'extras',
      of: [defineArrayMember({ type: 'download' })],
    }),
  ],
  orderings: [
    {
      name: 'newest',
      title: 'Newest first',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      series: 'series.title',
      part: 'partNumber',
      date: 'publishedAt',
    },
    prepare: ({ title, series, part, date }) => ({
      title,
      subtitle: [date?.slice(0, 10), series && `${series}, part ${part ?? '?'}`]
        .filter(Boolean)
        .join('  '),
    }),
  },
});
