/* =====================================================================
   TORRAIS EVENT — FICHE ENTREPRISE (source unique)
   ---------------------------------------------------------------------
   Nom, adresse, téléphones, e-mail, horaires, réseaux sociaux.
   Tout le site lit ces valeurs : en-tête, pied de page, page Contact,
   carte, mentions légales, bouton WhatsApp, lien d'appel.
   Les données structurées Google (JSON-LD) écrites dans les pages HTML
   se mettent à jour avec :   node tools/sync-config.js
   ⚠ Gardez EXACTEMENT les mêmes nom / adresse / téléphone sur Google,
     Facebook, Instagram et les annuaires (cohérence « NAP »).
   ===================================================================== */
window.TORRAIS_CONFIG = {
  businessName: 'TORRAIS EVENT',
  owner: 'Saïd',
  siteUrl: 'https://torraisevent.ma',

  // Téléphones : format marocain, sans espaces
  phone: '0663351507',      // numéro principal (appel)
  phone2: '0633318936',     // second numéro (laisser '' s'il n'y en a pas)
  whatsapp: '0663351507',   // numéro du bouton WhatsApp et des formulaires
  email: 'torraisevent@gmail.com',

  // Adresse (affichée partout, et utilisée pour la carte Google Maps)
  street: 'Boulevard Mohamed Balafrej, Hay Lhouda N°3',
  district: 'Sidi Moumen',
  city: 'Casablanca',
  postalCode: '',           // TODO : code postal (ex. « 20400 »), laisser '' si inconnu
  region: 'Casablanca-Settat',
  country: 'MA',

  // Position exacte sur la carte (données Google). TODO : copier depuis Google Maps
  // (clic droit sur l'emplacement → les deux nombres), ex. { lat: 33.58, lng: -7.51 }
  geo: null,

  hours: 'Tous les jours, de 9h à 21h',
  opens: '09:00',
  closes: '21:00',
  areaServed: ['Casablanca', 'Mohammedia', 'Bouskoura', 'Dar Bouazza', 'Nouaceur', 'Berrechid'],

  instagram: 'https://www.instagram.com/torrais.event/',
  facebook: 'https://www.facebook.com/p/torraisevent-100076320053598/',
  googleProfile: '',        // TODO : lien de la fiche Google Business (quand elle est publiée)
  googleReview: '',         // TODO : lien « laisser un avis » Google (remplace [LIEN_AVIS])

  // Mesure d'audience Google Analytics 4. TODO : coller l'ID « G-XXXXXXX » ; vide = désactivé
  ga4Id: '',

  // Google Search Console : code de la balise « google-site-verification »
  // (seulement la valeur content="…"), puis lancer : node tools/sync-config.js
  searchConsole: 'C4_ovMyWOP9jFl-eFquF9vtIhg5O63-EKbumGNAnS4A',

  tagline: 'Réservez la formule mariage à votre service, selon votre choix.'
};
