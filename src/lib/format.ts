const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

/** 14 Feb 2027, using the calendar day in Sweden, where the lab is. */
export function formatDate(iso: string): string {
  const [year, month, day] = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm',
  })
    .format(new Date(iso))
    .split('-');
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

export function formatSize(bytes: number): string {
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}
