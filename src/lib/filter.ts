export interface Entry {
  hardware: string[];
  tags: string[];
  text: string;
}

export interface Filters {
  q: string;
  hardware: string;
  tag: string;
}

/** Lower case without accents, so searches are forgiving. */
export const normalise = (text: string) =>
  text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

const matchesText = ({ text }: Entry, q: string) =>
  normalise(q)
    .split(/\s+/)
    .every((word) => text.includes(word));

export const matches = (entry: Entry, { q, hardware, tag }: Filters) =>
  matchesText(entry, q) &&
  (!hardware || entry.hardware.includes(hardware)) &&
  (!tag || entry.tags.includes(tag));

/** How many articles choosing this would give, keeping the search and the other filter. */
export const countFor = (
  entries: Entry[],
  filters: Filters,
  choice: Partial<Filters>,
) =>
  entries.filter((entry) => matches(entry, { ...filters, ...choice })).length;
