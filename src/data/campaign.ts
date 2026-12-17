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
