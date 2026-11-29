// What search engines read from each page of the Dnamo FC site: its title, description, address and structured data.
// Used by tools/build-club.mjs when it writes the pages and the sitemap. (The words on the pages themselves are in
// club-content.js; these are written separately so they can be tuned for search without changing what visitors read.)
//
// Titles are kept to about 60 characters and descriptions to about 155, so Google shows them whole.
import { CLUB_PAGES } from './club-content.js';

// The address the site is published at. Every page names itself (canonical) and the sitemap lists its pages here.
// Change this one line if the site is published at another address (for example without "www").
export const BASE = 'https://www.dnamofc.com';

export const BRAND = 'Dnamo Football Club';
const EMAIL = 'info@dnamofc.com';
const SOCIAL = ['https://www.instagram.com/dnamofc', 'https://www.linkedin.com/company/dnamo-fc/'];
const SHARE_IMAGE = '/hero-1.jpg';

export const HOME = {
  title: 'Dnamo FC | Youth Soccer in San Francisco & the Bay Area',
  description: 'Dnamo FC is a San Francisco youth soccer club serving the Bay Area: Juniors, Microsoccer, Recreational, Competitive and Travel teams, plus tryouts and soccer camps.',
};

export const SEO = {
  tryouts: ['Youth Soccer Tryouts in San Francisco | Dnamo FC',
    'Tryouts for Dnamo FC youth soccer teams in San Francisco. Find the right group, coach and level for your player and register for the upcoming season.'],
  about: ['About Dnamo FC | San Francisco Youth Soccer Club',
    'Learn about Dnamo FC, a San Francisco youth soccer club building players technically, tactically, physically and psychologically, with licensed coaches.'],
  agegroups: ['Youth Soccer Age Groups & Birth Years | Dnamo FC',
    "Find your child's youth soccer age group. Dnamo FC age groups follow the season year, August 1 to July 31, from U8 to U18, in San Francisco."],
  fees: ['Club Soccer Fees & Financial Aid | Dnamo FC San Francisco',
    'Dnamo FC fees for Competitive, Recreational, Microsoccer and Winter programs, plus needs-based financial aid and scholarships for San Francisco families.'],
  resources: ['Player Health & Recovery Resources | Dnamo FC',
    'Health and recovery partners for Dnamo FC players in San Francisco: injury care, recovery and long-term wellness beyond the training pitch.'],
  programs: ['Youth Soccer Programs in San Francisco | Dnamo FC',
    'Youth soccer programs in San Francisco and the Bay Area, from Juniors and Microsoccer to Recreational, Competitive and Travel teams, goalkeeper and private training.'],
  juniors: ['Dnamo Juniors: Toddler Soccer in San Francisco | Dnamo FC',
    'Dnamo Juniors introduces children aged 18 months to 3 years to soccer in San Francisco, with a parent or caregiver, one session a week.'],
  microsoccer: ['Microsoccer: Pre-K Soccer in San Francisco | Dnamo FC',
    'Microsoccer for Pre-K to 1st grade in San Francisco: one training a week plus weekend games, building a first team, a first coach and a love for soccer.'],
  recreational: ['Recreational Youth Soccer in San Francisco | Dnamo FC',
    'Recreational youth soccer for grades 2 to 5 in San Francisco: one training a week, SF Youth Soccer league games, and Fall and Spring seasons.'],
  competitive: ['Competitive Youth Soccer Teams in San Francisco | Dnamo FC',
    'Competitive youth soccer for ages U9 to U18 in San Francisco: licensed coaches, evaluations or tryouts, league play and tournaments.'],
  travel: ['Travel Soccer Teams in San Francisco | Dnamo FC',
    'Travel soccer in San Francisco: 2 to 3 trainings a week, NorCal Premier league play and tournaments for committed players. Tryouts required.'],
  goalkeeper: ['Goalkeeper Training in San Francisco | Dnamo FC Academy',
    'Dnamo Goalkeeper Academy in San Francisco: position-specific training for young goalkeepers, coached by former professional keepers.'],
  idp: ['Private Soccer Training in San Francisco | Dnamo FC',
    'Individual Development Program: private and small-group soccer training in San Francisco with a performance coach, film analysis and a personal plan.'],
  referee: ['Youth Soccer Referee Program in San Francisco | Dnamo FC',
    'Become a paid youth soccer referee in San Francisco. Ages 13 and older, $25 to $35 a match, in partnership with the San Francisco Soccer Referee Association.'],
  camps: ['Soccer Camps in San Francisco | Dnamo FC Youth Camps',
    'Youth soccer camps in San Francisco and the Bay Area: Summer, Thanksgiving, Winter and Spring camps for beginners and experienced players, led by expert coaches.'],
  'summer-camp': ['Summer Soccer Camp in San Francisco | Dnamo FC',
    'Week-long summer soccer camp in San Francisco: full-day or half-day options, after care, tournaments and expert coaching for young players.'],
  'future-soccer-star': ['Future Soccer Star Shootout: Free, Ages 3-8 | Dnamo FC',
    'Future Soccer Star Shootout: a free, no-pressure soccer event for ages 3 to 8 in San Francisco, hosted by Dnamo FC.'],
  'microsoccer-shootout': ['Free Microsoccer Shootout in San Francisco | Dnamo FC',
    "A free soccer shootout for our youngest players in San Francisco, hosted by Dnamo FC's Microsoccer program as a way of giving back."],
  'thanksgiving-camp': ['Thanksgiving Soccer Camp in San Francisco | Dnamo FC',
    'Thanksgiving soccer camp in San Francisco: high-energy drills and small-sided games that keep young players sharp over the holiday break.'],
  'winter-camp': ['Winter Soccer Camp in San Francisco | Dnamo FC',
    'Winter soccer camp in San Francisco: intensive, fast-paced training led by licensed coaches that keeps skills moving forward through the cold season.'],
  'spring-camp': ['Spring Soccer Camp in San Francisco | Dnamo FC',
    'Spring soccer camp in San Francisco: targeted sessions on technical skills and small-group tactics before the next season begins.'],
  contact: ['Contact Dnamo FC | Join a San Francisco Soccer Club',
    'Contact Dnamo FC to join a team, attend a training session or learn about our San Francisco youth soccer programs. Email ' + EMAIL + '.'],
};

