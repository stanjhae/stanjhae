import { describe, expect, it } from 'vitest';

import { identity } from '@/data/identity';
import { CANONICAL_ORIGIN, PRODUCTION_ORIGIN } from '@/lib/site';

import { buildJsonLd } from './json-ld';

describe('buildJsonLd', () => {
  const graph = buildJsonLd();

  it('emits a Person and a WebSite on the canonical origin', () => {
    expect(CANONICAL_ORIGIN).toBe(PRODUCTION_ORIGIN);
    expect(graph['@context']).toBe('https://schema.org');
    expect(graph['@graph']).toHaveLength(2);

    const [person, site] = graph['@graph'];
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe(identity.name);
    expect(person.jobTitle).toBe(identity.title);
    expect(person.url).toBe(PRODUCTION_ORIGIN);
    expect(person.email).toBe('stanjhae.orji@gmail.com');
    expect(person.telephone).toBe('+971585526324');
    expect(person.address.addressLocality).toBe('Dubai');
    expect(person.address.addressCountry).toBe('UAE');
    expect(person.sameAs).toEqual([
      'https://linkedin.com/in/stanjhae',
      'https://github.com/stanjhae',
    ]);

    expect(site['@type']).toBe('WebSite');
    expect(site.url).toBe(PRODUCTION_ORIGIN);
    expect(site.author['@id']).toBe(person['@id']);
  });
});
