import { randomInt } from 'node:crypto';
import { catalogue, href } from '@/data/catalogue';
export const dynamic = 'force-dynamic';
export function GET({ headers }: Request) {
  const from = headers.get('referer')?.split(/[?#]/)[0];
  const options = catalogue.map(href).filter((path) => !from?.endsWith(path));
  return new Response(null, {
    status: 307,
    headers: {
      Location: options.length ? options[randomInt(options.length)] : '/ventures',
      'Cache-Control': 'private, no-store',
    },
  });
}
