import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'announcement',
      type: 'object',
      description:
        'The strip above the home page picture. Clear the text to hide it.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'label',
          type: 'string',
          description: 'For example “New video”.',
        }),
        defineField({ name: 'text', type: 'string' }),
        defineField({
          name: 'linkText',
          title: 'Link text',
          type: 'string',
          description: 'For example “Watch on YouTube”.',
        }),
        defineField({ name: 'url', title: 'Link address', type: 'url' }),
      ],
      validation: (rule) =>
        rule.custom((value) => {
          const announcement = value as
            | Record<'text' | 'label' | 'linkText' | 'url', string | undefined>
            | undefined;
          if (!announcement?.text) return true;
          if (!announcement.label) return 'Add a label, such as “New video”.';
          if (Boolean(announcement.linkText) !== Boolean(announcement.url))
            return 'A link needs both a text and an address.';
          return true;
        }),
    }),
    defineField({ name: 'github', title: 'GitHub address', type: 'url' }),
    defineField({ name: 'youtube', title: 'YouTube address', type: 'url' }),
    defineField({ name: 'linkedin', title: 'LinkedIn address', type: 'url' }),
    defineField({
      name: 'contactEmail',
      title: 'Contact email',
      type: 'string',
      description: 'Shown publicly on the About page.',
      validation: (rule) => rule.email(),
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
