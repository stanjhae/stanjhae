import { it, expect } from 'vitest';
import { youtubeId } from './campaign';
import { catalogue, lately, cavalry, featured, selectHomepage } from './catalogue';

it('shows only editorial picks, including undated creations, with no duplicated campaign', () => {
  const archive = lately.map((row) => row.id);
  const picks = selectHomepage({ entries: catalogue, hiring: true });
  expect(picks.map((row) => row.id)).toEqual([
    'send-for-the-cavalry',
    'love',
    'hiitown',
    'oops',
    'trippa',
    'aura-engine',
    'moonfire',
  ]);
  expect(lately.map((row) => row.id)).toEqual(archive);
  expect(archive).toContain('new-home');
  expect(featured[0].id).toBe('hiitown');
  expect(selectHomepage({ entries: catalogue, hiring: false })).toEqual([
    ...picks.slice(1),
    cavalry,
  ]);
});
it('uses rank instead of date, caps the list and excludes nonpublic work', () => {
  const entries = Array.from({ length: 10 }, (_, i) => ({
    ...cavalry,
    id: String(i),
    featuredOnHomepage: 10 - i,
  }));
  const picks = selectHomepage({
    entries: [
      ...entries,
      { ...cavalry, visibility: 'unlisted', featuredOnHomepage: 0 },
      { ...cavalry, status: 'draft', featuredOnHomepage: 0 },
      { ...cavalry, visibility: 'private', featuredOnHomepage: 0 },
    ],
    hiring: true,
  });
  expect(picks.map((row) => row.id)).toEqual(['9', '8', '7', '6', '5', '4', '3', '2']);
});
it('never adds an unselected recording or fills gaps from the archive', () => {
  expect(
    selectHomepage({ entries: [{ ...cavalry, featuredOnHomepage: undefined }], hiring: true }),
  ).toEqual([]);
});
it('only enables playback with a valid YouTube link', () => {
  for (const url of [
    '',
    'bad',
    'https://youtube.com.evil.test/watch?v=abcdefghijk',
    'https://youtu.be/short',
  ])
    expect(youtubeId({ url })).toBeUndefined();
  for (const url of [
    'https://www.youtube.com/watch?v=abcdefghijk',
    'https://youtu.be/abcdefghijk?t=1',
  ])
    expect(youtubeId({ url })).toBe('abcdefghijk');
});
