import { defineArrayMember, defineField, defineType } from 'sanity';

// The values are Shiki language names, which colour the code on the site.
const languages = [
  { title: 'C++ / HLS', value: 'cpp' },
  { title: 'C', value: 'c' },
  { title: 'Verilog', value: 'verilog' },
  { title: 'SystemVerilog', value: 'system-verilog' },
  { title: 'VHDL', value: 'vhdl' },
  { title: 'Tcl', value: 'tcl' },
  { title: 'Python', value: 'python' },
  { title: 'Shell', value: 'bash' },
  { title: 'CMake', value: 'cmake' },
  { title: 'Makefile', value: 'make' },
  { title: 'YAML', value: 'yaml' },
  { title: 'JSON', value: 'json' },
  { title: 'Plain text', value: 'text' },
];

export const body = defineType({
  name: 'body',
  title: 'Body',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Text', value: 'normal' },
        { title: 'Heading', value: 'h2' },
        { title: 'Smaller heading', value: 'h3' },
        { title: 'Quote', value: 'blockquote' },
      ],
      lists: [
        { title: 'Bullets', value: 'bullet' },
        { title: 'Numbers', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
          { title: 'Code', value: 'code' },
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Address',
                type: 'url',
                validation: (rule) =>
                  rule.required().uri({ scheme: ['http', 'https', 'mailto'] }),
              }),
            ],
          }),
          defineArrayMember({
            name: 'articleLink',
            title: 'Link to another article',
            type: 'object',
            fields: [
              defineField({
                name: 'article',
                type: 'reference',
                to: { type: 'article' },
                validation: (rule) => rule.required(),
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: 'code',
      title: 'Code',
      options: {
        language: 'cpp',
        languageAlternatives: languages,
        withFilename: true,
      },
    }),
    defineArrayMember({ type: 'figure' }),
    defineArrayMember({ type: 'diagram' }),
    defineArrayMember({ type: 'videoEmbed' }),
    defineArrayMember({ type: 'resultChart' }),
    defineArrayMember({ type: 'specTable' }),
  ],
});
