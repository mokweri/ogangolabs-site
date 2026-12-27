import { expect, test } from '@playwright/test';
import { axisTicks, withUnit } from '../src/lib/chart';
import { formatDate, formatSize } from '../src/lib/format';
import { listTitle } from '../src/lib/titles';
import { youtubeId } from '../src/lib/youtube';

test('list titles name the series and keep the capital letter', () => {
  const title = 'A tiling strategy';
  expect(listTitle({ title })).toBe(title);
  expect(
    listTitle({ title, partNumber: 2, series: { title: 'TileCNN' } }),
  ).toBe('TileCNN, part 2: A tiling strategy');
});

test('YouTube addresses are recognised in every common form', () => {
  const id = 'dQw4w9WgXcQ';
  for (const address of [
    `https://www.youtube.com/watch?v=${id}&t=10s`,
    `https://youtu.be/${id}?si=abc`,
    `https://m.youtube.com/shorts/${id}`,
    `https://www.youtube.com/live/${id}`,
  ])
    expect(youtubeId(address)).toBe(id);
  for (const address of [
    'https://www.youtube.com/@EmbedSystems',
    `https://example.com/watch?v=${id}`,
    'not an address',
  ])
    expect(youtubeId(address)).toBeNull();
});

test('chart axes use round numbers and leave room for the value', () => {
  expect(axisTicks(3.2)).toEqual([0, 1, 2, 3, 4]);
  expect(axisTicks(45)).toEqual([0, 20, 40, 60]);
  expect(axisTicks(0.03)).toEqual([0, 0.01, 0.02, 0.03, 0.04]);
  expect(axisTicks(0)).toEqual([0, 1]);
});

test('numbers, dates and sizes read naturally', () => {
  expect(withUnit(3.2, '×', 1)).toBe('3.2×');
  expect(withUnit(1728, 'ms', 0)).toBe('1,728 ms');
  expect(formatDate('2027-02-14T09:00:00Z')).toBe('14 Feb 2027');
  // Midnight in Sweden is still the day before in UTC.
  expect(formatDate('2027-07-01T22:00:00Z')).toBe('2 Jul 2027');
  expect(formatSize(300)).toBe('1 KB');
  expect(formatSize(2_400_000)).toBe('2.4 MB');
});
