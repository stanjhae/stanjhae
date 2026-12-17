export const navigation = [
  { href: '/', title: 'Index' },
  { href: '/ventures', title: 'Things I Make' },
  { href: '/words', title: 'Things I Think' },
  { href: '/sound', title: 'Music' },
  { href: '/now', title: 'Now' },
  { href: '/about', title: 'Who I Am' },
] as const;
export const pages = [
  ...navigation,
  { href: '/figures', title: 'The Figures' },
  { href: '/timeline', title: 'The Timeline' },
  { href: '/cv', title: 'Professional history' },
] as const;
