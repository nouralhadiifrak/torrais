#!/usr/bin/env node
/* =====================================================================
   Met à jour le référencement de toutes les pages à partir de
   assets/js/config.js (fiche entreprise) et du tableau PAGES ci-dessous :
     - <title> et meta description (uniques par page)
     - bloc <!-- SEO --> : canonical, Open Graph, Twitter, Search Console,
       données structurées Google (JSON-LD), Google Analytics
     - sitemap.xml
   Utilisation :   node tools/sync-config.js
   (à relancer après chaque modification de config.js)
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/config.js'), 'utf8'), sandbox);
const C = sandbox.window.TORRAIS_CONFIG;
const SITE = C.siteUrl.replace(/\/$/, '');
const NAME = C.businessName;
const OG_DEFAULT = '/assets/img/og-image.jpg';
const TODAY = new Date().toISOString().slice(0, 10);

/* titre, description et image de partage de chaque page (les pages absentes gardent les leurs) */
const PAGES = {
  'index.html': { title: `${NAME} | Traiteur à Casablanca – Mariages & Réceptions`, description: `${NAME}, traiteur à Casablanca pour mariages, fiançailles, aqiqa et réceptions : cuisine marocaine faite maison, buffets, neggafa et décoration. Devis gratuit.`, priority: '1.0', business: true },
  'services.html': { title: `Nos services de traiteur à Casablanca | ${NAME}`, description: `Mariages et fiançailles, baptêmes et aqiqa, réceptions et buffets d'entreprise, fêtes privées : les services de ${NAME}, traiteur à Casablanca.`, priority: '0.9' },
  'mariage.html': { title: `Traiteur mariage & fiançailles à Casablanca | ${NAME}`, description: `Traiteur de mariage et de fiançailles à Casablanca : dîner marocain, neggafa, décoration, musique et photographe. Packs Essentiel, Villa et Salle de fête.`, priority: '0.9' },
  'bapteme.html': { title: `Traiteur baptême & aqiqa à Casablanca | ${NAME}`, description: `Traiteur pour baptême et aqiqa à Casablanca : méchoui, viande aux pruneaux, thé et douceurs, chez vous ou en salle. Devis gratuit.`, priority: '0.9' },
  'entreprise.html': { title: `Traiteur pour événements d'entreprise à Casablanca | ${NAME}`, description: `Traiteur sur mesure pour vos événements d'entreprise à Casablanca : séminaires, inaugurations, cocktails, soirées de fin d'année. Devis personnalisé sous 24–48 h.`, priority: '0.9' },
  'evenements-prives.html': { title: `Traiteur pour événements privés à Casablanca | ${NAME}`, description: `Traiteur sur mesure pour vos fêtes privées à Casablanca : anniversaires, dîners à domicile, retour de Hajj ou Omra, fêtes de famille. Devis sous 24–48 h.`, priority: '0.8' },
  'menus.html': { title: `Menus traiteur marocain à Casablanca | ${NAME}`, description: `Les menus de ${NAME}, traiteur à Casablanca : pastillas, viande aux pruneaux, poulet rôti, méchoui, desserts, jus et thé à la menthe.`, priority: '0.8' },
  'galerie.html': { title: `Galerie mariages & réceptions à Casablanca | ${NAME}`, description: `Photos de mariages, fiançailles, aqiqa et réceptions préparés par ${NAME}, traiteur à Casablanca : tables, buffets, décoration et plats.`, priority: '0.8' },
  'contact.html': { title: `Contact & devis traiteur à Casablanca | ${NAME}`, description: `Contactez ${NAME}, traiteur à Sidi Moumen, Casablanca : téléphone, WhatsApp, adresse et carte. Demandez votre devis gratuit pour votre événement.`, priority: '0.9', business: true },
  'apropos.html': { title: `À propos de ${NAME}, traiteur à Casablanca`, description: `${NAME}, maison de traiteur casablancaise : cuisine faite maison, service attentionné et tout au même endroit pour vos mariages et réceptions.`, priority: '0.6' },
  'composer.html': { title: `Composez votre mariage ou événement | ${NAME}`, description: `Composez votre mariage ou votre événement en une minute : lieu, pack et menu, avec une estimation immédiate. ${NAME}, traiteur à Casablanca.`, priority: '0.7' },
  'commande-menu.html': { title: `Commander un menu traiteur | ${NAME}`, description: `Choisissez vos plats ${NAME} (pastillas, viandes, poisson, desserts, jus…) et envoyez votre liste sur WhatsApp. Traiteur à Casablanca.`, priority: '0.6' },
  'mentions-legales.html': { title: `Mentions légales | ${NAME}`, description: `Mentions légales du site ${SITE.replace('https://', '')} : éditeur, hébergeur et propriété intellectuelle. ${NAME}, traiteur à Casablanca.`, priority: '0.2' },
  'confidentialite.html': { title: `Politique de confidentialité | ${NAME}`, description: `Politique de confidentialité de ${NAME} (loi marocaine 09-08) : données collectées, utilisation, durée de conservation et vos droits.`, priority: '0.2' },
};
// les anciens packs Entreprise / Privés redirigent vers les pages « sur mesure » (vercel.json)
const SKIP = new Set(['evenement.html', 'pack-entreprise-essentiel.html', 'pack-entreprise-prestige.html', 'pack-entreprise-royal.html', 'pack-prive-essentiel.html', 'pack-prive-prestige.html', 'pack-prive-royal.html']); // simple redirection, non indexée

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const intl = (p) => (p ? '+212' + String(p).replace(/\D/g, '').replace(/^0/, '') : '');

