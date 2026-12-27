import type { APIRoute, GetStaticPaths } from 'astro';
import geist from '../../assets/fonts/geist-latin.woff2?url';
import mono from '../../assets/fonts/geist-mono-latin.woff2?url';
import tokens from '../../styles/ogango.css?raw';

export const getStaticPaths = (() => [
  { params: { theme: 'light' } },
  { params: { theme: 'dark' } },
]) satisfies GetStaticPaths;

/**
 * The look of the Giscus comments, which load this file into their own frame.
 * The colours are read from ogango.css, so comments always match the site.
 */
export const GET: APIRoute = ({ params, site }) => {
  const block = tokens.match(
    new RegExp(`\\[data-theme="${params.theme}"\\] \\{([^}]*)\\}`),
  )![1];
  const colours = Object.fromEntries(
    [...block.matchAll(/--([\w-]+): ([^;]+);/g)].map(([, name, value]) => [
      name,
      value,
    ]),
  );
  const colour = (name: string) => {
    if (!colours[name]) throw new Error(`ogango.css has no --${name}`);
    return colours[name];
  };

  const groups: [value: string, names: string][] = [
    [
      colour('text'),
      'fg-default btn-text btn-primary-disabled-text prettylights-syntax-entity prettylights-syntax-variable prettylights-syntax-storage-modifier-import prettylights-syntax-markup-bold prettylights-syntax-markup-italic',
    ],
    [colour('muted'), 'fg-muted fg-subtle'],
    [colour('panel'), 'canvas-default canvas-overlay btn-bg'],
    [
      colour('raised'),
      'canvas-inset canvas-subtle btn-hover-bg btn-active-bg btn-selected-bg btn-primary-disabled-bg action-list-item-default-hover-bg segmented-control-bg neutral-muted accent-subtle success-subtle attention-subtle danger-subtle scale-gray-1 scale-blue-1',
    ],
    [colour('bg'), 'segmented-control-button-bg'],
    [
      colour('line-strong'),
      'border-default btn-border btn-hover-border btn-active-border segmented-control-button-selected-border accent-muted',
    ],
    [colour('line'), 'border-muted btn-primary-disabled-border'],
    [colour('link'), 'accent-fg accent-emphasis danger-fg attention-fg'],
    [
      colour('accent'),
      'success-fg btn-primary-bg btn-primary-hover-bg btn-primary-selected-bg btn-primary-border btn-primary-hover-border',
    ],
    [colour('on-accent'), 'btn-primary-text'],
    [
      colour('code-key'),
      'prettylights-syntax-keyword prettylights-syntax-entity-tag prettylights-syntax-constant',
    ],
    [colour('code-str'), 'prettylights-syntax-string'],
    [colour('code-dim'), 'prettylights-syntax-comment'],
    [
      '0 0 transparent',
      'btn-shadow btn-inset-shadow btn-primary-shadow btn-primary-inset-shadow btn-primary-selected-shadow primer-shadow-inset',
    ],
  ];
  const variables = groups
    .flatMap(([value, names]) =>
      names.split(' ').map((name) => `  --color-${name}: ${value};`),
    )
    .join('\n');
  const font = (family: string, url: string) =>
    `@font-face { font-family: '${family}'; font-weight: 100 900; font-display: swap; src: url('${new URL(url, site)}') format('woff2'); }`;

  const css = `${font('Geist', geist)}
${font('Geist Mono', mono)}
html { color-scheme: ${params.theme}; background: ${colour('bg')}; }
main {
${variables}
  --color-social-reaction-bg-hover: var(--color-scale-gray-1);
  --color-social-reaction-bg-reacted-hover: var(--color-scale-blue-1);
  font-family: 'Geist', 'Helvetica Neue', Arial, sans-serif;
}
main * { border-radius: 0 !important; box-shadow: none !important; }
main :is(button, input, textarea, select) { font-family: inherit; }
main :is(code, pre, tt) { font-family: 'Geist Mono', ui-monospace, monospace; }
main ::placeholder { color: ${colour('muted')} !important; opacity: 1; }
main a.link-primary, main .markdown a { text-decoration: underline; text-underline-offset: 3px; }
main :focus-visible { outline: 2px solid ${colour('link')} !important; outline-offset: 2px; }
`;
  return new Response(css, { headers: { 'Content-Type': 'text/css' } });
};
