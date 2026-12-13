export const navigation = [
  { href: '/', title: 'Index' },
  { href: '/ventures', title: 'Things I Make' },
  { href: '/words', title: 'Things I Think' },
  { href: '/sound', title: 'Things I Hear' },
  { href: '/now', title: 'Things I’m Doing' },
  { href: '/about', title: 'Who I Am' },
] as const;
export const pages = [
  ...navigation,
  { href: '/mind', title: 'The Mind' },
  { href: '/fragments', title: 'Fragments' },
  { href: '/figures', title: 'The Figures' },
  { href: '/unfinished', title: 'The Unfinished' },
  { href: '/timeline', title: 'The Timeline' },
  { href: '/cv', title: 'Professional history' },
] as const;
