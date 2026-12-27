import {
  bundledLanguages,
  bundledLanguagesAlias,
  codeToHtml,
  type ThemeRegistration,
} from 'shiki';

/** Colours come from ogango.css, so code follows the light and dark themes. */
const theme: ThemeRegistration = {
  name: 'ogango',
  type: 'light',
  colors: {
    'editor.background': 'var(--code)',
    'editor.foreground': 'var(--text)',
  },
  tokenColors: [
    {
      scope: ['keyword', 'storage', 'support.type', 'constant.language'],
      settings: { foreground: 'var(--code-key)' },
    },
    {
      scope: ['keyword.operator', 'punctuation', 'string.unquoted'],
      settings: { foreground: 'var(--text)' },
    },
    {
      scope: [
        'string',
        'punctuation.definition.string',
        'meta.preprocessor',
        'meta.preprocessor keyword',
        'meta.preprocessor punctuation',
      ],
      settings: { foreground: 'var(--code-str)' },
    },
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: 'var(--code-dim)' },
    },
  ],
};

export function highlight(code: string, language = 'text') {
  const known =
    language in bundledLanguages || language in bundledLanguagesAlias;
  return codeToHtml(code, { lang: known ? language : 'text', theme });
}
