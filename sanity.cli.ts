import { defineCliConfig } from 'sanity/cli';
import { dataset, projectId } from './sanity/project';

export default defineCliConfig({
  api: { projectId, dataset },
  typegen: {
    path: './src/lib/sanity/**/*.ts',
    schema: './node_modules/.cache/sanity-schema.json',
    generates: './src/lib/sanity/types.ts',
  },
});
