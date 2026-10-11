import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_YEARS } from '../src/config/years.ts';

// 1. Source of Truth: Active Non-Gregorian Calendars
const CALENDARS = [
  'hindu-vikram',
  'islamic-civil',
  'hebrew',
  'persian',
  'indian-saka',
  'chinese',
  'coptic',
  'ethiopic'
];

// 2. Source of Truth: Observance Slugs from src/engines/observance/rules.ts
const rulesContent = fs.readFileSync('src/engines/observance/rules.ts', 'utf8');
const OBSERVANCES = [...rulesContent.matchAll(/id:\s*'([^']+)'/g)].map(m => m[1]);

// 3. Source of Truth: Static Hub & Legal Pages
const STATIC_PAGES = [
  'about',
  'contact',
  'privacy',
  'terms'
];

// 4. Source of Truth: Tradition Category Hubs
const TRADITION_CATEGORIES = [
  'hindu',
  'islamic',
  'jewish',
  'persian',
  'christian',
  'national'
];

// 5. Source of Truth: Evergreen Editorial Guides (Pilot)
const EDITORIAL_GUIDES = [
  'why-traditional-holiday-dates-change'
];

const SITE_ORIGIN = 'https://checkyourcalendar.com';
const LOCALES = ['en', 'hi', 'gu'];

/**
 * Builds canonical path with or without locale prefix
 */
function getLocalizedUrl(cleanPath, lang) {
  const normalizedPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
  if (lang === 'en') {
    return normalizedPath === '/' ? SITE_ORIGIN + '/' : `${SITE_ORIGIN}${normalizedPath}`;
  }
  return normalizedPath === '/' ? `${SITE_ORIGIN}/${lang}/` : `${SITE_ORIGIN}/${lang}${normalizedPath}`;
}

/**
 * Emits XML block for a single clean canonical route across all supported locales
 */
function createUrlEntry(cleanPath) {
  const enUrl = getLocalizedUrl(cleanPath, 'en');
  const hiUrl = getLocalizedUrl(cleanPath, 'hi');
  const guUrl = getLocalizedUrl(cleanPath, 'gu');

  return LOCALES.map(loc => {
    const selfUrl = getLocalizedUrl(cleanPath, loc);
    return `  <url>
    <loc>${selfUrl}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />
    <xhtml:link rel="alternate" hreflang="hi" href="${hiUrl}" />
    <xhtml:link rel="alternate" hreflang="gu" href="${guUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />
  </url>`;
  }).join('\n');
}


export function generateSitemapXml() {
  const cleanPaths = [];

  // 1. Homepage
  cleanPaths.push('/');

  // 2. Directory Hubs
  cleanPaths.push('/calendars');
  cleanPaths.push('/observances');

  // 2b. Tradition Hubs
  for (const cat of TRADITION_CATEGORIES) {
    cleanPaths.push(`/observances/${cat}`);
  }

  // 2c. Guides Index
  cleanPaths.push('/guides');

  // 3. Static & Legal Pages
  for (const page of STATIC_PAGES) {
    cleanPaths.push(`/${page}`);
  }

  // 4. Calendar Overview Pages
  for (const calId of CALENDARS) {
    cleanPaths.push(`/calendar/${calId}`);
  }

  // 5. Calendar Month Pages (YYYY-MM)
  for (const calId of CALENDARS) {
    for (const year of SUPPORTED_YEARS) {
      for (let m = 1; m <= 12; m++) {
        const monthStr = String(m).padStart(2, '0');
        cleanPaths.push(`/calendar/${calId}/${year}-${monthStr}`);
      }
    }
  }

  // 6. Observance Detail Pages
  for (const obsId of OBSERVANCES) {
    cleanPaths.push(`/observance/${obsId}`);
  }

  // 7. Date Pages (YYYY-MM-DD across SUPPORTED_YEARS)
  const startYear = SUPPORTED_YEARS[0];
  const endYear = SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1];
  const startDate = new Date(startYear, 0, 1);
  const endDate = new Date(endYear, 11, 31);

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    cleanPaths.push(`/date/${y}-${m}-${day}`);
  }

  // 8. Editorial Guides
  for (const slug of EDITORIAL_GUIDES) {
    cleanPaths.push(`/guide/${slug}`);
  }

  const entries = cleanPaths.map(p => createUrlEntry(p)).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`;

  return { xml, cleanPathsCount: cleanPaths.length, totalUrlsCount: cleanPaths.length * LOCALES.length };
}

// Generate and write
const result = generateSitemapXml();
const targetPath = path.resolve('public/sitemap.xml');
fs.writeFileSync(targetPath, result.xml, 'utf8');
console.log(`Generated ${targetPath} with ${result.totalUrlsCount} URLs (${result.cleanPathsCount} base routes * ${LOCALES.length} locales).`);

// If dist directory exists, also write to dist/sitemap.xml
const distSitemap = path.resolve('dist/sitemap.xml');
if (fs.existsSync(path.resolve('dist'))) {
  fs.writeFileSync(distSitemap, result.xml, 'utf8');
  console.log(`Also updated ${distSitemap}`);
}
