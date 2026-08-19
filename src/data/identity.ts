import {
  mdiEmailOutline,
  mdiGithub,
  mdiLinkedin,
  mdiMapMarkerOutline,
  mdiPhoneOutline,
} from '@mdi/js';

import type { ContactChannel, CvAsset, HeadlineStat, Identity } from './types';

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
    plainLabel: 'Email',
    value: 'stanjhae.orji@gmail.com',
    href: 'mailto:stanjhae.orji@gmail.com',
    iconPath: mdiEmailOutline,
    primary: true,
  },
  {
    id: 'phone',
    label: 'VOICE',
    plainLabel: 'Phone',
    value: '+971 58 552 6324',
    href: 'tel:+971585526324',
    iconPath: mdiPhoneOutline,
    primary: true,
  },
  {
    id: 'linkedin',
    label: 'NETWORK',
    plainLabel: 'LinkedIn',
    value: 'linkedin.com/in/stanjhae',
    href: 'https://linkedin.com/in/stanjhae',
    iconPath: mdiLinkedin,
    primary: true,
  },
  {
    id: 'github',
    label: 'REPOSITORY',
    plainLabel: 'GitHub',
    value: `github.com/${GITHUB_HANDLE}`,
    href: `https://github.com/${GITHUB_HANDLE}`,
    iconPath: mdiGithub,
    primary: true,
  },
  {
    id: 'location',
    label: 'STATION',
    plainLabel: 'Location',
    value: 'Dubai, UAE',
    href: null,
    iconPath: mdiMapMarkerOutline,
    primary: false,
  },
];

/**
 * Source CV. Served from `public/` at this exact filename — view and download
 * both point here, nowhere else.
 */
export const cv: CvAsset = {
  href: '/Chijindu_Stanley_Orji_CV.pdf',
  filename: 'Chijindu_Stanley_Orji_CV.pdf',
};

const headlineStats: HeadlineStat[] = [
  {
    id: 'current',
    label: 'CURRENT ROLE',
    display: 'CTO',
    odometer: null,
    source: 'OXygean, Dubai — consumer platform at ~400K monthly users',
  },
  {
    id: 'mau',
    label: 'MONTHLY USERS',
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
];

export const identity: Identity = {
  name: 'Chijindu Stanley Orji',
  shortName: 'Stanley Orji',
  callSign: 'STANJHAE',
  discipline: 'Technology Leader',
  title: 'CTO / Principal Engineer / 0→1 Product Builder',
  titleParts: ['CTO', 'Principal Engineer', '0→1 Product Builder'],
  currentAssignment: 'CTO at OXygean',
  employer: 'OXygean',
  positioning:
    'CTO at OXygean — a consumer platform at ~400,000 monthly users. I still write the code.',
  invitation:
    'Hiring a CTO or principal engineer, or need a product taken from zero to production? Write to me.',
  profile:
    'CTO at OXygean, a consumer platform at ~400,000 monthly users. 12+ years building products across fintech, media, EdTech and consumer — architecture through production.',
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
  cv,
};

export function getContactChannel({ id }: { id: ContactChannel['id'] }): ContactChannel | undefined {
  return identity.contact.find((channel) => channel.id === id);
}