function businessJsonLd() {
  const sameAs = [C.instagram, C.facebook, C.googleProfile].filter(Boolean);
  const address = { '@type': 'PostalAddress', streetAddress: [C.street, C.district].filter(Boolean).join(', '), addressLocality: C.city, addressRegion: C.region, addressCountry: C.country };
  if (C.postalCode) address.postalCode = C.postalCode;
  const biz = {
    '@context': 'https://schema.org',
    '@type': ['FoodEstablishment', 'LocalBusiness'],
    '@id': SITE + '/#business',
    name: NAME,
    description: `Traiteur à ${C.city} : mariages, fiançailles, baptêmes et aqiqa, réceptions et buffets d'entreprise. Cuisine marocaine, neggafa, décoration, tyafer.`,
    url: SITE + '/',
    logo: SITE + '/assets/img/brand/logo.webp',
    image: SITE + OG_DEFAULT,
    telephone: intl(C.phone),
    email: C.email || undefined,
    address,
    areaServed: (C.areaServed || [C.city]).map((n) => ({ '@type': 'City', name: n })),
    servesCuisine: ['Marocaine'],
    priceRange: 'DH',
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: C.opens, closes: C.closes }],
    sameAs: sameAs.length ? sameAs : undefined,
    contactPoint: [C.phone, C.phone2].filter(Boolean).map((p) => ({ '@type': 'ContactPoint', telephone: intl(p), contactType: 'customer service', availableLanguage: ['French', 'Arabic'] })),
  };
  if (C.geo && C.geo.lat) biz.geo = { '@type': 'GeoCoordinates', latitude: C.geo.lat, longitude: C.geo.lng };
  return JSON.stringify(biz);
}

function seoBlock(file, meta) {
  const url = file === 'index.html' ? SITE + '/' : `${SITE}/${file}`;
  const img = SITE + OG_DEFAULT; // image de partage 1200 × 630 (JPG : lisible par WhatsApp, Facebook, X)
  const lines = [
    '<!-- SEO (généré par tools/sync-config.js : ne pas modifier à la main) -->',
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(NAME)}">`,
    `<meta property="og:locale" content="fr_MA">`,
    `<meta property="og:title" content="${esc(meta.title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:alt" content="${esc(NAME + ', traiteur à ' + C.city)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(meta.title)}">`,
    `<meta name="twitter:description" content="${esc(meta.description)}">`,
    `<meta name="twitter:image" content="${img}">`,
  ];
  // Google Search Console : balise de vérification sur toutes les pages
  if (C.searchConsole) lines.push(`<meta name="google-site-verification" content="${esc(C.searchConsole)}">`);
  else if (file === 'index.html') lines.push('<!-- TODO Google Search Console : renseigner searchConsole dans assets/js/config.js puis relancer node tools/sync-config.js -->');
  if (meta.business) lines.push(`<script type="application/ld+json">${businessJsonLd()}</script>`);
  if (file === 'index.html') lines.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', name: NAME, url: SITE + '/', inLanguage: 'fr-MA' })}</script>`);
  lines.push('<script src="assets/js/analytics.js" defer></script>');
  lines.push('<!-- /SEO -->');
  return lines.map((l) => '  ' + l).join('\n');
}

const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !SKIP.has(f)).sort();
const sitemap = [];
for (const file of files) {
  const p = path.join(ROOT, file);
  let s = fs.readFileSync(p, 'utf8');
  const meta = Object.assign({}, PAGES[file] || {});
  if (!meta.title) meta.title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || NAME;
  if (!meta.description) meta.description = ((s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  s = s.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`);
  s = s.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(meta.description)}">`);
  const start = s.indexOf('  <!-- SEO'), end = s.indexOf('<!-- /SEO -->');
  if (start < 0 || end < 0) { console.warn('⚠ bloc SEO absent :', file); continue; }
  s = s.slice(0, start) + seoBlock(file, meta) + s.slice(end + '<!-- /SEO -->'.length);
  fs.writeFileSync(p, s);
  const noindex = /<meta name="robots" content="noindex/.test(s);
  if (!noindex) sitemap.push(`  <url><loc>${file === 'index.html' ? SITE + '/' : SITE + '/' + file}</loc><lastmod>${TODAY}</lastmod><priority>${meta.priority || (file.startsWith('pack-') ? '0.6' : '0.5')}</priority></url>`);
}
sitemap.sort((a, b) => parseFloat(b.match(/<priority>([\d.]+)/)[1]) - parseFloat(a.match(/<priority>([\d.]+)/)[1]));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap.join('\n') + '\n</urlset>\n');
console.log(`✓ ${files.length} pages mises à jour, sitemap : ${sitemap.length} adresses`);
