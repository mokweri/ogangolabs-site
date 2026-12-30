import { defineArrayMember, defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups: [
    { name: 'home', title: 'Announcement', default: true },
    { name: 'about', title: 'About page' },
    { name: 'links', title: 'Links and newsletter' },
  ],
  fields: [
    defineField({
      name: 'announcement',
      type: 'object',
      group: 'home',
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
    defineField({
      name: 'portrait',
      type: 'image',
      group: 'about',
      description: 'A photo of you. Left out of the page while empty.',
      options: { hotspot: true },
    }),
    defineField({
      name: 'story',
      title: 'Your story',
      type: 'array',
      group: 'about',
      description:
        'Two or three paragraphs: how you got from Ogango to FPGA work, and why you started the lab. Replaces the short paragraph about your PhD and the lab.',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{ title: 'Text', value: 'normal' }],
          lists: [],
        }),
      ],
    }),
    defineField({
      name: 'github',
      title: 'GitHub address',
      type: 'url',
      group: 'links',
    }),
    defineField({
      name: 'youtube',
      title: 'YouTube address',
      type: 'url',
      group: 'links',
    }),
    defineField({
      name: 'linkedin',
      title: 'LinkedIn address',
      type: 'url',
      group: 'links',
    }),
    defineField({
      name: 'newsletter',
      title: 'Buttondown username',
      type: 'string',
      group: 'links',
      description:
        'The last part of your newsletter’s address: buttondown.com/USERNAME. The sign-up form appears once this is filled in.',
      validation: (rule) =>
        rule
          .regex(/^[\w.-]+$/, { name: 'username' })
          .error('Only the username, without buttondown.com or spaces.'),
    }),
    defineField({
      name: 'contactEmail',
      title: 'Contact email',
      type: 'string',
      group: 'about',
      description: 'Shown publicly on the About page.',
      validation: (rule) => rule.email(),
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