const url = (slug) => (slug === 'home' ? BASE + '/' : BASE + '/' + slug);
const json = (data) => '\n<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>';

// The tags in the <head> that tell search engines and link previews what a page is
export function headTags(slug, title, description) {
  const page = url(slug);
  const og = [
    ['og:type', 'website'], ['og:site_name', BRAND], ['og:locale', 'en_US'], ['og:title', title], ['og:description', description],
    ['og:url', page], ['og:image', BASE + SHARE_IMAGE], ['og:image:alt', 'Dnamo FC players and coaches training in San Francisco'],
  ];
  const tw = [['twitter:card', 'summary_large_image'], ['twitter:title', title], ['twitter:description', description], ['twitter:image', BASE + SHARE_IMAGE]];
  const meta = (k, v, attr) => `\n<meta ${attr}="${k}" content="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`;
  let out = `\n<link rel="canonical" href="${page}">`;
  out += og.map(([k, v]) => meta(k, v, 'property')).join('') + tw.map(([k, v]) => meta(k, v, 'name')).join('');

  const club = {
    '@type': 'SportsClub', '@id': BASE + '/#club', name: BRAND, alternateName: ['Dnamo FC', 'Dnamo Football Club San Francisco'],
    url: BASE + '/', logo: BASE + '/logo.jpg', image: BASE + SHARE_IMAGE, description: HOME.description, sport: 'Soccer', email: EMAIL,
    areaServed: [{ '@type': 'City', name: 'San Francisco' }, { '@type': 'AdministrativeArea', name: 'San Francisco Bay Area' }],
    knowsAbout: ['Youth soccer', 'Soccer camps', 'Soccer tryouts', 'Goalkeeper training', 'Travel soccer', 'Recreational soccer'],
    sameAs: SOCIAL,
  };
  const website = { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: BRAND, publisher: { '@id': BASE + '/#club' } };
  if (slug === 'home') {
    out += json({ '@context': 'https://schema.org', '@graph': [club, website] });
  } else {
    const meta_ = CLUB_PAGES.find((p) => p.slug === slug);
    const crumbs = [{ name: 'Home', slug: 'home' }];
    const index = meta_ && meta_.group ? CLUB_PAGES.find((p) => p.group === meta_.group && p.index) : null;
    if (index && index.slug !== slug) crumbs.push({ name: index.label, slug: index.slug });
    crumbs.push({ name: meta_ ? meta_.label : title, slug });
    out += json({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', '@id': page + '#page', url: page, name: title, description, isPartOf: { '@id': BASE + '/#website' }, about: { '@id': BASE + '/#club' } },
        { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url(c.slug) })) },
      ],
    });
  }
  return out;
}

export const robotsTxt = () => `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`;

export function sitemapXml() {
  const priority = (slug) => (slug === 'home' ? '1.0' : ['programs', 'camps', 'tryouts'].includes(slug) ? '0.9' : '0.7');
  const slugs = ['home', ...CLUB_PAGES.map((p) => p.slug)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + slugs.map((s) => `  <url><loc>${url(s)}</loc><priority>${priority(s)}</priority></url>`).join('\n') + '\n</urlset>\n';
}
