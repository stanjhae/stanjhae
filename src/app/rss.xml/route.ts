import { catalogue, lately, href, kinds } from '@/data/catalogue';
import { canonicalUrl } from '@/lib/site';
export const dynamic = 'force-static';
function escapeXml({ text }: { text: string }) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
export function GET() {
  const items = [...new Set([...lately, ...catalogue])].map((entry) => {
    const url = escapeXml({ text: canonicalUrl({ path: href(entry) }) });
    return `<item><title>${escapeXml({ text: entry.title })}</title><link>${url}</link><guid>${url}</guid><category>${kinds[entry.type]}</category><description>${escapeXml({ text: entry.description })}</description>${entry.published ? '<pubDate>' + new Date(entry.published).toUTCString() + '</pubDate>' : ''}</item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
 <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>stanjhae.</title><description>Things I think about, make and hear.</description><link>${canonicalUrl({ path: '/' })}</link><language>en</language><atom:link href="${canonicalUrl({ path: '/rss.xml' })}" rel="self" type="application/rss+xml"/>${items.join('\n')}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
}
