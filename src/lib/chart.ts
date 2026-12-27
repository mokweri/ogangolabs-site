/**
 * Round axis marks from 0. `room` is the share of the width to keep free beside
 * the longest bar, where its value is written.
 */
export function axisTicks(largest: number, room = 0.15): number[] {
  if (largest <= 0) return [0, 1];
  const target = largest / (1 - room);
  const power = 10 ** Math.floor(Math.log10(target / 5));
  const step = [1, 2, 5, 10]
    .map((n) => n * power)
    .find((candidate) => target / candidate <= 5)!;
  const count = Math.ceil(target / step - 1e-9);
  return Array.from({ length: count + 1 }, (_, i) =>
    Number((i * step).toPrecision(12)),
  );
}

export const decimals = (value: number): number =>
  (String(value).split('.')[1] ?? '').length;

/** 3.2×, 14% or 14 ms: symbols sit against the number, words do not. */
export function withUnit(
  value: number,
  unit: string | null | undefined,
  digits: number,
): string {
  const number = value.toLocaleString('en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  if (!unit) return number;
  return /^[a-zµμΩ]/i.test(unit) ? `${number} ${unit}` : `${number}${unit}`;
}
