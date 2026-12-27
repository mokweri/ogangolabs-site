import type { ArticlesQueryResult } from './sanity/types';

export type Article = ArticlesQueryResult[number];
export type BodyNode = Article['body'][number];
export type NodeOf<Type extends BodyNode['_type']> = Extract<
  BodyNode,
  { _type: Type }
>;

export interface Heading {
  id: string;
  text: string;
}

/** Gives every main heading an id, so the contents list can link to it. */
export function withHeadingIds(body: BodyNode[]) {
  const headings: Heading[] = [];
  const nodes = body.map((node) => {
    if (node._type !== 'block' || node.style !== 'h2') return node;
    const text = (node.children ?? []).map((span) => span.text).join('');
    const base =
      text
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section';
    let id = base;
    for (let n = 2; headings.some((heading) => heading.id === id); n++)
      id = `${base}-${n}`;
    headings.push({ id, text });
    return { ...node, id };
  });
  return { nodes, headings };
}

interface Part {
  partNumber: number | null;
  title: string;
  slug?: string;
}

/** The parts either side of this one. A part without a slug is not published. */
export function neighbours({ series, partNumber }: Article) {
  if (!series || !partNumber) return { previous: undefined, next: undefined };
  const parts: Part[] = series.parts;
  const previous = parts.findLast(
    (part) => (part.partNumber ?? 0) < partNumber,
  );
  const published = parts.find((part) => (part.partNumber ?? 0) > partNumber);
  const planned: Part | undefined =
    partNumber < series.plannedParts
      ? {
          partNumber: partNumber + 1,
          title:
            series.upcomingParts?.find(
              (part) => part.partNumber === partNumber + 1,
            )?.title ?? '',
        }
      : undefined;
  return { previous, next: published ?? planned };
}
