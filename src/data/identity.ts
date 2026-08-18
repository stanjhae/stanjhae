import {
  mdiEmailOutline,
  mdiGithub,
  mdiLinkedin,
  mdiMapMarkerOutline,
  mdiPhoneOutline,
} from '@mdi/js';

import type { ContactChannel, HeadlineStat, Identity } from './types';

/**
 * UPTIME ORIGIN — the epoch the live counter runs from.
 *
 * The counter must say exactly what the CV says: "12+ YRS BUILDING SOFTWARE".
 * That claim is the ceiling as well as the floor here — a live readout that
 * climbs past the source document is the one failure this site cannot afford,
 * because every figure on it is supposed to trace back to the CV.
 *
 * So the origin is the completion of the Covenant University Computer
 * Engineering programme, which the CV dates 2012–2014. The Nigerian academic
 * session runs to midsummer, so 1 July 2014 is the defensible constant: it is
 * the last dated fact before the professional record begins, and it reads 12
 * years and change today rather than the near-fourteen an intake-date origin
 * would assert. Fixed in UTC so the server and the client agree on the digits.
 */
export const UPTIME_ORIGIN_ISO = '2014-07-01T00:00:00.000Z';
export const UPTIME_ORIGIN = new Date(UPTIME_ORIGIN_ISO);

/**
 * GitHub handle. The CV links "GitHub" without printing the URL, so the handle
 * was taken from the LinkedIn slug and the site domain, both `stanjhae`, and
 * then checked against the live profile — `github.com/stanjhae`, joined 2015,
 * located Dubai, UAE. It resolves to the right person rather than to a
 * stranger who happens to hold the name.
 */
const GITHUB_HANDLE = 'stanjhae';

const contact: ContactChannel[] = [
  {
    id: 'email',
    label: 'UPLINK',
    value: 'stanjhae.orji@gmail.com',
    href: 'mailto:stanjhae.orji@gmail.com',
    iconPath: mdiEmailOutline,
    primary: true,
  },
  {
    id: 'phone',
    label: 'VOICE',
    value: '+971 58 552 6324',
    href: 'tel:+971585526324',
    iconPath: mdiPhoneOutline,
    primary: true,
  },
  {
    id: 'linkedin',
    label: 'NETWORK',
    value: 'linkedin.com/in/stanjhae',
    href: 'https://linkedin.com/in/stanjhae',
    iconPath: mdiLinkedin,
    primary: true,
  },
  {
    id: 'github',
    label: 'REPOSITORY',
    value: `github.com/${GITHUB_HANDLE}`,
    href: `https://github.com/${GITHUB_HANDLE}`,
    iconPath: mdiGithub,
    primary: true,
  },
  {
    id: 'location',
    label: 'STATION',
    value: 'Dubai, UAE',
    href: null,
    iconPath: mdiMapMarkerOutline,
    primary: false,
  },
];

const headlineStats: HeadlineStat[] = [
  {
    id: 'mau',
    label: 'MAU PLATFORM',
    display: '~400K',
    odometer: { value: 400, prefix: '~', suffix: 'K' },
    source: 'OXygean consumer platform, monthly active users',
  },
  {
    id: 'devices',
    label: 'ACTIVE DEVICES',
    display: '500K+',
    odometer: { value: 500, prefix: '', suffix: 'K+' },
    source: 'TeachBuddy on Android TV, at Voizzit IndiaFirst',
  },
  {
    id: 'years',
    label: 'BUILDING SOFTWARE',
    display: '12+ YRS',
    odometer: { value: 12, prefix: '', suffix: '+ YRS' },
    source: 'Continuous since 2014, Covenant University onward',
  },
  {
    id: 'zero-to-one',
    label: 'PRODUCTS & PLATFORMS',
    display: '0→1',
    odometer: null,
    source: 'Ambiguity to production, consumer and business products',
  },
];

export const identity: Identity = {
  name: 'Chijindu Stanley Orji',
  shortName: 'Stanley Orji',
  callSign: 'STANJHAE',
  discipline: 'Technology Leader',
  title: 'CTO / Principal Engineer / 0→1 Product Builder',
  titleParts: ['CTO', 'Principal Engineer', '0→1 Product Builder'],
  positioning:
    'I build and scale digital products from architecture through production — across mobile, web, backend, AI and emerging technology.',
  profile:
    'Technology leader and hands-on engineer with 12+ years building and scaling web, mobile and platform products across fintech, media, EdTech, PropTech and consumer technology. Experienced across technical strategy, system architecture, engineering leadership and 0→1 product development — from first architecture decisions through production systems serving hundreds of thousands of users. AI-augmented engineering is embedded in day-to-day delivery, without compromising code ownership, review standards or operational rigor.',
  location: {
    city: 'Dubai',
    country: 'UAE',
    display: 'Dubai, UAE',
    timeZone: 'Asia/Dubai',
    utcOffset: 'UTC+04:00',
    lat: 25.2048,
    lon: 55.2708,
  },
  contact,
  headlineStats,
};

export function getContactChannel({ id }: { id: ContactChannel['id'] }): ContactChannel | undefined {
  return identity.contact.find((channel) => channel.id === id);
}
