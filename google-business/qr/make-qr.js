/*
 * Génère la carte A6 « Votre avis compte ! » (HTML + PDF).
 *
 * Usage :
 *   node google-business/qr/make-qr.js                 -> lien pris dans assets/js/config.js (googleReview)
 *   node google-business/qr/make-qr.js "https://g.page/r/XXXX/review"
 *
 * Besoin : le paquet npm « qrcode » (npm i qrcode) et Playwright pour le PDF.
 * Tant qu'aucun lien n'est fourni, la carte est marquée « QR PROVISOIRE ».
 */
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const root = path.resolve(__dirname, '..', '..');
const cfgSrc = fs.readFileSync(path.join(root, 'assets/js/config.js'), 'utf8');
const win = {};
new Function('window', cfgSrc)(win);
const C = win.TORRAIS_CONFIG;

const link = (process.argv[2] || C.googleReview || '').trim();
const provisional = !link;
const target = link || '[LIEN_AVIS]';

const logo = 'data:image/webp;base64,' +
  fs.readFileSync(path.join(root, 'assets/img/brand/logo.webp')).toString('base64');

(async () => {
  const svg = await QRCode.toString(target, {
    type: 'svg', errorCorrectionLevel: 'M', margin: 0,
    color: { dark: '#2b1d14', light: '#ffffff' }
  });

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<title>Avis Google — ${C.businessName}</title>
<style>
  @page { size: 105mm 148mm; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 105mm; height: 148mm; }
  body { font-family: Georgia, 'Times New Roman', serif; color: #2b1d14; background: #fbf6ec;
         -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .card { position: relative; width: 105mm; height: 148mm; padding: 9mm 9mm 7mm;
          display: flex; flex-direction: column; align-items: center; text-align: center; }
  .card::before { content: ""; position: absolute; inset: 4mm; border: 0.5mm solid #c9a24a; border-radius: 3mm; }
  .card::after { content: ""; position: absolute; inset: 5.4mm; border: 0.2mm solid #c9a24a; border-radius: 2.4mm; opacity: .6; }
  .logo { width: 40mm; height: auto; margin-top: 2mm; }
  h1 { font-size: 21pt; line-height: 1.1; margin-top: 4mm; font-weight: 700; }
  .lead { font-size: 10.5pt; margin-top: 2mm; color: #5a4636; }
  .qr { position: relative; width: 44mm; height: 44mm; margin-top: 5mm; padding: 3mm; background: #fff;
        border-radius: 2.5mm; box-shadow: 0 0 0 0.4mm #c9a24a; }
  .qr svg { width: 100%; height: 100%; display: block; }
  .stamp { position: absolute; inset: auto 0 50% 0; transform: translateY(50%) rotate(-12deg);
           background: #b3261e; color: #fff; font: 700 9pt/1.6 Arial, sans-serif; letter-spacing: .08em; }
  .stars { margin-top: 4mm; color: #c9a24a; font-size: 16pt; letter-spacing: 1.5mm; }
  .thanks { font-size: 10pt; margin-top: 1mm; }
  .ar { font-family: 'Noto Naskh Arabic', 'Amiri', Arial, sans-serif; direction: rtl; font-size: 11pt; margin-top: 1.5mm; color: #5a4636; }
  .foot { margin-top: auto; font: 8pt/1.4 Arial, sans-serif; color: #7a6656; }
</style></head>
<body><div class="card">
  <img class="logo" src="${logo}" alt="${C.businessName}">
  <h1>Votre avis compte&nbsp;!</h1>
  <p class="lead">Scannez pour laisser un avis Google</p>
  <div class="qr">${svg}${provisional ? '<div class="stamp">QR PROVISOIRE</div>' : ''}</div>
  <div class="stars">★★★★★</div>
  <p class="thanks">Merci d’avoir choisi ${C.businessName}</p>
  <p class="ar">رأيك كيهمّنا — شكراً بزاف</p>
  <p class="foot">Traiteur à ${C.city} · ${C.siteUrl.replace('https://', '')}</p>
</div></body></html>`;

  const out = path.join(__dirname, 'avis-google-a6.html');
  fs.writeFileSync(out, html);
  console.log('HTML :', out, provisional ? '(provisoire)' : '-> ' + link);

  try {
    const { chromium } = require('playwright');
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 397, height: 560 }, deviceScaleFactor: 2 });
    await p.goto('file://' + out);
    await p.pdf({ path: path.join(__dirname, 'avis-google-a6.pdf'), width: '105mm', height: '148mm', printBackground: true });
    await p.screenshot({ path: path.join(__dirname, 'apercu.png') });
    await b.close();
    console.log('PDF  :', path.join(__dirname, 'avis-google-a6.pdf'));
  } catch (e) { console.log('PDF non généré (Playwright absent) :', e.message); }
})();
