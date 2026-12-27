import { expect, test } from '@playwright/test';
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
