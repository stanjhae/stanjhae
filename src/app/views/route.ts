import { pages } from '@/data/navigation';
export function POST({ headers }: Request) {
  const section = pages.find((p) => p.href === headers.get('x-section'));
  if (
    process.env.COUNT_SECTIONS === '1' &&
    section &&
    headers.get('sec-fetch-site') === 'same-origin' &&
    headers.get('dnt') !== '1' &&
    headers.get('sec-gpc') !== '1'
  ) {
    console.info(JSON.stringify({ event: 'section-view', section: section.href }));
  }
  return new Response(null, { status: 204 });
}
