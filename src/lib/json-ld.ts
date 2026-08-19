import { education } from '@/data/education';
import { identity } from '@/data/identity';
import { CANONICAL_ORIGIN, SITE_NAME } from '@/lib/site';

export interface JsonLdOrganization {
  '@type': 'Organization';
  name: string;
}

export interface JsonLdEducationalOrganization {
  '@type': 'EducationalOrganization';
  name: string;
}

export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': [JsonLdPerson, JsonLdWebSite];
}

export interface JsonLdPerson {
  '@type': 'Person';
  '@id': string;
  name: string;
  jobTitle: string;
  description: string;
  url: string;
  image: string;
  email: string;
  telephone: string;
  address: {
    '@type': 'PostalAddress';
    addressLocality: string;
    addressCountry: string;
  };
  sameAs: string[];
  worksFor: JsonLdOrganization;
  alumniOf: JsonLdEducationalOrganization[];
}

export interface JsonLdWebSite {
  '@type': 'WebSite';
  '@id': string;
  name: string;
  url: string;
  author: { '@id': string };
}

function contactHref({ id }: { id: 'email' | 'phone' | 'linkedin' | 'github' }): string {
  const channel = identity.contact.find((entry) => entry.id === id);
  return channel?.href ?? '';
}

/**
 * Person + WebSite graph from the identity record.
 *
 * URLs stay on the canonical origin so a preview deploy cannot attach the
 * operator to a throwaway host.
 */
export function buildJsonLd(): JsonLdGraph {
  const personId = `${CANONICAL_ORIGIN}/#person`;
  const email = identity.contact.find((channel) => channel.id === 'email')?.value ?? '';
  const telephone = contactHref({ id: 'phone' }).replace(/^tel:/, '');
  const sameAs = [contactHref({ id: 'linkedin' }), contactHref({ id: 'github' })].filter(
    (href) => href !== '',
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: identity.name,
        jobTitle: identity.title,
        description: identity.positioning,
        url: CANONICAL_ORIGIN,
        image: new URL('/opengraph-image', CANONICAL_ORIGIN).toString(),
        email,
        telephone,
        address: {
          '@type': 'PostalAddress',
          addressLocality: identity.location.city,
          addressCountry: identity.location.country,
        },
        sameAs,
        worksFor: {
          '@type': 'Organization',
          name: identity.employer,
        },
        alumniOf: education.map((entry) => ({
          '@type': 'EducationalOrganization',
          name: entry.institution,
        })),
      },
      {
        '@type': 'WebSite',
        '@id': `${CANONICAL_ORIGIN}/#website`,
        name: SITE_NAME,
        url: CANONICAL_ORIGIN,
        author: { '@id': personId },
      },
    ],
  };
}

/**
 * Inline-script safe JSON-LD. A raw `<` inside a string would close the
 * `<script>` tag; `\u003c` is what JSON parsers already accept.
 */
export function serializeJsonLd({ graph }: { graph: JsonLdGraph }): string {
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
