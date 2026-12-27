interface Titled {
  title: string;
  partNumber?: number | null;
  series?: { title: string } | null;
}

/** The title used in lists, where a part of a series needs its context. */
export function listTitle({ title, partNumber, series }: Titled): string {
  return series && partNumber
    ? `${series.title}, part ${partNumber}: ${title}`
    : title;
}
