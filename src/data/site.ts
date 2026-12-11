export const site = {
  name: 'Brouwerij Nooitgedacht',
  tagline: 'Bier met een verhaal. En een hoop bubbels.',
  description:
    'Brouwerij Nooitgedacht is een Utrechtse vriendenclub die sinds 2017 lekkere biertjes brouwt, experimenteert en de boel lekker laat borrelen.',
  email: 'proost@brouwerijnooitgedacht.nl',
  city: 'Utrecht',
  since: 2017,
  url: process.env.SITE_URL || 'https://brouwerijnooitgedacht.nl',
};

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Bieren', href: '/bieren' },
  {
    label: 'Speeltuin',
    href: '/speeltuin',
    children: [
      { label: 'Projecten', href: '/speeltuin' },
      { label: 'Agenda', href: '/speeltuin/agenda' },
      { label: 'Gerechten', href: '/speeltuin/gerechten' },
    ],
  },
  {
    label: 'Over',
    href: '/over',
    children: [
      { label: 'De brouwers', href: '/over/brouwers' },
      { label: 'Onze geschiedenis', href: '/over/geschiedenis' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

export const cta = { label: 'Word lid', href: '/contact' };
