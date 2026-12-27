import { defineField, defineType } from 'sanity';
import { slugField } from '../slug';

// Reserved for Phase 3. They exist so the content model has a place for them,
// but the Studio does not show them.
const reserved = (name: string, title: string, path: string) =>
  defineType({
    name,
    title,
    type: 'document',
    fields: [
      defineField({
        name: 'title',
        type: 'string',
        validation: (rule) => rule.required(),
      }),
      slugField('title', path),
      defineField({ name: 'summary', type: 'text', rows: 2 }),
    ],
  });

export const resource = reserved('resource', 'Resource', 'resources');
export const ipCore = reserved('ipCore', 'IP core', 'ip-cores');
