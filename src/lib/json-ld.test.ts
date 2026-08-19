import { describe, expect, it } from 'vitest';

import { identity } from '@/data/identity';
import { CANONICAL_ORIGIN, PRODUCTION_ORIGIN } from '@/lib/site';

import { buildJsonLd, serializeJsonLd } from './json-ld';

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
    expect(person.description).toBe(identity.positioning);
    expect(person.url).toBe(PRODUCTION_ORIGIN);
    expect(person.image).toBe(`${PRODUCTION_ORIGIN}/opengraph-image`);
    expect(person.email).toBe('stanjhae.orji@gmail.com');
    expect(person.telephone).toBe('+971585526324');
    expect(person.address.addressLocality).toBe('Dubai');
    expect(person.address.addressCountry).toBe('UAE');
    expect(person.sameAs).toEqual([
      'https://linkedin.com/in/stanjhae',
      'https://github.com/stanjhae',
    ]);
    expect(person.worksFor).toEqual({ '@type': 'Organization', name: identity.employer });
    expect(person.alumniOf.map((entry) => entry.name)).toEqual([
      'University of Debrecen',
      'Covenant University',
    ]);

    expect(site['@type']).toBe('WebSite');
    expect(site.url).toBe(PRODUCTION_ORIGIN);
    expect(site.author['@id']).toBe(person['@id']);
  });
});

describe('serializeJsonLd', () => {
  it('round-trips the live graph', () => {
    const graph = buildJsonLd();
    expect(JSON.parse(serializeJsonLd({ graph }))).toEqual(graph);
  });

  it('escapes raw angle brackets so the script tag cannot be closed', () => {
    const graph = buildJsonLd();
    const [person, site] = graph['@graph'];
    const poisoned = {
      ...graph,
      '@graph': [{ ...person, name: 'A </script> name' }, site],
    } satisfies typeof graph;

    const serialized = serializeJsonLd({ graph: poisoned });

    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
    expect(JSON.parse(serialized)['@graph'][0]?.name).toBe('A </script> name');
  });
});
