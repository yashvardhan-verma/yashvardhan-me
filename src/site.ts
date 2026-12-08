// Site-wide facts. Everything here comes from the current site; nothing is invented.
export const SITE = {
  name: 'Yashvardhan',
  handle: 'yashvardhan',
  title: 'Yashvardhan — software engineer',
  description:
    'Software engineer in Noida, India, working on backend systems and applied AI. Case studies, writing and a public journal.',
  location: 'Noida, India',
  email: 'iamyashvardhan6@gmail.com',
  url: 'https://yashvardhan.me',
  socials: {
    github: 'https://github.com/yashvardhan-verma/',
    linkedin: 'https://www.linkedin.com/in/yashvardhan-60b3a5184/',
    twitter: 'https://twitter.com/yashvrdhnx',
  },
  twitterHandle: '@yashvrdhnx',
} as const;

export type Section = 'work' | 'writing' | 'journal' | 'now' | 'about';

export const NAV: { id: Section; label: string; href: string }[] = [
  { id: 'work', label: 'Work', href: '/work/' },
  { id: 'writing', label: 'Writing', href: '/writing/' },
  { id: 'journal', label: 'Journal', href: '/journal/' },
  { id: 'now', label: 'Now', href: '/now/' },
  { id: 'about', label: 'About', href: '/about/' },
];

export const WRITING_CATEGORIES = [
  'Backend',
  'System design',
  'AI / ML',
  'Programming',
  'Experiments',
  'Opinions',
] as const;

export const JOURNAL_TYPES = ['running', 'swimming', 'music', 'books', 'life'] as const;
