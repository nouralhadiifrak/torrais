/* Google Analytics 4 : s'active seulement quand un ID « G-… » est renseigné dans assets/js/config.js (ga4Id).
   Anonymisation de l'adresse IP, pas de signaux publicitaires (cf. politique de confidentialité).

   Événements suivis (aucune donnée saisie dans les formulaires n'est envoyée à Google) :
   - devis_whatsapp  : envoi d'un formulaire de devis / du simulateur / d'une commande de menu, ou clic sur un bouton WhatsApp
   - appel_telephone : clic sur un numéro de téléphone */
(function () {
  var C = window.TORRAIS_CONFIG || {};
  var id = C.ga4Id;
  var on = !!id && /^G-[A-Z0-9]+$/.test(id);

  // utilisable partout : window.TorraisTrack('devis_whatsapp', { method: 'formulaire' })
  window.TorraisTrack = function (name, params) {
    if (on && window.gtag) window.gtag('event', name, params || {});
  };
  if (!on) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);

  // où se trouve le lien cliqué (pour savoir quel bouton marche le mieux)
  function where(a) {
    if (a.closest('.mbar')) return 'barre du bas';
    if (a.closest('.float, .floating, [class*="fab"]')) return 'bouton flottant';
    if (a.closest('header, .header, .topbar, .nav')) return 'en-tête';
    if (a.closest('footer, .footer')) return 'pied de page';
    var sec = a.closest('section[id], [id]');
    return sec ? sec.id : 'page';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.hasAttribute('data-no-track')) return;
    var href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href)) window.TorraisTrack('appel_telephone', { method: 'clic', link_location: where(a) });
    else if (/(^|\/\/)(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/i.test(a.href)) window.TorraisTrack('devis_whatsapp', { method: 'bouton', link_location: where(a) });
  }, true);
})();
