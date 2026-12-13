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
    related: ['hiitown', 'nature', 'last'],
    description:
      'Today I put a new version of this site online. My CV is still here. It’s got a much smaller room.',
    body: [
      'It used to be very easy to tell what I did for a living from my homepage. Try working out from that same page whether I’d ever written satire.',
      'Now you can start with an essay, end up at an auction for the last word, and find the CV if you were genuinely looking for it. I’m curious where people will go first.',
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
    status: 'published',
    visibility: 'public',
    related: ['new-home', 'hiitown'],
    description: 'I finished my time as CTO at OXygean on 1 December.',
    body: [
      'I want to spend more of my time building things I can own and live with for a while. Hiitown is one of them. The rest of this site should give you a sense of how many different directions that could take.',
    ],
  },
];
