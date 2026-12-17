import type { Entry } from './catalogue';
import { identity } from './identity';

export function orderFeed({ entries, available }: { entries: Entry[]; available: boolean }) {
  const track = entries.find((entry) => entry.id === identity.cvReleaseId);
  if (!track) return entries;
  if (available) return [track, ...entries.filter((entry) => entry.id !== track.id)];
  return entries.filter(
    (entry, index) => entry.id !== track.id || index === entries.indexOf(track),
  );
}

export function youtubeId({ url }: { url: string }) {
  if (!URL.canParse(url)) return;
  const { protocol, hostname, pathname, searchParams } = new URL(url);
  if (protocol !== 'https:') return;
  const id =
    hostname === 'youtu.be'
      ? pathname.slice(1)
      : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(hostname) &&
          pathname === '/watch'
        ? searchParams.get('v')
        : null;
  if (id && /^[\w-]{11}$/.test(id)) return id;
}
