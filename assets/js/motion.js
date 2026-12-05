/*
 * TORRAIS EVENT — animations du site public
 *  - Apparitions douces des sections
 *  - Défilement fluide sur ordinateur (Lenis)
 * Rien ne bouge si la personne a demandé de réduire les animations, ou si les bibliothèques manquent.
 */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var header = $('.header');
  function headerH() { return header ? header.offsetHeight : 0; }

  /* ---------- défilement fluide (ordinateur uniquement) ---------- */
  var lenis = null;
  var desktop = window.matchMedia && window.matchMedia('(pointer: fine) and (min-width: 900px)').matches;
  if (desktop && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    // Liens vers une section de la même page : défilement fluide sous l'en-tête
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented) return;
      var url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash || url.hash === '#') return;
      var target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target); // l'espace sous l'en-tête vient de scroll-padding-top (site.css)
      history.pushState(null, '', url.hash);
    });
  }

  /* ---------- apparitions douces ---------- */
  var REVEAL = [
    '.section-head', '.about__visual', '.about__grid > div:last-child > *', '.occasion', '.service', '.dish', '.package', '.stat',
    '.steps li', '.review', '.faq__item', '.occ-intro > *', '.choice__card', '.contact__list li', '.contact__map', '.cta-band__inner > *',
    '#galleryGrid .gallery__item', '.filters'
  ].join(',');
  var items = $$(REVEAL).filter(function (el) { return !el.closest('.hero'); });
  // Seulement l'opacité : les éléments restent utilisables (clavier, lecteurs d'écran) avant leur apparition
  if (window.__ptArrive) {
    // arrivée par une transition : les éléments déjà visibles restent en place (pas de second fondu)
    var vh0 = window.innerHeight;
    items = items.filter(function (el) { var r = el.getBoundingClientRect(); return r.top > vh0; });
  }
  gsap.set(items, { opacity: 0, y: 28 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08, overwrite: true, clearProps: 'transform' });
    }
  });
  // Les photos de la galerie sont redessinées quand on change de filtre : elles doivent rester visibles
  // Filet de sécurité : après un saut (touche Fin, lien, retour arrière…), tout ce qui est à l'écran apparaît
  function revealVisible() {
    var vh = window.innerHeight;
    var late = items.filter(function (el) {
      if (+getComputedStyle(el).opacity > 0.5) return false;
      var r = el.getBoundingClientRect();
      return r.top < vh && r.bottom > 0;
    });
    if (late.length) gsap.to(late, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.04, overwrite: true, clearProps: 'transform' });
  }
  ScrollTrigger.addEventListener('scrollEnd', revealVisible);
  window.addEventListener('load', function () { setTimeout(revealVisible, 300); });

  // Un élément qui reçoit le focus (clavier) apparaît tout de suite
  document.addEventListener('focusin', function (e) {
    var it = items.filter(function (el) { return el.contains(e.target); })[0];
    if (it) gsap.to(it, { opacity: 1, y: 0, duration: 0.3, overwrite: true });
  });
  var filters = $('#galleryFilters');
  if (filters) filters.addEventListener('click', function () { setTimeout(function () { gsap.set('#galleryGrid .gallery__item', { opacity: 1, y: 0 }); }, 0); });

  /* ---------- titres : les mots montent un à un ---------- */
  function splitWords(el) {
    if (el.getAttribute('data-split')) return [];
    var words = [];
    var nodes = Array.prototype.slice.call(el.childNodes);
    var frag = document.createDocumentFragment();
    function wrap(content) {
      var w = document.createElement('span'); w.className = 'tw';
      var i = document.createElement('span'); i.className = 'tw__i';
      if (typeof content === 'string') i.textContent = content; else i.appendChild(content);
      w.appendChild(i); frag.appendChild(w); words.push(i);
    }
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        // espaces normaux seulement : l'espace insécable (« commencer ? ») garde les mots ensemble
        n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
          if (!part) return;
          if (/^[ \t\n\r]+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else wrap(part);
        });
      } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
      else frag.appendChild(n);
    });
    el.textContent = '';
    el.appendChild(frag);
    el.setAttribute('data-split', '1');
    return words;
  }
  var titles = $$('.section-title, .page-hero__title').filter(function (el) { return !el.closest('.hero') && el.textContent.trim(); });
  titles.forEach(function (el) {
    var vh = window.innerHeight;
    if (window.__ptArrive && el.getBoundingClientRect().top < vh) return;
    var words = splitWords(el);
    if (!words.length) return;
    gsap.set(words, { yPercent: 115, rotate: 3, opacity: 0 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: function () { gsap.to(words, { yPercent: 0, rotate: 0, opacity: 1, duration: 0.95, ease: 'power3.out', stagger: 0.07, delay: 0.1 }); }
    });
  });
  // un titre réécrit après coup (changement d'onglet…) reste simplement visible

  // Recalcul une fois les images et polices chargées
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  window.TorraisMotion = { lenis: lenis };
})();
