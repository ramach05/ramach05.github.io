import type { Locale, SiteContent } from './data/types';
import { CONTACT_EMAIL, GITHUB_PROFILE, LINKEDIN_URL, SITE_URL } from './data/contact';

const SITE = SITE_URL;
const OG_IMAGE = `${SITE}/og.png`;

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

export function routeFor(locale: Locale): string {
  return locale === 'ru' ? '/ru/' : '/';
}

export function renderHead(locale: Locale, content: SiteContent): string {
  const url = SITE + routeFor(locale);
  const { meta } = content;

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Roman Kovalenko',
    jobTitle: meta.jobTitle,
    url,
    image: OG_IMAGE,
    email: `mailto:${CONTACT_EMAIL}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Moscow',
      addressCountry: 'RU',
    },
    knowsLanguage: ['ru', 'en'],
    knowsAbout: [
      'TypeScript',
      'React',
      'Vue',
      'Angular',
      'Next.js',
      'Node.js',
      'NestJS',
      'PostgreSQL',
      'Micro-frontends',
      'Frontend performance',
    ],
    sameAs: [GITHUB_PROFILE, 'https://t.me/ramach05', LINKEDIN_URL],
  };

  const tags = [
    `<title>${escapeAttribute(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttribute(meta.description)}" />`,
    '<meta name="author" content="Roman Kovalenko" />',
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}/" />`,
    `<link rel="alternate" hreflang="ru" href="${SITE}/ru/" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${escapeAttribute(meta.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeAttribute(meta.ogDescription)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${locale === 'ru' ? 'ru_RU' : 'en_US'}" />`,
    `<meta property="og:locale:alternate" content="${locale === 'ru' ? 'en_US' : 'ru_RU'}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    '<meta property="og:image:type" content="image/png" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escapeAttribute(meta.ogAlt)}" />`,
    '<meta property="og:site_name" content="Roman Kovalenko" />',
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">\n      ${JSON.stringify(person, null, 2).replace(/\n/g, '\n      ')}\n    </script>`,
  ];

  return tags.map((tag) => `    ${tag}`).join('\n');
}
