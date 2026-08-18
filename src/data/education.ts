import type { EducationEntry } from './types';

/**
 * EDUCATION, reverse-chronological.
 *
 * The CV gives years only, so both stamps carry year precision. Locations are
 * the institutions' own — the CV places The IT Solutions role in Debrecen,
 * Hungary, and Covenant University is in Nigeria.
 */
export const education: EducationEntry[] = [
  {
    id: 'university-of-debrecen',
    institution: 'University of Debrecen',
    credential: 'BSc Computer Science',
    location: 'Debrecen, Hungary',
    start: { year: 2016 },
    end: { year: 2019 },
  },
  {
    id: 'covenant-university',
    institution: 'Covenant University',
    credential: 'Computer Engineering',
    location: 'Nigeria',
    start: { year: 2012 },
    end: { year: 2014 },
  },
];
