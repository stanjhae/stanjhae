import type { Route } from 'next';

export type Figure = {
  file: string;
  number: string;
  name: string;
  alt: string;
  note: string;
  path: Route;
  link: string;
};

export const figures: Figure[] = [
  {
    number: '01',
    name: 'Head in the clouds',
    file: 'mind',
    alt: 'Clouds spill out of a torn marble head as birds fly past a crimson sun.',
    note: 'Stone is good at holding a pose. Clouds are terrible at it. Here they have to share a head.',
    path: '/about',
    link: 'Who I am',
  },
  {
    number: '02',
    name: 'A leap of faith',
    file: 'hare',
    alt: 'A hare suspended above a mountain ridge in front of a red sun.',
    note: 'The hare has left one mountain. The picture ends before we find out where it lands.',
    path: '/rabbit-hole',
    link: 'Take a chance',
  },
  {
    number: '03',
    name: 'Sound waves',
    file: 'sound',
    alt: 'A black vinyl record rises out of the surf.',
    note: 'A groove on a record is a single, very long spiral. A wave breaks once. Put the needle back and it breaks again.',
    path: '/sound',
    link: 'Things I hear',
  },
];
