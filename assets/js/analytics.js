/* Google Analytics 4 : s'active seulement quand un ID « G-… » est renseigné dans assets/js/config.js (ga4Id).
   Anonymisation de l'adresse IP, pas de signaux publicitaires (cf. politique de confidentialité). */
(function () {
  var C = window.TORRAIS_CONFIG || {};
  var id = C.ga4Id;
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);
})();
