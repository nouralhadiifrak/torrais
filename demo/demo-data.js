/*
 * TORRAIS EVENT — données de démonstration partagées entre le site et le tableau de bord.
 * Tout est stocké dans le navigateur (localStorage). Dans la version finale,
 * ces données viendront d'une vraie base de données.
 */
(function () {
  'use strict';

  var KEY = 'torrais_dashboard_demo_v2'; // séparé du site public

  /* ---------- utilitaires ---------- */
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(base, n) { var d = startOfDay(base); d.setDate(d.getDate() + n); return d; }
  function parseISO(s) { var p = String(s).slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formatDH(n) {
    return Math.round(+n || 0).toLocaleString('fr-FR').replace(/[ \s]/g, ' ') + ' DH';
  }
  function formatDate(s, opts) {
    if (!s) return '—';
    return parseISO(s).toLocaleDateString('fr-FR', opts || { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function formatPhone(s) {
    var d = digits(s);
    if (d.length === 10) return d.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
    return s || '';
  }
  function waNumber(s) {
    var d = digits(s);
    if (d.length === 10 && d.charAt(0) === '0') return '212' + d.slice(1);
    return d;
  }
  function waLink(phone, text) {
    return 'https://wa.me/' + waNumber(phone) + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  /* ---------- icônes (SVG en ligne) ---------- */
  var ICONS = {
    traiteur: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18"/><path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 11V9"/><path d="M10.5 9h3"/><path d="M4 21h16"/></svg>',
    buffet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8"/><path d="M5 3v4a2 2 0 0 0 4 0V3"/><path d="M7 11v10"/><path d="M17 21v-9c-2 0-3-1.5-3-4.5S15 3 17 3v18"/></svg>',
    tyafer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="1"/><rect x="2.5" y="7" width="19" height="3" rx="1"/><path d="M12 7v13"/><path d="M12 7C10.5 4 7.5 3.5 7.5 5.5S10.5 7 12 7c1.5 0 4.5.5 4.5-1.5S13.5 4 12 7"/></svg>',
    deco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M5.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/><path d="M18.5 15l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h3.5l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5L15 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24s8.24 3.7 8.24 8.24-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>'
  };

  var EVENT_TYPES = ['Mariage', 'Fiançailles', 'Henné', 'Aqiqa / Baptême', 'Anniversaire', "Événement d'entreprise", 'Funérailles', 'Autre'];
  var SERVICE_NAMES = ['Traiteur', 'Buffet', 'Tyafer', 'Décoration'];
  var STATUSES = [
    { id: 'nouveau', label: 'Nouveau' },
    { id: 'contacte', label: 'Contacté' },
    { id: 'devis', label: 'Devis envoyé' },
    { id: 'confirme', label: 'Confirmé' },
    { id: 'refuse', label: 'Refusé' }
  ];
  var PENDING = ['nouveau', 'contacte', 'devis'];
  // D'où vient la demande / la réservation
  var ROLES = ['Chef cuisinier', 'Cuisinier', 'Aide-cuisinier', 'Serveur', "Maître d'hôtel", 'Musicien', 'Négafa', 'Photographe', 'Décorateur', 'Chauffeur', 'Plongeur', 'Autre'];
  var INV_CATEGORIES = ['Mobilier', 'Linge', 'Vaisselle', 'Service', 'Tyafer', 'Décoration', 'Autre'];
  var EXPENSE_CATEGORIES = ['Nourriture', 'Transport', 'Matériel / location', 'Décoration', 'Frais généraux', 'Autre'];
  // Quantité habituelle d'un article selon l'événement (pour la proposition automatique)
  var INV_RULES = [
    { id: '', label: 'Aucune (à saisir à la main)' },
    { id: 'guest1', label: '1 par invité' },
    { id: 'guest2', label: '2 par invité' },
    { id: 'table1', label: '1 par table de 10' }
  ];
  var SOURCES = ['Site web', 'WhatsApp', 'Téléphone', 'Boutique', 'Instagram', 'Bouche-à-oreille', 'Autre'];

  /* ---------- carte des plats (choix pour le menu d'un événement) ---------- */
  var DISH_CATEGORIES = ['Accueil', 'Entrées', 'Plats', 'Desserts', 'Boissons', 'Autres'];
  var DEFAULT_DISHES = {
    'Accueil': ["Cocktail d'accueil", 'Dattes et lait', 'Jus frais', 'Briouates', 'Mini pastillas', 'Verrines salées', 'Mini brochettes'],
    'Entrées': ['Pastilla au poulet', 'Pastilla aux fruits de mer', 'Salades marocaines', 'Harira'],
    'Plats': ['Méchoui', 'Poulet aux olives et citron confit', 'Tajine de viande aux pruneaux', 'Tajine de veau aux pruneaux', 'Poisson à la chermoula', 'Couscous royal', 'Tanjia', 'Buffet salé'],
    'Desserts': ['Corbeille de fruits', 'Buffet de desserts', 'Gâteau des mariés', 'Gâteau', 'Petits fours sucrés', 'Pâtisseries marocaines'],
    'Boissons': ['Thé à la menthe et pâtisseries marocaines', 'Thé à la menthe', 'Café', 'Jus et boissons'],
    'Autres': []
  };
  function defaultDishes() {
    var out = [];
    DISH_CATEGORIES.forEach(function (c) { DEFAULT_DISHES[c].forEach(function (n) { out.push({ name: n, category: c }); }); });
    return out;
  }

  /* ---------- pages et sections du site (modifiables dans l'espace gérant) ---------- */
  var GALLERY_CATEGORIES = ['Mariages', 'Cuisine', 'Tyafer', 'Décoration'];
  var GALLERY_GUESS = {
    "Table d'honneur": 'Mariages', 'Buffet marocain': 'Cuisine', 'Tyafer de la henné': 'Tyafer', 'Kousha de la mariée': 'Décoration',
    'Pastilla royale': 'Cuisine', 'Plateaux de fruits': 'Cuisine', 'Décoration florale': 'Décoration', 'Pâtisseries marocaines': 'Cuisine'
  };
  /* ---------- packs mariage ---------- */
  var PACK_INCLUDES = ['Décoration', 'Caméra', 'DJ', 'Dessert', 'Jus', 'Gâteaux', 'Thé à la menthe', 'Dattes et lait'];
  function defaultPackages() {
    return [
      { id: 'essentiel', name: 'Essentiel', place: 'Chez vous', tables: 2, tenues: 2, featured: false, image: '', price: '',
        menus: [{ label: 'Poulet + viande aux pruneaux', price: 12900 }, { label: 'Pastilla au poisson + viande aux pruneaux', price: 12900 }],
        features: PACK_INCLUDES.slice() },
      { id: 'villa', name: 'Villa', place: 'Location de villa incluse', tables: 6, tenues: 3, featured: true, image: '', price: '',
        menus: [{ label: 'Pastilla poulet + viande aux pruneaux', price: 29500 }, { label: 'Pastilla poisson + viande aux pruneaux', price: 32500 }],
        features: PACK_INCLUDES.slice() },
      { id: 'salle', name: 'Salle de fête', place: 'Location de salle incluse', tables: 10, tenues: 5, featured: false, image: '', price: '',
        menus: [{ label: 'Poulet + viande aux pruneaux', price: 39900 }, { label: 'Pastilla poisson + viande aux pruneaux', price: 57000 }],
        features: PACK_INCLUDES.map(function (x) { return x === 'DJ' ? 'Orchestre' : x; }) }
    ];
  }
  // Packs des autres services (le mariage garde data.packages) : contenu à venir, remplacé quand le gérant l'envoie
  var PACK_GROUPS = [
    { id: 'mariage', label: 'Mariage' },
    { id: 'fiancailles', label: 'Fiançailles' },
    { id: 'bapteme', label: 'Baptême' },
    { id: 'entreprise', label: 'Entreprise' },
    { id: 'prive', label: 'Événements privés' }
  ];
  function placeholderPacks() {
    return ['Essentiel', 'Prestige', 'Royal'].map(function (n, i) {
      return { id: n.toLowerCase(), name: n, place: '', tables: 0, tenues: 0, featured: i === 1, image: '', price: '', menus: [], features: [], soon: true };
    });
  }
  function defaultServicePacks() {
    return { fiancailles: placeholderPacks(), bapteme: placeholderPacks(), entreprise: placeholderPacks(), prive: placeholderPacks() };
  }
  function defaultOccasions() {
    return [
      { id: 'mariage', title: 'Mariage / Fiançailles', eventType: 'Mariage', galleryCat: 'Mariages', image: '../assets/img/services/mariage.webp',
        short: 'Le grand jour, du dîner à la kousha, pensé dans les moindres détails.',
        text: "Votre mariage ou vos fiançailles méritent une table à la hauteur de l'émotion. Neggafa, décoration, caméra, musique, dîner et douceurs : choisissez votre pack, nous nous occupons de tout pour que vous profitiez de votre fête.",
        includes: ['Neggafa et tenues', 'Décoration de la salle et de la kousha', 'Caméra et musique (DJ ou orchestre)', 'Dîner : pastilla, viande aux pruneaux, poulet…', 'Dessert, jus, gâteaux, thé à la menthe, dattes et lait'] },
      { id: 'bapteme', title: 'Baptême', eventType: 'Aqiqa / Baptême', galleryCat: 'Cuisine', image: '../assets/img/services/bapteme.webp',
        short: 'Célébrez l’arrivée de bébé avec un repas généreux pour vos proches.',
        text: 'Pour le baptême (aqiqa), nous préparons le repas traditionnel, le thé et les douceurs, chez vous ou en salle, pour que vous profitiez pleinement de ce moment en famille.',
        includes: ['Méchoui, viande aux pruneaux ou poulet rôti', 'Thé, dattes et pâtisseries', 'Service sur place', 'Livraison à domicile possible'] },
      { id: 'entreprise', title: 'Entreprise', eventType: "Événement d'entreprise", galleryCat: 'Cuisine', image: '../assets/img/services/entreprise.webp',
        short: 'Cocktails, séminaires et fins d’année pour vos équipes et vos clients.',
        text: 'Inauguration, séminaire, fin d’année ou réception de clients : nous proposons des cocktails dînatoires et des buffets élégants, ponctuels et adaptés à votre image.',
        includes: ['Cocktail dînatoire ou buffet', 'Pauses café', 'Service en tenue', 'Devis rapide et facture'] },
      { id: 'prive', title: 'Événements privés', eventType: 'Autre', galleryCat: 'Cuisine', image: '../assets/img/services/prive.webp',
        short: 'Anniversaires, henné, réceptions de famille : une fête à votre image.',
        text: 'Anniversaire, soirée du henné, retour de pèlerinage ou réception de famille : nous préparons un menu et un service sur mesure, chez vous ou dans la salle de votre choix.',
        includes: ['Menu sur mesure', 'Buffet ou service à table', 'Tyafer et décoration selon vos envies', 'Gâteau et douceurs marocaines'] }
    ];
  }
  function defaultGallery() {
    return [
        { id: uid(), src: '../assets/img/gallery/g01.webp', caption: 'Salle de réception', category: 'Mariages', tone: 1 },
        { id: uid(), src: '../assets/img/gallery/g02.webp', caption: 'Salon traditionnel', category: 'Décoration', tone: 2 },
        { id: uid(), src: '../assets/img/gallery/g03.webp', caption: 'Coffret de fiançailles', category: 'Mariages', tone: 3 },
        { id: uid(), src: '../assets/img/gallery/g04.webp', caption: 'Dattes et douceurs', category: 'Cuisine', tone: 4 },
        { id: uid(), src: '../assets/img/gallery/g05.webp', caption: 'Salon des mariés', category: 'Décoration', tone: 5 },
        { id: uid(), src: '../assets/img/gallery/g06.webp', caption: 'Pastilla aux fruits de mer', category: 'Cuisine', tone: 6 },
        { id: uid(), src: '../assets/img/gallery/g07.webp', caption: 'Arche personnalisée', category: 'Décoration', tone: 7 },
        { id: uid(), src: '../assets/img/gallery/g08.webp', caption: 'Table de baby shower', category: 'Décoration', tone: 8 },
        { id: uid(), src: '../assets/img/gallery/g09.webp', caption: 'Buffet sucré', category: 'Cuisine', tone: 1 },
        { id: uid(), src: '../assets/img/gallery/g10.webp', caption: 'Accueil traditionnel', category: 'Mariages', tone: 2 },
        { id: uid(), src: '../assets/img/gallery/g11.webp', caption: 'Service du thé', category: 'Cuisine', tone: 3 }
    ];
  }
  // Le menu de TORRAIS EVENT (liste du gérant), classé en 5 familles. photos : la 1re est la principale.
  var MENU_IMG = '../assets/img/menu/';
  // Photos de chaque service (pages Baptême, Entreprise, Événements privés) — Mariage : à venir
  function defaultServicePhotos() {
    return {"prive": ["../assets/img/services/prive/01.webp", "../assets/img/services/prive/02.webp", "../assets/img/services/prive/03.webp", "../assets/img/services/prive/04.webp", "../assets/img/services/prive/05.webp", "../assets/img/services/prive/06.webp", "../assets/img/services/prive/07.webp", "../assets/img/services/prive/08.webp", "../assets/img/services/prive/09.webp", "../assets/img/services/prive/10.webp", "../assets/img/services/prive/11.webp", "../assets/img/services/prive/12.webp", "../assets/img/services/prive/13.webp", "../assets/img/services/prive/14.webp", "../assets/img/services/prive/15.webp", "../assets/img/services/prive/16.webp"], "entreprise": ["../assets/img/services/entreprise/01.webp", "../assets/img/services/entreprise/02.webp", "../assets/img/services/entreprise/03.webp", "../assets/img/services/entreprise/04.webp", "../assets/img/services/entreprise/05.webp", "../assets/img/services/entreprise/06.webp", "../assets/img/services/entreprise/07.webp", "../assets/img/services/entreprise/08.webp", "../assets/img/services/entreprise/09.webp", "../assets/img/services/entreprise/10.webp", "../assets/img/services/entreprise/11.webp"], "bapteme": ["../assets/img/services/bapteme/01.webp", "../assets/img/services/bapteme/02.webp", "../assets/img/services/bapteme/03.webp", "../assets/img/services/bapteme/04.webp", "../assets/img/services/bapteme/05.webp", "../assets/img/services/bapteme/06.webp", "../assets/img/services/bapteme/07.webp", "../assets/img/services/bapteme/08.webp", "../assets/img/services/bapteme/09.webp", "../assets/img/services/bapteme/10.webp", "../assets/img/services/bapteme/11.webp", "../assets/img/services/bapteme/12.webp", "../assets/img/services/bapteme/13.webp", "../assets/img/services/bapteme/14.webp", "../assets/img/services/bapteme/15.webp", "../assets/img/services/bapteme/16.webp", "../assets/img/services/bapteme/18.webp"], "mariage": ["../assets/img/services/mariage/01.webp", "../assets/img/services/mariage/02.webp", "../assets/img/services/mariage/03.webp", "../assets/img/services/mariage/04.webp", "../assets/img/services/mariage/05.webp", "../assets/img/services/mariage/06.webp", "../assets/img/services/mariage/07.webp", "../assets/img/services/mariage/08.webp", "../assets/img/services/mariage/09.webp", "../assets/img/services/mariage/10.webp", "../assets/img/services/mariage/11.webp", "../assets/img/services/mariage/12.webp", "../assets/img/services/mariage/13.webp", "../assets/img/services/mariage/14.webp", "../assets/img/services/mariage/15.webp", "../assets/img/services/mariage/16.webp", "../assets/img/services/mariage/17.webp", "../assets/img/services/mariage/18.webp", "../assets/img/services/mariage/19.webp", "../assets/img/services/mariage/20.webp", "../assets/img/services/mariage/21.webp", "../assets/img/services/mariage/22.webp", "../assets/img/services/mariage/23.webp", "../assets/img/services/mariage/24.webp", "../assets/img/services/mariage/25.webp", "../assets/img/services/mariage/26.webp", "../assets/img/services/mariage/27.webp", "../assets/img/services/mariage/28.webp", "../assets/img/services/mariage/29.webp", "../assets/img/services/mariage/30.webp", "../assets/img/services/mariage/31.webp"]};
  }
  // Photos du mariage ajoutées au mur (sans celles déjà présentes)
  function moreGalleryMariage() {
    return [
      { id: uid(), src: '../assets/img/services/mariage/01.webp', caption: 'Mariage', category: 'Mariages', tone: 1 },
      { id: uid(), src: '../assets/img/services/mariage/02.webp', caption: 'Mariage', category: 'Mariages', tone: 2 },
      { id: uid(), src: '../assets/img/services/mariage/03.webp', caption: 'Mariage', category: 'Mariages', tone: 3 },
      { id: uid(), src: '../assets/img/services/mariage/04.webp', caption: 'Mariage', category: 'Mariages', tone: 4 },
      { id: uid(), src: '../assets/img/services/mariage/05.webp', caption: 'Mariage', category: 'Mariages', tone: 5 },
      { id: uid(), src: '../assets/img/services/mariage/06.webp', caption: 'Mariage', category: 'Mariages', tone: 6 },
      { id: uid(), src: '../assets/img/services/mariage/07.webp', caption: 'Mariage', category: 'Mariages', tone: 7 },
      { id: uid(), src: '../assets/img/services/mariage/08.webp', caption: 'Mariage', category: 'Mariages', tone: 8 },
      { id: uid(), src: '../assets/img/services/mariage/10.webp', caption: 'Mariage', category: 'Mariages', tone: 1 },
      { id: uid(), src: '../assets/img/services/mariage/11.webp', caption: 'Mariage', category: 'Mariages', tone: 2 },
      { id: uid(), src: '../assets/img/services/mariage/12.webp', caption: 'Mariage', category: 'Mariages', tone: 3 },
      { id: uid(), src: '../assets/img/services/mariage/13.webp', caption: 'Mariage', category: 'Mariages', tone: 4 },
      { id: uid(), src: '../assets/img/services/mariage/14.webp', caption: 'Mariage', category: 'Mariages', tone: 5 },
      { id: uid(), src: '../assets/img/services/mariage/15.webp', caption: 'Mariage', category: 'Mariages', tone: 6 },
      { id: uid(), src: '../assets/img/services/mariage/16.webp', caption: 'Mariage', category: 'Mariages', tone: 7 },
      { id: uid(), src: '../assets/img/services/mariage/17.webp', caption: 'Mariage', category: 'Mariages', tone: 8 },
      { id: uid(), src: '../assets/img/services/mariage/19.webp', caption: 'Mariage', category: 'Mariages', tone: 1 },
      { id: uid(), src: '../assets/img/services/mariage/21.webp', caption: 'Mariage', category: 'Mariages', tone: 2 },
      { id: uid(), src: '../assets/img/services/mariage/22.webp', caption: 'Mariage', category: 'Mariages', tone: 3 },
      { id: uid(), src: '../assets/img/services/mariage/24.webp', caption: 'Mariage', category: 'Mariages', tone: 4 },
      { id: uid(), src: '../assets/img/services/mariage/25.webp', caption: 'Mariage', category: 'Mariages', tone: 5 },
      { id: uid(), src: '../assets/img/services/mariage/26.webp', caption: 'Mariage', category: 'Mariages', tone: 6 },
      { id: uid(), src: '../assets/img/services/mariage/28.webp', caption: 'Mariage', category: 'Mariages', tone: 7 },
      { id: uid(), src: '../assets/img/services/mariage/29.webp', caption: 'Mariage', category: 'Mariages', tone: 8 },
      { id: uid(), src: '../assets/img/services/mariage/30.webp', caption: 'Mariage', category: 'Mariages', tone: 1 },
      { id: uid(), src: '../assets/img/services/mariage/31.webp', caption: 'Mariage', category: 'Mariages', tone: 2 }
    ];
  }
  // Photos des services ajoutées au mur de la galerie (chacune une seule fois, sans doublon avec les 11 premières)
  function moreGallery() {
    return [
      { id: uid(), src: '../assets/img/services/prive/01.webp', caption: 'Événements privés', category: 'Événements privés', tone: 1 },
      { id: uid(), src: '../assets/img/services/prive/02.webp', caption: 'Événements privés', category: 'Événements privés', tone: 2 },
      { id: uid(), src: '../assets/img/services/prive/03.webp', caption: 'Événements privés', category: 'Événements privés', tone: 3 },
      { id: uid(), src: '../assets/img/services/prive/04.webp', caption: 'Événements privés', category: 'Événements privés', tone: 4 },
      { id: uid(), src: '../assets/img/services/prive/05.webp', caption: 'Événements privés', category: 'Événements privés', tone: 5 },
      { id: uid(), src: '../assets/img/services/prive/06.webp', caption: 'Événements privés', category: 'Événements privés', tone: 6 },
      { id: uid(), src: '../assets/img/services/prive/08.webp', caption: 'Événements privés', category: 'Événements privés', tone: 7 },
      { id: uid(), src: '../assets/img/services/prive/09.webp', caption: 'Événements privés', category: 'Événements privés', tone: 8 },
      { id: uid(), src: '../assets/img/services/prive/10.webp', caption: 'Événements privés', category: 'Événements privés', tone: 1 },
      { id: uid(), src: '../assets/img/services/prive/11.webp', caption: 'Événements privés', category: 'Événements privés', tone: 2 },
      { id: uid(), src: '../assets/img/services/prive/12.webp', caption: 'Événements privés', category: 'Événements privés', tone: 3 },
      { id: uid(), src: '../assets/img/services/prive/13.webp', caption: 'Événements privés', category: 'Événements privés', tone: 4 },
      { id: uid(), src: '../assets/img/services/prive/14.webp', caption: 'Événements privés', category: 'Événements privés', tone: 5 },
      { id: uid(), src: '../assets/img/services/prive/15.webp', caption: 'Événements privés', category: 'Événements privés', tone: 6 },
      { id: uid(), src: '../assets/img/services/prive/16.webp', caption: 'Événements privés', category: 'Événements privés', tone: 7 },
      { id: uid(), src: '../assets/img/services/entreprise/01.webp', caption: 'Entreprise', category: 'Entreprise', tone: 8 },
      { id: uid(), src: '../assets/img/services/entreprise/02.webp', caption: 'Entreprise', category: 'Entreprise', tone: 1 },
      { id: uid(), src: '../assets/img/services/entreprise/03.webp', caption: 'Entreprise', category: 'Entreprise', tone: 2 },
      { id: uid(), src: '../assets/img/services/entreprise/04.webp', caption: 'Entreprise', category: 'Entreprise', tone: 3 },
      { id: uid(), src: '../assets/img/services/entreprise/05.webp', caption: 'Entreprise', category: 'Entreprise', tone: 4 },
      { id: uid(), src: '../assets/img/services/entreprise/06.webp', caption: 'Entreprise', category: 'Entreprise', tone: 5 },
      { id: uid(), src: '../assets/img/services/entreprise/07.webp', caption: 'Entreprise', category: 'Entreprise', tone: 6 },
      { id: uid(), src: '../assets/img/services/entreprise/08.webp', caption: 'Entreprise', category: 'Entreprise', tone: 7 },
      { id: uid(), src: '../assets/img/services/entreprise/09.webp', caption: 'Entreprise', category: 'Entreprise', tone: 8 },
      { id: uid(), src: '../assets/img/services/entreprise/10.webp', caption: 'Entreprise', category: 'Entreprise', tone: 1 },
      { id: uid(), src: '../assets/img/services/bapteme/01.webp', caption: 'Baptême', category: 'Baptême', tone: 2 },
      { id: uid(), src: '../assets/img/services/bapteme/02.webp', caption: 'Baptême', category: 'Baptême', tone: 3 },
      { id: uid(), src: '../assets/img/services/bapteme/03.webp', caption: 'Baptême', category: 'Baptême', tone: 4 },
      { id: uid(), src: '../assets/img/services/bapteme/04.webp', caption: 'Baptême', category: 'Baptême', tone: 5 },
      { id: uid(), src: '../assets/img/services/bapteme/05.webp', caption: 'Baptême', category: 'Baptême', tone: 6 },
      { id: uid(), src: '../assets/img/services/bapteme/06.webp', caption: 'Baptême', category: 'Baptême', tone: 7 },
      { id: uid(), src: '../assets/img/services/bapteme/07.webp', caption: 'Baptême', category: 'Baptême', tone: 8 },
      { id: uid(), src: '../assets/img/services/bapteme/09.webp', caption: 'Baptême', category: 'Baptême', tone: 1 },
      { id: uid(), src: '../assets/img/services/bapteme/10.webp', caption: 'Baptême', category: 'Baptême', tone: 2 },
      { id: uid(), src: '../assets/img/services/bapteme/11.webp', caption: 'Baptême', category: 'Baptême', tone: 3 },
      { id: uid(), src: '../assets/img/services/bapteme/12.webp', caption: 'Baptême', category: 'Baptême', tone: 4 },
      { id: uid(), src: '../assets/img/services/bapteme/13.webp', caption: 'Baptême', category: 'Baptême', tone: 5 },
      { id: uid(), src: '../assets/img/services/bapteme/14.webp', caption: 'Baptême', category: 'Baptême', tone: 6 },
      { id: uid(), src: '../assets/img/services/bapteme/16.webp', caption: 'Baptême', category: 'Baptême', tone: 7 },
      { id: uid(), src: '../assets/img/services/bapteme/18.webp', caption: 'Baptême', category: 'Baptême', tone: 8 }
    ];
  }
  function defaultMenuCats() {
    var cats = [
      { id: 'plats', title: 'Plats principaux', image: MENU_IMG + 'pastilla-poulet.webp',
        short: 'Pastillas, viandes, poulet rôti, méchoui et poisson : le cœur de votre dîner.',
        dishes: [
          { name: 'Pastilla poulet', photos: [MENU_IMG + 'pastilla-poulet.webp'] },
          { name: 'Pastilla poisson', photos: [MENU_IMG + 'pastilla-poisson.webp'] },
          { name: 'Viande aux pruneaux', photos: [MENU_IMG + 'viande-pruneaux.webp'] },
          { name: 'Demi-méchoui', photos: [MENU_IMG + 'demi-mechoui.webp'] },
          { name: 'Poulet rôti avec daghmira', photos: [MENU_IMG + 'poulet-roti.webp'] },
          { name: 'Poisson', photos: [MENU_IMG + 'poisson-2.webp', MENU_IMG + 'poisson.webp'] }
        ] },
      { id: 'desserts', title: 'Desserts', image: MENU_IMG + 'fruits.webp',
        short: 'Fruits, glace et gâteau des mariés pour finir en douceur.',
        dishes: [
          { name: 'Dessert (fruits)', photos: [MENU_IMG + 'fruits.webp'] },
          { name: 'Glace', photos: [MENU_IMG + 'glace.webp'] },
          { name: 'Gâteau des mariés', photos: [] }
        ] },
      { id: 'sucres-sales', title: 'Mets sucrés-salés', image: MENU_IMG + 'mets-sucres-sales.webp',
        short: 'Bouchées salées et gâteaux, à l’accueil ou avec le thé.',
        dishes: [
          { name: 'Mets sucrés-salés', photos: [MENU_IMG + 'mets-sucres-sales.webp'] },
          { name: 'Gâteaux', photos: [MENU_IMG + 'gateaux.webp', MENU_IMG + 'gateaux-2.webp'] }
        ] },
      { id: 'salades', title: 'Salades', image: '',
        short: 'Salades fraîches pour ouvrir le repas.',
        dishes: [
          { name: 'Salades', photos: [] }
        ] },
      { id: 'jus', title: 'Jus', image: MENU_IMG + 'jus.webp',
        short: 'Jus frais, et l’accueil traditionnel avec les dattes et le lait.',
        dishes: [
          { name: 'Jus', photos: [MENU_IMG + 'jus.webp'] },
          { name: 'Dattes et lait', photos: [MENU_IMG + 'dattes-lait.webp'] }
        ] }
    ];
    cats.forEach(function (c) { c.items = c.dishes.map(function (d) { return d.name; }); });
    return cats;
  }
  // Les étapes du mariage (page Mariage / Fiançailles)
  function defaultWeddingSteps() {
    return [
      { title: 'Le lieu', text: 'Votre fête où vous le souhaitez : nous nous occupons de la salle ou nous venons chez vous.', choose: true, options: ['Salle de fête', 'Villa', 'À domicile'] },
      { title: 'L’ambiance traditionnelle', text: 'Une entrée inoubliable, portée par les rythmes de la tradition marocaine.', choose: true, options: ['Issawa', 'Dakka marrakchia'] },
      { title: 'La musique', text: 'Pour faire danser vos invités toute la soirée.', choose: true, options: ['DJ', 'Orchestre'] },
      { title: 'L’entrée', text: 'L’accueil des invités, comme le veut la tradition.', choose: false, options: ['Dattes et lait'], image: '../assets/img/services/entree-dattes.webp' },
      { title: 'Le thé', text: 'Atay servi dans les règles de l’art, accompagné des douceurs de votre choix.', choose: true, options: ['Mets sucrés-salés', 'Gâteaux'] },
      { title: 'La neggafa', text: 'Pour sublimer la mariée tout au long de la soirée.', choose: false, options: ['De 2 à 5 tenues'] },
      { title: 'Photographe et vidéaste', text: 'Chaque instant capturé, en photo et en vidéo, pour revivre votre mariage.', choose: false, options: ['Photographe', 'Vidéaste'] },
      { title: 'Votre menu', text: 'Composez votre dîner parmi nos plats\u00a0: pastillas, viandes, poulet, méchoui, desserts…', choose: false, options: [], link: { href: 'menus.html', label: 'Voir nos menus' }, images: ['../assets/img/menu/pastilla-poisson.webp', '../assets/img/menu/viande-pruneaux.webp'] }
    ];
  }
  // Carrousel « Nos menus » de l'accueil : les plats principaux, avec leur photo
  function defaultMenuDishes() {
    return defaultMenuCats()[0].dishes.map(function (d) { return { id: uid(), name: d.name, text: '', image: d.photos[0] || '' }; });
  }
  function defaultSite() {
    return {
      stats: [
        { value: '11,5 k', label: 'abonnés sur Instagram' },
        { value: '4', label: 'métiers : traiteur, buffet, tyafer, décoration' },
        { value: '7j/7', label: 'à votre écoute' },
        { value: '100 %', label: 'formules sur mesure' }
      ],
      zones: ['Casablanca', 'Mohammedia', 'Bouskoura', 'Dar Bouazza', 'Nouaceur', 'Berrechid'],
      dishes: defaultMenuDishes(),
      faq: [
        { q: 'Que propose TORRAIS EVENT ?', a: 'Un service complet, du lieu au dîner : mariages et fiançailles avec nos packs Essentiel, Villa et Salle de fête, baptêmes, événements d’entreprise et fêtes privées, en salle, en villa ou à domicile.', html: '<p>Nous préparons votre fête de A à Z, en salle, en villa ou chez vous :</p><ul><li><strong>Mariage &amp; fiançailles</strong> — trois packs tout compris (Essentiel, Villa, Salle de fête) : neggafa, décoration, caméra, DJ ou orchestre, dîner et douceurs.</li><li><strong>Baptême, entreprise et fêtes privées</strong> — repas traditionnel, buffets et cocktails adaptés à votre nombre d’invités.</li><li><strong>Notre cuisine</strong> — pastillas, viande aux pruneaux, poulet rôti avec daghmira, demi-méchoui, poisson, mets sucrés-salés, desserts et jus.</li><li><strong>Pour une entrée inoubliable</strong> — dattes et lait, Issawa ou dakka marrakchia, photographe et vidéaste, tyafer et kousha.</li></ul><p>Vous préférez composer vous-même ? Essayez notre <a href="composer.html">simulateur</a>.</p>' },
        { q: 'Combien de temps à l’avance faut-il réserver ?', a: 'Pour un mariage, idéalement 3 à 4 mois avant, surtout en été. Pour une petite réception, quelques semaines suffisent souvent : contactez-nous pour vérifier la date.' },
        { q: 'Est-ce que vous vous déplacez à domicile ?', a: 'Oui. Nous servons en salle comme à domicile, à Casablanca et dans les environs.' },
        { q: 'Peut-on adapter une formule ?', a: 'Bien sûr. Chaque formule est une base : nous ajustons le menu, la décoration et le service selon vos envies et votre budget.' },
        { q: 'Comment réserver une date ?', a: 'Envoyez-nous une demande de devis ou écrivez-nous sur WhatsApp. Après validation du devis, un acompte confirme la réservation.' },
        { q: 'Proposez-vous aussi les tyafer et la décoration seuls ?', a: 'Oui, vous pouvez réserver uniquement les tyafer, la décoration ou un buffet, sans le dîner complet.' }
      ],
      reviews: []
    };
  }

  /* ---------- prix du simulateur « Composez votre mariage » (prix de démonstration) ---------- */
  // unit : 'pers' (par invité), 'table' (par table de 10), 'forfait' (une fois), 'unite' (au nombre choisi)
  function defaultPricing() {
    return {
      packages: {
        essentiel: { min: 180, max: 250, includes: [] },
        villa: { min: 280, max: 380, includes: ['mechoui', 'desserts', 'deco_tables'] },
        salle: { min: 420, max: 600, includes: ['cocktail', 'mechoui', 'desserts', 'gateau', 'deco_tables', 'deco_salle', 'kousha', 'maitre'] },
        surmesure: { min: 120, max: 180, includes: [] }
      },
      options: [
        { id: 'cocktail', group: 'Menu', name: "Cocktail d'accueil", text: 'Jus frais, briouates, mini pastillas', unit: 'pers', min: 40, max: 60 },
        { id: 'mechoui', group: 'Menu', name: 'Méchoui', text: 'Agneau rôti lentement', unit: 'pers', min: 60, max: 90 },
        { id: 'pastilla_mer', group: 'Menu', name: 'Pastilla aux fruits de mer', text: 'En entrée, à la place de la pastilla au poulet', unit: 'pers', min: 35, max: 50 },
        { id: 'desserts', group: 'Menu', name: 'Buffet de desserts', text: 'Pâtisseries marocaines et gâteaux', unit: 'pers', min: 30, max: 45 },
        { id: 'gateau', group: 'Menu', name: 'Gâteau des mariés', text: 'Pièce montée personnalisée', unit: 'forfait', min: 1500, max: 3000 },
        { id: 'deco_tables', group: 'Décoration', name: 'Décoration des tables', text: 'Centres de table, fleurs, nappage', unit: 'table', min: 150, max: 250 },
        { id: 'kousha', group: 'Décoration', name: 'Kousha de la mariée', text: 'Trône et décor de la scène', unit: 'forfait', min: 3000, max: 6000 },
        { id: 'deco_salle', group: 'Décoration', name: 'Décoration complète de la salle', text: 'Entrée, lumières, fleurs, scène', unit: 'forfait', min: 8000, max: 15000 },
        { id: 'tyafer', group: 'Décoration', name: 'Tyafer décorés', text: 'Pour la henné, les fiançailles ou la dote', unit: 'unite', min: 250, max: 400 },
        { id: 'maitre', group: 'Service', name: "Maître d'hôtel dédié", text: 'Coordonne le service toute la soirée', unit: 'forfait', min: 800, max: 1200 }
      ]
    };
  }

  /* ---------- contenu par défaut du site ---------- */
  function defaultContent() {
    return {
      // Photos du site : logo, diaporama du héros, photo « Notre maison »
      media: { logo: '', about: '', hero: [] },
      settings: {
        businessName: 'TORRAIS EVENT',
        owner: 'Saïd',
        phone: '0663351507',
        phone2: '0633318936',
        whatsapp: '0663351507',
        email: '',
        instagram: 'https://www.instagram.com/torrais.event/',
        city: 'Casablanca',
        address: 'Casablanca, Maroc',
        hours: 'Tous les jours, de 9h à 21h',
        tagline: 'Réservez la formule mariage à votre service, selon votre choix.'
      },
      services: [
        { id: 'traiteur', image: '', icon: 'traiteur', title: 'Traiteur', text: 'Cuisine marocaine traditionnelle et internationale : pastilla, méchoui, tajines, plats royaux et desserts, préparés avec soin pour tous vos invités.' },
        { id: 'buffet', image: '', icon: 'buffet', title: 'Buffet', text: "Buffets et cocktails dînatoires, salés et sucrés, pour vos mariages, fiançailles, anniversaires et événements d'entreprise." },
        { id: 'tyafer', image: '', icon: 'tyafer', title: 'Tyafer', text: 'Tyafer décorés pour la henné, les fiançailles et la dote : une présentation raffinée des cadeaux, dans le respect de la tradition.' },
        { id: 'deco', image: '', icon: 'deco', title: 'Décoration', text: 'Décoration des tables, fleurs, lumières et kousha de la mariée, accordées au thème et aux couleurs de votre fête.' }
      ],
      packages: defaultPackages(),
      gallery: defaultGallery()
    };
  }

  /* ---------- données fictives du tableau de bord ---------- */
  function seed() {
    var today = new Date();
    var events = [];
    var requests = [];
    function d(n) { return iso(addDays(today, n)); }
    // Équipe (extras payés à l'événement) et stock de matériel — données fictives
    var staff = [
      { id: 's1', name: 'Hassan Bouzidi', role: 'Chef cuisinier', phone: '0600000001', rate: 800 },
      { id: 's2', name: 'Fatima Zahra Lamrani', role: 'Cuisinier', phone: '0600000002', rate: 400 },
      { id: 's3', name: 'Khadija Ouali', role: 'Cuisinier', phone: '0600000003', rate: 400 },
      { id: 's4', name: 'Rachid Benali', role: 'Cuisinier', phone: '0600000004', rate: 400 },
      { id: 's5', name: 'Omar Tahri', role: "Maître d'hôtel", phone: '0600000005', rate: 500 },
      { id: 's6', name: 'Yassine Kabbaj', role: 'Serveur', phone: '0600000006', rate: 200 },
      { id: 's7', name: 'Mehdi Roudani', role: 'Serveur', phone: '0600000007', rate: 200 },
      { id: 's8', name: 'Anas Filali', role: 'Serveur', phone: '0600000008', rate: 200 },
      { id: 's9', name: 'Soufiane Jabri', role: 'Serveur', phone: '0600000009', rate: 200 },
      { id: 's10', name: 'Hamid Zouine', role: 'Serveur', phone: '0600000010', rate: 200 },
      { id: 's11', name: 'Ilyas Mansouri', role: 'Serveur', phone: '0600000011', rate: 200 },
      { id: 's12', name: 'Badr Essaidi', role: 'Serveur', phone: '0600000012', rate: 200 },
      { id: 's13', name: 'Ayoub Lazrak', role: 'Serveur', phone: '0600000013', rate: 200 },
      { id: 's14', name: 'Samira Hilali', role: 'Décorateur', phone: '0600000014', rate: 350 },
      { id: 's15', name: 'Zineb Akhrif', role: 'Décorateur', phone: '0600000015', rate: 350 },
      { id: 's16', name: 'Abdelkader Moussaoui', role: 'Chauffeur', phone: '0600000016', rate: 250 }
    ];
    var inventory = [
      { id: 'i_tables', name: 'Tables rondes (10 pers.)', category: 'Mobilier', qty: 35, rule: 'table1' },
      { id: 'i_chairs', name: 'Chaises', category: 'Mobilier', qty: 350, rule: 'guest1' },
      { id: 'i_nappes', name: 'Nappes', category: 'Linge', qty: 45, rule: 'table1' },
      { id: 'i_assiettes', name: 'Assiettes', category: 'Vaisselle', qty: 900, rule: 'guest2' },
      { id: 'i_verres', name: 'Verres', category: 'Vaisselle', qty: 800, rule: 'guest2' },
      { id: 'i_couverts', name: 'Couverts (jeux)', category: 'Vaisselle', qty: 400, rule: 'guest1' },
      { id: 'i_plateaux', name: 'Plateaux de service', category: 'Service', qty: 60, rule: 'table1' },
      { id: 'i_theieres', name: 'Théières', category: 'Service', qty: 40, rule: 'table1' },
      { id: 'i_tyafer', name: 'Tyafer', category: 'Tyafer', qty: 24, rule: '' },
      { id: 'i_kousha', name: 'Kousha (trône des mariés)', category: 'Décoration', qty: 2, rule: '' },
      { id: 'i_chandeliers', name: 'Chandeliers', category: 'Décoration', qty: 40, rule: '' }
    ];
    var MENUS = {
      'Essentielle': ['Pastilla au poulet', 'Tajine de viande aux pruneaux', 'Corbeille de fruits', 'Thé à la menthe et pâtisseries marocaines'],
      'Prestige': ['Pastilla aux fruits de mer', 'Méchoui', 'Poulet aux olives et citron confit', 'Buffet de desserts', 'Thé à la menthe et pâtisseries marocaines'],
      'Royale': ["Cocktail d'accueil", 'Pastilla aux fruits de mer', 'Méchoui', 'Tajine de veau aux pruneaux', 'Corbeille de fruits', 'Gâteau des mariés', 'Thé à la menthe et pâtisseries marocaines'],
      'Buffet cocktail': ['Mini pastillas', 'Briouates', 'Verrines salées', 'Mini brochettes', 'Petits fours sucrés', 'Jus et boissons'],
      'Sur mesure': ['Buffet salé', 'Gâteau', 'Jus et boissons']
    };
    function round500(n) { return Math.round(n / 500) * 500; }

    var SRC_CYCLE = ['WhatsApp', 'Boutique', 'Site web', 'WhatsApp', 'Téléphone', 'Instagram', 'Boutique', 'WhatsApp', 'Bouche-à-oreille', 'Site web'];
    var srcIndex = 0;

    // Fournisseurs et achats — données fictives
    var suppliers = [
      { id: 'f1', name: 'Boucherie Al Baraka', category: 'Viandes et volailles', phone: '0600000101', notes: 'Livraison la veille avant 18h.' },
      { id: 'f2', name: 'Primeur Derb Omar', category: 'Fruits et légumes', phone: '0600000102', notes: '' },
      { id: 'f3', name: 'Pâtisserie Dar Lhlou', category: 'Pâtisseries', phone: '0600000103', notes: 'Commander 5 jours avant.' },
      { id: 'f4', name: 'Fleurs Atlas', category: 'Fleurs et décoration', phone: '0600000104', notes: '' },
      { id: 'f5', name: 'Dépôt de gaz Sidi Maârouf', category: 'Gaz', phone: '0600000105', notes: '' },
      { id: 'f6', name: "Embal'Pro", category: 'Emballages et jetables', phone: '0600000106', notes: '' },
      { id: 'f7', name: 'Droguerie Al Amal', category: "Produits d'entretien", phone: '0600000107', notes: '' },
      { id: 'f8', name: 'Garage Moussaoui', category: 'Entretien du camion', phone: '0600000108', notes: '' }
    ];
    var purchases = [];
    function addPurchase(sup, label, category, amount, at, eventId, paidAmount) {
      var p = { id: uid(), supplierId: sup, label: label, category: category, amount: amount, date: d(at), eventId: eventId || '', notes: '', payments: [] };
      var pa = paidAmount == null ? amount : paidAmount;
      if (pa > 0) p.payments.push({ id: uid(), date: d(at), amount: pa, note: 'Espèces' });
      purchases.push(p);
    }

    function addEvent(o) {
      var id = uid();
      var source = o.source || SRC_CYCLE[srcIndex++ % SRC_CYCLE.length];
      var e = {
        id: id,
        source: source,
        clientName: o.client,
        phone: o.phone,
        eventType: o.type,
        date: d(o.at),
        venue: o.venue,
        guests: o.guests,
        package: o.pkg,
        total: o.total,
        status: 'confirme',
        notes: o.notes || '',
        createdAt: d(o.booked),
        payments: (o.paid || []).map(function (p) {
          return { id: uid(), date: d(p[0]), amount: p[1], note: p[2] || 'Acompte' };
        }),
        arrival: '', service: '', menu: '', menuNotes: o.menuNotes || '',
        team: [], equipment: [], expenses: []
      };
      var services = o.services || ['Traiteur'];
      var hasFood = o.pkg !== 'Tyafer + décoration';
      var hasDeco = o.pkg === 'Royale' || o.pkg === 'Prestige' || o.pkg === 'Tyafer + décoration' || services.indexOf('Décoration') !== -1;
      var hasTyafer = o.pkg === 'Tyafer + décoration' || o.pkg === 'Prestige' || o.pkg === 'Royale' || services.indexOf('Tyafer') !== -1;
      var tables = Math.ceil(o.guests / 10);
      if (o.checks) e.checks = o.checks;
      // Devis : prix par personne + forfait pour le reste
      var ppp = o.guests ? Math.floor(o.total / o.guests / 10) * 10 : 0;
      var qlines = [];
      if (o.pkg === 'Tyafer + décoration' || !ppp) {
        qlines.push({ label: 'Tyafer et décoration', detail: 'Tyafer, décoration de la salle, installation et reprise', qty: 1, unit: 'forfait', price: o.total });
      } else {
        qlines.push({ label: 'Formule ' + o.pkg, detail: 'Repas complet, service à table, vaisselle et nappage', qty: o.guests, unit: 'pers', price: ppp });
        if (o.total - ppp * o.guests > 0) qlines.push({ label: hasDeco ? 'Décoration et installation' : 'Service et installation', detail: '', qty: 1, unit: 'forfait', price: o.total - ppp * o.guests });
      }
      e.quote = { number: '', date: e.createdAt, validity: 30, lines: qlines, discount: 0, vat: 0, deposit: 30, clientAddress: '', clientId: '', showMenu: true, showEquip: true };

      // Menu et horaires : pour les événements passés ou proches
      if (o.at <= 100) {
        e.menu = (MENUS[o.pkg] || []).join('\n');
        e.arrival = hasFood ? '16:00' : '14:00';
        e.service = hasFood ? '20:30' : '';
      }
      // Équipe : affectée pour les événements passés ou dans le mois
      if (o.at <= 30 && !o.noTeam) {
        var ids = [];
        if (hasFood) {
          ids.push('s1');
          ['s2', 's3', 's4'].slice(0, Math.min(3, Math.ceil(o.guests / 100))).forEach(function (x) { ids.push(x); });
          if (o.guests >= 150) ids.push('s5');
          ['s6', 's7', 's8', 's9', 's10', 's11', 's12', 's13'].slice(0, Math.min(8, Math.ceil(o.guests / 30))).forEach(function (x) { ids.push(x); });
        }
        if (hasDeco) { ids.push('s14'); if (o.guests >= 150 || !hasFood) ids.push('s15'); }
        ids.push('s16');
        e.team = ids.map(function (sid) {
          var st = staff.filter(function (x) { return x.id === sid; })[0];
          return { staffId: sid, pay: st.rate, paid: o.at < 0 && !o.teamUnpaid };
        });
      }
      // Matériel réservé
      if (o.at <= 100) {
        var eq = [['i_tables', tables], ['i_chairs', o.guests], ['i_nappes', tables]];
        if (hasFood) eq = eq.concat([['i_assiettes', o.guests * 2], ['i_verres', o.guests * 2], ['i_couverts', o.guests], ['i_plateaux', tables], ['i_theieres', tables]]);
        if (hasTyafer) eq.push(['i_tyafer', o.pkg === 'Tyafer + décoration' ? 12 : 8]);
        if (hasDeco) { eq.push(['i_chandeliers', Math.min(tables, 20)]); if (o.type === 'Mariage' || o.type === 'Henné') eq.push(['i_kousha', 1]); }
        e.equipment = eq.map(function (x) { return { itemId: x[0], qty: x[1] }; });
      }
      // Dépenses : complètes pour le passé, avances pour les événements proches
      function expense(label, category, amount, at) { e.expenses.push({ id: uid(), label: label, category: category, amount: amount, date: d(at) }); }
      if (o.at < 0) {
        var late = o.at > -30; // fournisseurs pas encore tous payés
        if (hasFood) addPurchase('f1', 'Viandes et volailles', 'Nourriture', round500(o.total * 0.22), o.at - 2, id, late ? round500(o.total * 0.11) : null);
        if (hasFood) addPurchase('f2', 'Légumes, fruits et épicerie', 'Nourriture', round500(o.total * 0.11), o.at - 1, id);
        if (hasFood) addPurchase('f3', 'Pâtisseries marocaines', 'Nourriture', round500(o.total * 0.04), o.at - 1, id);
        if (hasDeco) addPurchase('f4', 'Fleurs et compositions', 'Décoration', round500(o.total * (hasFood ? 0.05 : 0.2)), o.at - 1, id);
        expense('Carburant et transport', 'Transport', o.guests >= 150 ? 1500 : 800, o.at);
        if (o.guests > 250) expense('Location de chaises supplémentaires', 'Matériel / location', 2000, o.at - 1);
        e.checksAll = true;
      } else if (o.at <= 15) {
        if (hasFood) addPurchase('f1', 'Viandes et volailles (commande)', 'Nourriture', round500(o.total * 0.2), -2, id, round500(o.total * 0.1));
        if (hasDeco) addPurchase('f4', 'Fleurs (acompte)', 'Décoration', round500(o.total * 0.05) || 500, -3, id, round500(o.total * 0.02) || 250);
      }
      events.push(e);
      requests.push({
        id: uid(), source: source, createdAt: d(o.booked) + 'T11:00', name: o.client, phone: o.phone, eventType: o.type,
        date: e.date, guests: o.guests, budget: '', services: o.services || ['Traiteur'], message: '',
        status: 'confirme', notes: 'Converti en événement.', eventId: id
      });
    }

    // Événements passés (cette année)
    addEvent({ at: -290, booked: -360, type: 'Mariage', client: 'Famille Naciri', phone: '0600000017', venue: 'Salle Les Orangers, Casablanca', guests: 230, pkg: 'Prestige', total: 76000, paid: [[-360, 25000], [-290, 51000, 'Solde']] });
    addEvent({ at: -236, booked: -300, type: 'Fiançailles', client: 'Famille Belhaj', phone: '0600000018', venue: 'Domicile, Oasis', guests: 70, pkg: 'Essentielle', total: 16000, paid: [[-300, 5000], [-236, 11000, 'Solde']] });
    addEvent({ at: -190, booked: -260, type: 'Mariage', client: 'Famille Guessous', phone: '0600000019', venue: 'Salle Dar Essalam, Casablanca', guests: 260, pkg: 'Royale', total: 102000, paid: [[-260, 35000], [-190, 67000, 'Solde']] });
    addEvent({ at: -151, booked: -200, type: 'Mariage', client: 'Famille Amrani', phone: '0600000020', venue: 'Salle Al Firdaous, Casablanca', guests: 210, pkg: 'Prestige', total: 74000, paid: [[-200, 25000], [-151, 49000, 'Solde']] });
    addEvent({ at: -144, booked: -180, type: 'Henné', client: 'Famille Rachidi', phone: '0600000021', venue: 'Domicile, Hay Hassani', guests: 55, pkg: 'Tyafer + décoration', total: 13000, services: ['Tyafer', 'Décoration'], paid: [[-180, 4000], [-144, 9000, 'Solde']] });
    addEvent({ at: -109, booked: -170, type: 'Mariage', client: 'Famille Cherkaoui', phone: '0600000022', venue: 'Salle Royal Palace, Casablanca', guests: 290, pkg: 'Royale', total: 115000, paid: [[-170, 40000], [-109, 75000, 'Solde']] });
    addEvent({ at: -82, booked: -130, type: "Événement d'entreprise", client: 'Maroc Logistique', phone: '0600000023', venue: 'Siège social, Sidi Maârouf', guests: 120, pkg: 'Buffet cocktail', total: 26000, services: ['Buffet'], paid: [[-130, 13000], [-82, 13000, 'Solde']] });
    addEvent({ at: -48, booked: -140, type: 'Mariage', client: 'Famille Bennani', phone: '0600000024', venue: 'Salle Les Jardins, Casablanca', guests: 250, pkg: 'Prestige', total: 85000, services: ['Traiteur', 'Décoration', 'Tyafer'], paid: [[-140, 30000], [-48, 55000, 'Solde']] });
    addEvent({ at: -21, booked: -100, type: 'Fiançailles', client: 'Famille El Idrissi', phone: '0600000025', venue: 'Domicile, Aïn Diab', guests: 80, pkg: 'Essentielle', total: 18000, paid: [[-100, 6000], [-21, 9000, 'Solde partiel']] });
    addEvent({ at: -7, booked: -60, type: 'Anniversaire', client: 'Mme Tazi', phone: '0600000026', venue: 'Villa, Bouskoura', guests: 60, pkg: 'Sur mesure', total: 12000, services: ['Buffet'], paid: [[-60, 4000], [-7, 8000, 'Solde']], teamUnpaid: true });

    addEvent({ at: -350, booked: -400, type: 'Aqiqa / Baptême', client: 'Famille Hajji', phone: '0600000201', venue: 'Domicile, Bourgogne', guests: 80, pkg: 'Sur mesure', total: 14000, services: ['Buffet'], paid: [[-400, 4000], [-350, 10000, 'Solde']] });
    addEvent({ at: -322, booked: -380, type: "Événement d'entreprise", client: 'Sigma Industries', phone: '0600000202', venue: 'Zone industrielle, Aïn Sebaâ', guests: 200, pkg: 'Buffet cocktail', total: 38000, services: ['Buffet'], paid: [[-380, 19000], [-322, 19000, 'Solde']] });
    addEvent({ at: -300, booked: -350, type: 'Fiançailles', client: 'Famille Alami', phone: '0600000203', venue: 'Domicile, Racine', guests: 90, pkg: 'Essentielle', total: 19000, paid: [[-350, 6000], [-300, 13000, 'Solde']] });
    addEvent({ at: -265, booked: -330, type: 'Mariage', client: 'Famille Bouhlal', phone: '0600000204', venue: 'Salle Les Jardins, Casablanca', guests: 220, pkg: 'Prestige', total: 75000, paid: [[-330, 25000], [-265, 50000, 'Solde']] });
    addEvent({ at: -252, booked: -290, type: 'Henné', client: 'Famille Senhaji', phone: '0600000205', venue: 'Domicile, Hay Hassani', guests: 60, pkg: 'Tyafer + décoration', total: 12000, services: ['Tyafer', 'Décoration'], paid: [[-290, 4000], [-252, 8000, 'Solde']] });
    addEvent({ at: -205, booked: -250, type: 'Anniversaire', client: 'Famille Mouline', phone: '0600000206', venue: 'Villa, Dar Bouazza', guests: 50, pkg: 'Sur mesure', total: 10000, services: ['Buffet'], paid: [[-250, 3000], [-205, 7000, 'Solde']] });
    addEvent({ at: -178, booked: -240, type: 'Mariage', client: 'Famille Benchekroun', phone: '0600000207', venue: 'Salle Royal Palace, Casablanca', guests: 240, pkg: 'Royale', total: 98000, paid: [[-240, 30000], [-178, 68000, 'Solde']] });
    addEvent({ at: -165, booked: -210, type: "Événement d'entreprise", client: 'Nova Assurances', phone: '0600000208', venue: 'Siège, Twin Center', guests: 100, pkg: 'Buffet cocktail', total: 22000, services: ['Buffet'], paid: [[-210, 11000], [-165, 11000, 'Solde']] });
    addEvent({ at: -125, booked: -190, type: 'Fiançailles', client: 'Famille Kadiri', phone: '0600000209', venue: 'Domicile, Ain Chock', guests: 100, pkg: 'Essentielle', total: 21000, paid: [[-190, 7000], [-125, 14000, 'Solde']] });
    addEvent({ at: -95, booked: -160, type: 'Mariage', client: 'Famille Ziani', phone: '0600000210', venue: 'Salle Al Firdaous, Casablanca', guests: 200, pkg: 'Prestige', total: 70000, paid: [[-160, 22000], [-95, 48000, 'Solde']] });
    addEvent({ at: -62, booked: -110, type: 'Henné', client: 'Famille Raji', phone: '0600000211', venue: 'Domicile, Oulfa', guests: 70, pkg: 'Tyafer + décoration', total: 15000, services: ['Tyafer', 'Décoration'], paid: [[-110, 5000], [-62, 10000, 'Solde']] });
    addEvent({ at: -35, booked: -80, type: 'Aqiqa / Baptême', client: 'M. Bensouda', phone: '0600000212', venue: 'Domicile, Palmier', guests: 60, pkg: 'Sur mesure', total: 11000, services: ['Buffet'], paid: [[-80, 3000], [-35, 8000, 'Solde']] });

    // Événements à venir (jusqu'à 9 mois à l'avance)
    addEvent({ at: 4, booked: -120, type: 'Mariage', client: 'Famille Alaoui', phone: '0600000027', venue: 'Salle Royal Palace, Casablanca', guests: 300, pkg: 'Royale', total: 120000, services: ['Traiteur', 'Décoration', 'Tyafer', 'Buffet'], paid: [[-120, 40000], [-30, 30000]], notes: 'Parking derrière la salle. Demander M. Karim à l\'accueil.', menuNotes: 'Menu poisson pour 20 invités (table 4 et table 7). Pas d\'amandes à la table 12.', checks: { prep_menu: true, prep_courses: true, prep_team: true, prep_equip: true } });
    addEvent({ at: 4, booked: -45, type: 'Henné', client: 'Famille Chraibi', phone: '0600000028', venue: 'Domicile, Maârif', guests: 70, pkg: 'Tyafer + décoration', total: 15000, services: ['Tyafer', 'Décoration'], paid: [[-45, 5000]], noTeam: true, checks: { prep_menu: true } });
    addEvent({ at: 11, booked: -50, type: "Événement d'entreprise", client: 'Atlas Conseil', phone: '0600000029', venue: 'Hôtel, Casa Finance City', guests: 150, pkg: 'Buffet cocktail', total: 32000, services: ['Buffet'], paid: [[-50, 16000]], checks: { prep_menu: true } });
    addEvent({ at: 25, booked: -80, type: 'Mariage', client: 'Famille Berrada', phone: '0600000030', venue: 'Salle Al Firdaous, Casablanca', guests: 220, pkg: 'Prestige', total: 78000, paid: [[-80, 25000]] });
    addEvent({ at: 46, booked: -35, type: 'Fiançailles', client: 'Famille Ouazzani', phone: '0600000031', venue: 'Domicile, Californie', guests: 90, pkg: 'Essentielle', total: 20000, paid: [[-35, 6000]] });
    addEvent({ at: 68, booked: -40, type: 'Mariage', client: 'Famille Kettani', phone: '0600000032', venue: 'Salle Les Orangers, Casablanca', guests: 280, pkg: 'Royale', total: 110000, paid: [[-40, 30000]] });
    addEvent({ at: 68, booked: -12, type: 'Aqiqa / Baptême', client: 'M. Sefrioui', phone: '0600000033', venue: 'Domicile, Oasis', guests: 50, pkg: 'Sur mesure', total: 9000, services: ['Buffet'], paid: [] });
    addEvent({ at: 96, booked: -25, type: 'Mariage', client: 'Famille Lahlou', phone: '0600000034', venue: 'Salle Dar Essalam, Casablanca', guests: 200, pkg: 'Prestige', total: 72000, paid: [[-25, 20000]] });
    addEvent({ at: 112, booked: -18, type: 'Henné', client: 'Famille Tahiri', phone: '0600000035', venue: 'Domicile, Hay Hassani', guests: 60, pkg: 'Tyafer + décoration', total: 14000, services: ['Tyafer', 'Décoration'], paid: [[-18, 4000]] });
    addEvent({ at: 131, booked: -9, type: 'Mariage', client: 'Famille Mernissi', phone: '0600000036', venue: 'Salle Les Jardins, Casablanca', guests: 260, pkg: 'Royale', total: 105000, paid: [[-9, 30000]] });
    addEvent({ at: 175, booked: -6, type: 'Mariage', client: 'Famille Zniber', phone: '0600000037', venue: 'Salle Royal Palace, Casablanca', guests: 240, pkg: 'Prestige', total: 80000, paid: [[-6, 25000]] });
    addEvent({ at: 232, booked: -3, type: 'Mariage', client: 'Famille Benkirane', phone: '0600000038', venue: 'Villa, Dar Bouazza', guests: 180, pkg: 'Prestige', total: 68000, paid: [] });
    addEvent({ at: 268, booked: -2, type: 'Fiançailles', client: 'Famille Sqalli', phone: '0600000039', venue: 'Domicile, Anfa', guests: 100, pkg: 'Essentielle', total: 22000, paid: [] });

    // Frais généraux (gaz, emballages, entretien) sur 12 mois
    for (var m = 0; m < 12; m++) {
      var base = -m * 30;
      addPurchase('f5', 'Bouteilles de gaz (cuisine)', 'Frais généraux', 1200, base - 3, '', m === 0 ? 0 : null);
      addPurchase('f6', 'Barquettes, film et emballages', 'Frais généraux', 900, base - 10, '', m === 0 ? 400 : null);
      addPurchase('f7', "Produits d'entretien", 'Frais généraux', 450, base - 18);
      if (m % 3 === 1) addPurchase('f8', 'Entretien du camion (vidange, freins)', 'Transport', 1800, base - 22);
    }

    // Numéros des devis (par date de réservation) et factures des événements réalisés
    var quoteSeq = 0, invoiceSeq = 0, todayIso = iso(today);
    events.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0; }).forEach(function (e) {
      quoteSeq++; e.quote.number = 'D-' + e.createdAt.slice(0, 4) + '-' + String(quoteSeq).padStart(3, '0');
    });
    events.filter(function (e) { return e.date < todayIso; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (e) {
      invoiceSeq++; e.invoice = { number: 'F-' + e.date.slice(0, 4) + '-' + String(invoiceSeq).padStart(3, '0'), date: e.date };
    });

    // Demandes en cours
    function addReq(o) {
      requests.push({
        id: uid(), source: o.source, createdAt: d(o.created) + 'T' + (o.time || '09:30'), name: o.name, phone: o.phone, eventType: o.type,
        date: d(o.at), guests: o.guests, budget: o.budget || '', services: o.services || [], message: o.message || '',
        status: o.status, notes: o.notes || '', eventId: null
      });
    }
    addReq({ source: 'Site web', created: 0, time: '10:12', status: 'nouveau', name: 'Salma Aït Lahcen', phone: '0600000040', type: 'Mariage', at: 4, guests: 200, budget: '60 000 – 80 000 DH', services: ['Traiteur', 'Décoration'], message: 'Bonjour, nous cherchons un traiteur pour notre mariage. Est-ce que cette date est encore disponible ?' });
    addReq({ source: 'WhatsApp', created: -1, time: '18:40', status: 'nouveau', name: 'Youssef Amrani', phone: '0600000041', type: 'Fiançailles', at: 38, guests: 100, budget: '20 000 – 25 000 DH', services: ['Traiteur', 'Tyafer'], message: 'Fiançailles à la maison, environ 100 personnes.' });
    addReq({ source: 'Instagram', created: -2, time: '14:05', status: 'nouveau', name: 'Nadia Squalli', phone: '0600000042', type: 'Henné', at: 60, guests: 50, services: ['Tyafer', 'Décoration'], message: 'Je voudrais voir vos modèles de tyafer.' });
    addReq({ source: 'Boutique', created: -4, time: '11:20', status: 'contacte', name: 'Karim Fassi', phone: '0600000043', type: 'Mariage', at: 130, guests: 250, budget: '90 000 DH', services: ['Traiteur', 'Décoration', 'Buffet'], notes: 'Rappeler samedi. Hésite entre Prestige et Royale.' });
    addReq({ source: 'Téléphone', created: -7, time: '16:45', status: 'devis', name: 'Imane Rami', phone: '0600000044', type: 'Anniversaire', at: 18, guests: 40, services: ['Buffet'], notes: 'Devis envoyé par WhatsApp : 8 500 DH.' });
    addReq({ source: 'Site web', created: -10, time: '09:15', status: 'devis', name: 'Novatech SARL', phone: '0600000045', type: "Événement d'entreprise", at: 52, guests: 120, budget: '30 000 DH', services: ['Buffet'], notes: 'Cocktail de fin d\'année. Devis de 28 000 DH envoyé.' });
    addReq({ source: 'WhatsApp', created: -15, time: '20:30', status: 'refuse', name: 'Hamza Benjelloun', phone: '0600000046', type: 'Mariage', at: 200, guests: 400, services: ['Traiteur'], notes: 'Budget trop bas pour 400 invités.' });

    requests.sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });

    var content = defaultContent();
    return {
      version: 1,
      settings: content.settings,
      services: content.services,
      packages: content.packages,
      gallery: content.gallery,
      media: content.media,
      dishes: defaultDishes(),
      site: defaultSite(),
      occasions: defaultOccasions(),
      pricing: defaultPricing(),
      requests: requests,
      events: events,
      staff: staff,
      inventory: inventory,
      suppliers: suppliers,
      purchases: purchases,
      quoteSeq: quoteSeq,
      invoiceSeq: invoiceSeq
    };
  }

  /* ---------- stockage ---------- */
  var memory = null;
  // Complète les données enregistrées avant l'ajout de nouvelles fonctions
  function ensure(d) {
    if (!d.media) d.media = { logo: '', about: '', hero: [] };
    if (!d.media.hero) d.media.hero = [];
    if (d.media.heroVideo == null) d.media.heroVideo = true; // photo de la salle en fond quand il n'y a pas de photos
    if (!d.dishes) d.dishes = defaultDishes();
    (d.services || []).forEach(function (x) { if (x.image == null) x.image = ''; });
    (d.packages || []).forEach(function (x) { if (x.image == null) x.image = ''; });
    if (!d.site) d.site = defaultSite();
    ['stats', 'zones', 'dishes', 'faq', 'reviews'].forEach(function (k) { if (!d.site[k]) d.site[k] = defaultSite()[k]; });
    if (!d.occasions) d.occasions = defaultOccasions();
    // v2 : 8 services (Mariage, Fiançailles, Henné, Aqiqa, Anniversaire, Entreprise, Funérailles, Autre) — on garde les photos déjà ajoutées
    // v3 : 4 services (Mariage / Fiançailles, Baptême, Entreprise, Événements privés) — on garde les photos
    if (!d.occasionsV3) {
      var keep3 = {};
      var to3 = { mariage: 'mariage', fiancailles: 'mariage', aqiqa: 'bapteme', entreprise: 'entreprise', anniversaire: 'prive', famille: 'prive', henne: 'prive', autre: 'prive' };
      (d.occasions || []).forEach(function (o) { var k = to3[o.id]; if (k && o.image && !keep3[k]) keep3[k] = o.image; });
      d.occasions = defaultOccasions();
      d.occasions.forEach(function (o) { if (keep3[o.id]) o.image = keep3[o.id]; });
      d.occasionsV2 = d.occasionsV3 = true;
    }
    // menu de la page d'accueil
    // v3 : le vrai menu (liste du gérant + photos)
    if (!d.site.menuV3) { d.site.dishes = defaultMenuDishes(); d.site.menuCats = defaultMenuCats(); d.site.menuV3 = true; }
    if (!d.servicePacks) d.servicePacks = defaultServicePacks();
    d.servicePhotos = defaultServicePhotos();
    if (!d.galleryV4) {
      var have4 = {}; (d.gallery || []).forEach(function (g) { if (g.src) have4[g.src] = 1; });
      if (d.galleryV3) d.gallery = (d.gallery || []).concat(moreGalleryMariage().filter(function (g) { return !have4[g.src]; }));
    }
    if (!d.galleryV3) {
      var have = {}; (d.gallery || []).forEach(function (g) { if (g.src) have[g.src] = 1; });
      d.gallery = (d.gallery || []).concat(moreGallery().filter(function (g) { return !have[g.src]; }));
      d.galleryV3 = true;
      var have5 = {}; d.gallery.forEach(function (g) { if (g.src) have5[g.src] = 1; });
      d.gallery = d.gallery.concat(moreGalleryMariage().filter(function (g) { return !have5[g.src]; }));
    }
    if (!d.galleryV4) {
      d.galleryV4 = true;
    }
    // FAQ : question de présentation en tête (remplace l'ancienne version)
    if (!d.site.faqV3) {
      var fq = defaultSite().faq[0];
      d.site.faq = [fq].concat((d.site.faq || []).filter(function (f) { return f.q !== fq.q && f.q !== 'Quelles prestations proposez-vous ?'; }));
      d.site.faqV2 = d.site.faqV3 = true;
    }
    // photos des services (seulement là où aucune photo n'a été choisie)
    if (!d.occasionsImgV1) {
      (d.occasions || []).forEach(function (o) { if (!o.image && ['mariage', 'bapteme', 'entreprise', 'prive'].indexOf(o.id) !== -1) o.image = '../assets/img/services/' + o.id + '.webp'; });
      d.occasionsImgV1 = true;
    }
    // les vraies photos remplacent la galerie de démonstration (sauf si des photos ont déjà été ajoutées)
    if (!d.galleryV2) { if (!(d.gallery || []).some(function (g) { return g.src; })) d.gallery = defaultGallery(); d.galleryV2 = true; }
    if (!d.site.weddingSteps || !d.site.weddingStepsV4) { d.site.weddingSteps = defaultWeddingSteps(); d.site.weddingStepsV2 = d.site.weddingStepsV3 = d.site.weddingStepsV4 = true; }
    if (!d.occasionsV2) {
      var keep = {};
      d.occasions.forEach(function (o) { if (o.image) keep[o.id === 'famille' ? 'anniversaire' : o.id] = o.image; });
      d.occasions = defaultOccasions();
      d.occasions.forEach(function (o) { if (keep[o.id]) o.image = keep[o.id]; });
      d.occasionsV2 = true;
    }
    if (!d.pricing) d.pricing = defaultPricing();
    if (d.settings && d.settings.phone2 == null) d.settings.phone2 = '0633318936';
    // v2 : packs Essentiel / Villa / Salle de fête (on garde les photos déjà ajoutées)
    if (!d.packagesV2) {
      var imgs = (d.packages || []).map(function (p) { return p.image || ''; });
      d.packages = defaultPackages();
      d.packages.forEach(function (p, i) { if (imgs[i]) p.image = imgs[i]; });
      var map = { essentielle: 'essentiel', prestige: 'villa', royale: 'salle' };
      Object.keys(map).forEach(function (k) {
        if (d.pricing.packages[k] && !d.pricing.packages[map[k]]) { d.pricing.packages[map[k]] = d.pricing.packages[k]; }
        delete d.pricing.packages[k];
      });
      d.packagesV2 = true;
    }
    if (!d.packagesV3) {
      (d.packages || []).forEach(function (p) { p.features = (p.features || []).map(function (x) { return x === 'Dattes' ? 'Dattes et lait' : x; }); });
      d.packagesV3 = true;
    }
    (d.gallery || []).forEach(function (g) { if (!g.category) g.category = GALLERY_GUESS[g.caption] || 'Mariages'; });
    return d;
  }
  function load() {
    if (memory) return memory;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { memory = ensure(JSON.parse(raw)); return memory; }
    } catch (e) { /* stockage indisponible : on garde la démo en mémoire */ }
    memory = ensure(seed());
    save(memory);
    return memory;
  }
  function fresh() { memory = null; return load(); }
  function save(data) {
    memory = data;
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
  }
  function reset() { memory = ensure(seed()); save(memory); return memory; }

  window.Torrais = {
    KEY: KEY,
    store: { load: load, fresh: fresh, save: save, reset: reset },
    util: {
      uid: uid, iso: iso, addDays: addDays, parseISO: parseISO, esc: esc, formatDH: formatDH,
      formatDate: formatDate, formatPhone: formatPhone, waNumber: waNumber, waLink: waLink, digits: digits
    },
    icons: ICONS,
    EVENT_TYPES: EVENT_TYPES,
    PACK_GROUPS: PACK_GROUPS,
    SERVICE_NAMES: SERVICE_NAMES,
    SOURCES: SOURCES,
    ROLES: ROLES,
    INV_CATEGORIES: INV_CATEGORIES,
    INV_RULES: INV_RULES,
    EXPENSE_CATEGORIES: EXPENSE_CATEGORIES,
    DISH_CATEGORIES: DISH_CATEGORIES,
    GALLERY_CATEGORIES: GALLERY_CATEGORIES,
    STATUSES: STATUSES,
    PENDING: PENDING
  };
})();
