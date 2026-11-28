/**
 * Company details used across the site (header, footer, contact pages).
 * Contact details and headline numbers live in src/data/site.json, so editors can
 * change them from the dashboard (Site settings). NOTE: current values are samples.
 */
import data from '../data/site.json';

export const SITE = {
  name: 'Afri Prime Poll',
  legalName: 'Afri Prime Poll Limited',
  tagline: 'Listening to Africa. Understanding the Pulse. Shaping Better Decisions.',
  description:
    'Afri Prime Poll runs polls, surveys and media research across Africa for governments, NGOs, businesses and the media.',
  ...data,
  phoneHref: `tel:${data.phone.replace(/[^+\d]/g, '')}`,
};

export const NAV = [
  { label: 'About', href: '/about/' },
  { label: 'Research', href: '/research/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Reports', href: '/reports/' },
  { label: 'Data', href: '/data/' },
  { label: 'Methodology', href: '/methodology/' },
  { label: 'Contact', href: '/contact/' },
] as const;
