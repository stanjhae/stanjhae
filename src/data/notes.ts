import type { Entry } from './catalogue';

export const notes: Entry[] = [
  {
    id: 'new-home',
    slug: 'a-place-for-the-rest',
    section: 'now',
    type: 'update',
    title: 'A place for the rest of me',
    activity: '2026-12-13',
    tags: ['This site'],
    status: 'published',
    visibility: 'public',
    related: ['hiitown', 'nature'],
    description: 'Writing, music and projects now share one home.',
    body: [
      'The new site brings together the essay archive, music, experiments and engineering CV. The timeline puts the dated pieces in order.',
    ],
  },
  {
    id: 'leaving-oxygean',
    slug: 'leaving-oxygean',
    section: 'now',
    type: 'update',
    title: 'My last day at OXygean',
    activity: '2026-12-01',
    tags: ['Work'],
    status: 'archived',
    visibility: 'private',
    related: ['hiitown'],
    description: 'I finished my time as CTO at OXygean on 1 December.',
  },
];
