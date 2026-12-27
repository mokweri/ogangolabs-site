import { codeInput } from '@sanity/code-input';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from './sanity/project';
import { reservedTypes, schemaTypes } from './sanity/schemas';
import { structure } from './sanity/structure';

/** Types that should not appear in the "create new" menu. */
const notCreatable = ['siteSettings', ...reservedTypes];

export default defineConfig({
  title:
    dataset === 'production' ? 'Ogango Labs' : 'Ogango Labs (sample content)',
  projectId,
  dataset,
  plugins: [structureTool({ structure }), codeInput()],
  schema: { types: schemaTypes },
  document: {
    newDocumentOptions: (options) =>
      options.filter(({ templateId }) => !notCreatable.includes(templateId)),
    actions: (actions, { schemaType }) =>
      schemaType === 'siteSettings'
        ? actions.filter(
            ({ action }) => !['delete', 'duplicate'].includes(action ?? ''),
          )
        : actions,
  },
});
