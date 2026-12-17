import { it, expect } from 'vitest';
import { orderFeed, youtubeId } from './campaign';
import { lately, cavalry, featured } from './catalogue';
import { identity } from './identity';
it('pins the recording once without changing archive order or dates', () => {
  const pinned = orderFeed({ entries: [...lately, cavalry], available: true });
  expect(pinned[0]).toBe(cavalry);
  expect(pinned.slice(1)).toEqual(lately.filter((row) => row.id !== identity.cvReleaseId));
  expect(orderFeed({ entries: [...lately, cavalry], available: false })).toEqual(lately);
  expect(cavalry.activity).toBe('2026-12');
  expect(featured[0].id).toBe('hiitown');
});
it('leaves the feed intact without a public recording', () => {
  const entries = lately.filter((entry) => entry !== cavalry);
  expect(orderFeed({ entries, available: true })).toEqual(entries);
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
