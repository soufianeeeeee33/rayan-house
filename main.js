/* ==========================================================
   Rayan House : comportements de la page
   En-tête, menu, apparitions, bouton flottant, barre de réservation rapide,
   formulaire (disponibilités, prix, envoi : Supabase, service de formulaire ou WhatsApp).
   Langue : root.lang est réglé par i18n.js ; T('français', 'English').
   ========================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var DATA = window.RAYAN || {};
  var PRIX_MAD = DATA.prixNuitMAD || 2200;
  var PRIX_EUR = DATA.prixNuitEUR || 210;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function EN() { return root.lang === 'en'; }
  function T(fr, en) { return EN() ? en : fr; }
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Boutons à lettres (From Uiverse.io by doniaskima - https://uiverse.io/doniaskima/happy-turtle-32)
     La face blanche (.btn-shine) garde le vrai texte ; les lettres animées sont une copie
     masquée aux lecteurs d'écran, refaite à chaque changement de texte (langue, « Envoi… »). ---------- */
  var SEL_B53 = '.bouton, .langue, .menu-toggle, .cal__nav button';
  function lettrer(btn) {
    if (btn.classList.contains('b53')) return;
    var label = btn.querySelector(':scope > .btn-shine');
    if (!label) return;
    btn.classList.add('b53');
    var ico = btn.querySelector(':scope > svg');
    var box = document.createElement('span');
    box.className = 'b53__lettres';
    box.setAttribute('aria-hidden', 'true');
    btn.appendChild(box);
    var remplir = function () {
      if (ico && !label.querySelector('svg')) label.insertBefore(ico.cloneNode(true), label.firstChild);
      var mots = label.textContent.trim().split(/\s+/);
      var n = mots.join(' ').length;
      var pas = n > 1 ? Math.min(0.1, 0.5 / (n - 1)) : 0;
      var i = 0;
      box.textContent = '';
      mots.forEach(function (mot, k) {
        if (k) {
          var esp = document.createElement('span');
          esp.className = 'b53__espace'; esp.textContent = ' ';
          box.appendChild(esp); i++;
        }
        var m = document.createElement('span');
        m.className = 'b53__mot';
        Array.from(mot).forEach(function (c) {
          var s = document.createElement('span');
          s.textContent = c;
          if (i % 2) s.className = 'b53--bas';
          s.style.setProperty('--d', (i * pas).toFixed(3) + 's');
          m.appendChild(s); i++;
        });
        box.appendChild(m);
      });
    };
    remplir();
    new MutationObserver(remplir).observe(label, { childList: true, characterData: true, subtree: true });
  }
  function lettrerTout() { document.querySelectorAll(SEL_B53).forEach(lettrer); }
  lettrerTout();
  new MutationObserver(lettrerTout).observe(document.body, { childList: true, subtree: true });

  /* ---------- En-tête : léger filet après le haut de page ---------- */
  var entete = $('entete');
  function surDefilement() { if (entete) entete.classList.toggle('is-solide', window.scrollY > 10); }
  window.addEventListener('scroll', surDefilement, { passive: true });
  surDefilement();

  /* ---------- Menu plein écran (mobile) ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var menu = $('menu');
  if (toggle && menu) {
    var ouvrir = function (oui) {
      toggle.setAttribute('aria-expanded', String(oui));
      (toggle.querySelector('.btn-shine') || toggle).textContent = oui ? T('Fermer', 'Close') : 'Menu';
      menu.hidden = !oui;
      document.body.classList.toggle('menu-ouvert', oui);
      if (oui) { var a = menu.querySelector('a'); if (a) a.focus(); }
    };
    toggle.addEventListener('click', function () { ouvrir(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) ouvrir(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { ouvrir(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 980 && !menu.hidden) ouvrir(false); });
    document.addEventListener('rh:langue', function () {
      (toggle.querySelector('.btn-shine') || toggle).textContent = toggle.getAttribute('aria-expanded') === 'true' ? T('Fermer', 'Close') : 'Menu';
    });
  }

  /* ---------- Apparitions au défilement ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !calme) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Bouton flottant : après le hero, caché pendant la réservation ---------- */
  var flottant = $('resa-flottant');
  var hero = document.querySelector('.hero');
  var sectionResa = $('reserver');
  if (flottant && hero && sectionResa && 'IntersectionObserver' in window) {
    var heroVu = true, resaVue = false;
    var maj = function () { flottant.classList.toggle('is-visible', !heroVu && !resaVue); };
    new IntersectionObserver(function (e) { heroVu = e[0].isIntersecting; maj(); }, { rootMargin: '0px 0px -30% 0px' }).observe(hero);
    new IntersectionObserver(function (e) { resaVue = e[0].isIntersecting; maj(); }, { threshold: 0.1 }).observe(sectionResa);
  } else if (flottant) {
    flottant.classList.add('is-visible');
  }

  /* ==========================================================
     Réservation (version précédente : calendrier des disponibilités)
     La villa se loue en entier : une nuit prise = villa indisponible.
     ========================================================== */
  var form = $('resa');
  var cal = $('calendrier');
  if (!form || !cal) return;
  var inArrivee = $('f-arrivee'), inDepart = $('f-depart'), inPers = $('f-personnes'), inHeure = $('f-heure');
  var inNom = $('f-nom'), inTel = $('f-tel'), inMail = $('f-email'), inMsg = $('f-message'), inAccord = $('f-accord');
  var resume = $('resume-dates'), totalBox = $('resa-total'), statut = $('resa-statut'), bouton = $('resa-envoi');
  var pArrivee = $('p-arrivee'), pDepart = $('p-depart'), pPers = $('p-personnes'), pilule = $('pilule');

  /* ---------- Dates ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function nightsBetween(a, b) { return Math.round((b - a) / 86400000); }
  var FMT = {
    fr: { long: new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
          mois: new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }), court: new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }), nb: new Intl.NumberFormat('fr-FR') },
    en: { long: new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
          mois: new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }), court: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), nb: new Intl.NumberFormat('en-GB') }
  };
  function L() { return EN() ? 'en' : 'fr'; }
  function dateLongue(d) { return FMT[L()].long.format(d); }
  function nombre(n) { return FMT[L()].nb.format(n); }
  var JOURS_FR = [['L', 'lundi'], ['M', 'mardi'], ['M', 'mercredi'], ['J', 'jeudi'], ['V', 'vendredi'], ['S', 'samedi'], ['D', 'dimanche']];
  var JOURS_EN = [['M', 'Monday'], ['T', 'Tuesday'], ['W', 'Wednesday'], ['T', 'Thursday'], ['F', 'Friday'], ['S', 'Saturday'], ['S', 'Sunday']];

  /* ---------- Nuits déjà prises (villa entière) ---------- */
  var pris = {};
  function construirePris(liste) {
    pris = {};
    (liste || []).forEach(function (r) {
      var du = r.du || r.arrivee, au = r.au || r.depart;
      if (!du || !au) return;
      for (var d = parse(du); d < parse(au); d = addDays(d, 1)) pris[iso(d)] = true;
    });
  }
  construirePris(DATA.reservations);
  function nuitPrise(s) { return !!pris[s]; }
  function plageLibre(a, b) { for (var d = new Date(a); d < b; d = addDays(d, 1)) if (nuitPrise(iso(d))) return false; return true; }

  /* ---------- Supabase (chargé seulement s'il est configuré) ---------- */
  var SB = DATA.supabase || {};
  var base = null, enAttente = [];
  function quandBase(fn) { if (base || !(SB.url && SB.cleAnon)) fn(); else enAttente.push(fn); }
  function chargerBase() {
    if (!base) return;
    base.rpc('nuits_prises').then(function (r) { if (!r.error && r.data) { construirePris(r.data); render(false); } });
    base.from('chambres').select('prix').eq('id', 1).maybeSingle().then(function (r) {
      if (!r.error && r.data && r.data.prix !== null) { PRIX_MAD = Number(r.data.prix); majTotal(); }
    });
  }
  if (SB.url && SB.cleAnon) {
    var initBase = function () {
      if (window.supabase && window.supabase.createClient) base = window.supabase.createClient(SB.url, SB.cleAnon);
      enAttente.splice(0).forEach(function (fn) { fn(); });
      chargerBase();
    };
    if (window.supabase && window.supabase.createClient) initBase();
    else {
      var sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      sc.onload = initBase; sc.onerror = initBase;
      document.head.appendChild(sc);
    }
  }

  /* ---------- Calendrier ---------- */
  var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var premierMois = new Date(today.getFullYear(), today.getMonth(), 1);
  var dernierMois = new Date(today.getFullYear(), today.getMonth() + 18, 1);
  var vue = new Date(premierMois);
  var debut = null, fin = null;
  var focusDate = new Date(today);
  var mq = window.matchMedia('(min-width: 768px)');

  function etat(d) {
    var s = iso(d);
    var passe = d < today;
    var prise = nuitPrise(s);
    var possible;
    if (passe) possible = false;
    else if (debut && !fin && d > debut) possible = plageLibre(debut, d); // choix du départ
    else possible = !prise;                                              // choix de l'arrivée
    return { passe: passe, prise: prise, possible: possible };
  }

  function render(garderFocus) {
    var n = mq.matches ? 2 : 1;
    var html = '<div class="cal__nav">' +
      '<button type="button" data-nav="-1"' + (vue <= premierMois ? ' disabled' : '') + '><span class="btn-shine">' + T('Mois précédent', 'Previous month') + '</span></button>' +
      '<button type="button" data-nav="1"' + (vue >= dernierMois ? ' disabled' : '') + '><span class="btn-shine">' + T('Mois suivant', 'Next month') + '</span></button>' +
      '</div><div class="cal__mois-wrap">';
    for (var m = 0; m < 2; m++) {
      var mois = new Date(vue.getFullYear(), vue.getMonth() + m, 1);
      var idTitre = 'cal-mois-' + m;
      html += '<div class="cal__mois"' + (m >= n ? ' aria-hidden="true"' : '') + '>' +
        '<p class="cal__nom" id="' + idTitre + '">' + FMT[L()].mois.format(mois) + '</p>' +
        '<table role="grid" aria-labelledby="' + idTitre + '"><thead><tr>';
      (EN() ? JOURS_EN : JOURS_FR).forEach(function (j) { html += '<th scope="col"><abbr title="' + j[1] + '">' + j[0] + '</abbr></th>'; });
      html += '</tr></thead><tbody><tr>';
      var decal = (mois.getDay() + 6) % 7; // lundi = 0
      for (var i = 0; i < decal; i++) html += '<td></td>';
      var nbJours = new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate();
      for (var j = 1; j <= nbJours; j++) {
        var d = new Date(mois.getFullYear(), mois.getMonth(), j);
        var s = iso(d), e = etat(d);
        var cls = ['cal__jour'], info = '';
        if (e.prise && !e.passe) { cls.push('is-pris'); info = T(', complet', ', fully booked'); }
        if (iso(today) === s) cls.push('is-aujourdhui');
        if (debut && s === iso(debut)) { cls.push('is-debut'); info += T(', arrivée', ', check-in'); }
        if (fin && s === iso(fin)) { cls.push('is-fin'); info += T(', départ', ', check-out'); }
        if (debut && fin && d > debut && d < fin) cls.push('is-dedans');
        var focusable = m < n && s === iso(focusDate);
        html += '<td><button type="button" class="' + cls.join(' ') + '" data-date="' + s + '"' +
          ' tabindex="' + (focusable ? '0' : '-1') + '"' +
          (e.possible ? '' : ' aria-disabled="true"') +
          ((debut && s === iso(debut)) || (fin && s === iso(fin)) ? ' aria-pressed="true"' : '') +
          ' aria-label="' + dateLongue(d) + info + (e.possible ? '' : T(', indisponible', ', unavailable')) + '">' + j + '</button></td>';
        if ((decal + j) % 7 === 0 && j < nbJours) html += '</tr><tr>';
      }
      html += '</tr></tbody></table></div>';
    }
    cal.innerHTML = html + '</div>';
    if (garderFocus) { var b = cal.querySelector('[data-date="' + iso(focusDate) + '"]'); if (b) b.focus(); }
  }

  function moisVisibles() { return mq.matches ? 2 : 1; }
  function allerA(d) {
    if (d < today) d = new Date(today);
    focusDate = d;
    var fenetreFin = new Date(vue.getFullYear(), vue.getMonth() + moisVisibles(), 1);
    if (d < vue || d >= fenetreFin) {
      var cible = d >= vue ? new Date(d.getFullYear(), d.getMonth() - moisVisibles() + 1, 1) : new Date(d.getFullYear(), d.getMonth(), 1);
      vue = cible < premierMois ? new Date(premierMois) : cible;
    }
    render(true);
  }
  function choisir(d) {
    if (!debut || fin) { debut = d; fin = null; }
    else if (d <= debut) { debut = d; }
    else { fin = d; }
    focusDate = d;
    majChamps();
    render(true);
  }
  function majChamps() {
    inArrivee.value = debut ? iso(debut) : '';
    inDepart.value = fin ? iso(fin) : '';
    var affA = $('aff-arrivee'), affD = $('aff-depart');
    if (affA) affA.textContent = debut ? FMT[L()].court.format(debut) : T('Choisir', 'Choose');
    if (affD) affD.textContent = fin ? FMT[L()].court.format(fin) : T('Choisir', 'Choose');
    if (!debut) resume.textContent = T('Aucune date choisie.', 'No dates selected.');
    else if (!fin) resume.textContent = T('Arrivée le ', 'Check-in on ') + dateLongue(debut) + T('. Choisissez maintenant le jour de départ.', '. Now choose your check-out day.');
    else {
      var n = nightsBetween(debut, fin);
      resume.textContent = T('Du ', 'From ') + dateLongue(debut) + T(' au ', ' to ') + dateLongue(fin) + ', ' + n + (n > 1 ? T(' nuits.', ' nights.') : T(' nuit.', ' night.'));
      $('err-dates').hidden = true;
    }
    majTotal();
  }
  function majTotal() {
    if (!debut || !fin) {
      totalBox.innerHTML = '<p class="resa__vide">' + T('Choisissez vos dates dans le calendrier pour voir le total.', 'Choose your dates in the calendar to see the total.') + '</p>';
      return;
    }
    var n = nightsBetween(debut, fin);
    var euros = EN() ? '€' + nombre(n * PRIX_EUR) : nombre(n * PRIX_EUR) + ' €';
    var ligne = function (a, b) { return '<p><span>' + a + '</span><i></i><b>' + b + '</b></p>'; };
    totalBox.innerHTML = '<div class="resa__detail">' +
      ligne(n + (n > 1 ? T(' nuits', ' nights') : T(' nuit', ' night')) + ' × ' + nombre(PRIX_MAD) + ' MAD', nombre(n * PRIX_MAD) + ' MAD') +
      ligne(T('Soit environ', 'About'), euros) +
      ligne(T('Taxe de séjour, en plus', 'Tourist tax, extra'), T('env. 1 € / pers. / nuit', 'approx. €1 / person / night')) +
      '</div><p class="resa__grandtotal"><span>' + T('Total', 'Total') + '</span><strong>' + nombre(n * PRIX_MAD) + ' MAD</strong></p>';
  }

  /* Lignes « Arrivée » / « Départ » de la carte : mènent au calendrier */
  document.querySelectorAll('[data-vers-cal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var zone = $('resa-dates') || cal;
      zone.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
      var j = cal.querySelector('.cal__jour[tabindex="0"]');
      if (j) j.focus({ preventScroll: true });
    });
  });

  cal.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-nav]');
    if (nav) {
      vue = new Date(vue.getFullYear(), vue.getMonth() + (+nav.getAttribute('data-nav')), 1);
      if (vue < premierMois) vue = new Date(premierMois);
      focusDate = new Date(Math.max(vue, today));
      render(false);
      return;
    }
    var b = e.target.closest('.cal__jour');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    choisir(parse(b.getAttribute('data-date')));
  });
  cal.addEventListener('keydown', function (e) {
    var b = e.target.closest('.cal__jour');
    if (!b) return;
    var d = parse(b.getAttribute('data-date'));
    var pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (pas[e.key] !== undefined) { e.preventDefault(); allerA(addDays(d, pas[e.key])); }
    else if (e.key === 'Home') { e.preventDefault(); allerA(addDays(d, -((d.getDay() + 6) % 7))); }
    else if (e.key === 'End') { e.preventDefault(); allerA(addDays(d, 6 - ((d.getDay() + 6) % 7))); }
    else if (e.key === 'PageUp') { e.preventDefault(); allerA(new Date(d.getFullYear(), d.getMonth() - 1, d.getDate())); }
    else if (e.key === 'PageDown') { e.preventDefault(); allerA(new Date(d.getFullYear(), d.getMonth() + 1, d.getDate())); }
  });
  if (mq.addEventListener) mq.addEventListener('change', function () { render(false); });
  render(false);
  majChamps();
  document.addEventListener('rh:langue', function () { render(false); majChamps(); });

  /* ---------- Barre rapide du hero : remplit le calendrier et descend jusqu'à lui ---------- */
  var auj = iso(today);
  if (pArrivee && pDepart) {
    pArrivee.min = auj;
    pArrivee.addEventListener('change', function () {
      if (pArrivee.value) { var lendemain = iso(addDays(parse(pArrivee.value), 1)); pDepart.min = lendemain; if (pDepart.value && pDepart.value <= pArrivee.value) pDepart.value = lendemain; }
    });
    pDepart.min = iso(addDays(today, 1));
  }
  if (pilule) {
    pilule.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = pArrivee.value, b = pDepart.value;
      if (a && a >= auj && !nuitPrise(a)) {
        debut = parse(a); fin = null;
        if (b && b > a && plageLibre(parse(a), parse(b))) fin = parse(b);
        focusDate = new Date(debut);
        vue = new Date(debut.getFullYear(), debut.getMonth(), 1);
      }
      if (pPers.value) inPers.value = pPers.value;
      majChamps(); render(false);
      var zone = debut && fin ? document.querySelector('.carte-resa') : $('resa-dates');
      (zone || $('reserver')).scrollIntoView({ behavior: calme ? 'auto' : 'smooth' });
      setTimeout(function () {
        var cible = debut && fin ? inNom : cal.querySelector('[tabindex="0"]');
        if (cible) cible.focus({ preventScroll: true });
      }, calme ? 0 : 600);
    });
  }

  /* ---------- Validation et envoi ---------- */
  function marquer(champ, idErreur, ok) {
    var err = $(idErreur);
    if (champ) {
      champ.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (ok) champ.removeAttribute('aria-describedby'); else champ.setAttribute('aria-describedby', idErreur);
    }
    err.hidden = ok;
    return ok;
  }
  [['f-nom', 'err-nom'], ['f-tel', 'err-tel'], ['f-email', 'err-email'], ['f-personnes', 'err-personnes']].forEach(function (p) {
    $(p[0]).addEventListener('input', function () {
      if (this.getAttribute('aria-invalid') === 'true') { this.setAttribute('aria-invalid', 'false'); $(p[1]).hidden = true; }
    });
  });

  function texteWhatsApp(d) {
    var a = parse(d.arrivee), b = parse(d.depart), n = d.nuits;
    if (EN()) return 'Hello, I would like to book Rayan House (whole villa).\n' +
      'Check-in: ' + dateLongue(a) + '\nCheck-out: ' + dateLongue(b) + ' (' + n + ' night' + (n > 1 ? 's' : '') + ')\n' +
      'Guests: ' + d.personnes + '\nName: ' + d.nom + '\nPhone: ' + d.telephone +
      (d.email ? '\nEmail: ' + d.email : '') + (d.heure ? '\nExpected arrival: ' + d.heure : '') + (d.message ? '\n\n' + d.message : '');
    return 'Bonjour, je souhaite réserver Rayan House (villa entière).\n' +
      'Arrivée : ' + dateLongue(a) + '\nDépart : ' + dateLongue(b) + ' (' + n + ' nuit' + (n > 1 ? 's' : '') + ')\n' +
      'Personnes : ' + d.personnes + '\nNom : ' + d.nom + '\nTéléphone : ' + d.telephone +
      (d.email ? '\nE-mail : ' + d.email : '') + (d.heure ? '\nArrivée prévue : ' + d.heure : '') + (d.message ? '\n\n' + d.message : '');
  }
  function lienWhatsApp(d) {
    return 'https://wa.me/' + ((DATA.envoi || {}).whatsapp || '212628592600') + '?text=' + encodeURIComponent(texteWhatsApp(d));
  }
  function occupe(oui) {
    bouton.disabled = oui;
    (bouton.querySelector('.btn-shine') || bouton).textContent = oui ? T('Envoi…', 'Sending…') : T('Envoyer ma demande', 'Send my request');
  }
  function apresSucces() { form.reset(); inPers.value = 2; debut = fin = null; majChamps(); render(false); }
  function merci(d, avecWhatsApp) {
    statut.textContent = T('Merci ' + d.nom + ', votre demande est bien enregistrée. Nous vous recontactons pour confirmer la réservation.',
      'Thank you ' + d.nom + ', your request has been received. We will get back to you to confirm your booking.');
    if (avecWhatsApp) {
      var a = document.createElement('a');
      a.className = 'bouton';
      a.href = lienWhatsApp(d); a.target = '_blank'; a.rel = 'noopener';
      var s = document.createElement('span'); s.className = 'btn-shine';
      s.textContent = T('Prévenir aussi sur WhatsApp', 'Also notify us on WhatsApp');
      a.appendChild(s);
      statut.appendChild(document.createElement('br'));
      statut.appendChild(a);
    }
    apresSucces();
  }
  var ERR_ENVOI = function () { return T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.'); };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statut.textContent = '';
    var piege = form.querySelector('[name="site_web"]');
    if (piege && piege.value) { statut.textContent = T('Merci, votre demande est envoyée.', 'Thank you, your request has been sent.'); return; }

    var okDates = marquer(null, 'err-dates', !!(debut && fin));
    var okPers = marquer(inPers, 'err-personnes', parseInt(inPers.value, 10) >= 1);
    var okNom = marquer(inNom, 'err-nom', inNom.value.trim().length > 1);
    var okTel = marquer(inTel, 'err-tel', inTel.value.replace(/\D/g, '').length >= 6);
    var okMail = marquer(inMail, 'err-email', !inMail.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inMail.value.trim()));
    var okAccord = marquer(inAccord, 'err-accord', inAccord.checked);
    if (!(okDates && okPers && okNom && okTel && okMail && okAccord)) {
      if (!okDates) { var b = cal.querySelector('[tabindex="0"]'); if (b) b.focus(); }
      else if (!okPers) inPers.focus();
      else if (!okNom) inNom.focus();
      else if (!okTel) inTel.focus();
      else if (!okMail) inMail.focus();
      else inAccord.focus();
      return;
    }

    var d = {
      arrivee: iso(debut), depart: iso(fin), nuits: nightsBetween(debut, fin),
      personnes: parseInt(inPers.value, 10),
      nom: inNom.value.trim(), telephone: inTel.value.trim(), email: inMail.value.trim(),
      heure: inHeure.value, message: inMsg.value.trim()
    };
    var envoi = DATA.envoi || {};

    /* 1. Supabase */
    if (SB.url && SB.cleAnon) {
      occupe(true);
      quandBase(function () {
        if (!base) { statut.textContent = ERR_ENVOI(); occupe(false); return; }
        base.rpc('creer_demande', {
          p_chambre: null, p_arrivee: d.arrivee, p_depart: d.depart, p_personnes: d.personnes,
          p_nom: d.nom, p_telephone: d.telephone, p_email: d.email || null, p_heure: d.heure || null, p_message: d.message || null
        }).then(function (r) {
          if (r.error) throw r.error;
          merci(d, !!envoi.whatsapp);
        }).catch(function (err) {
          var m = (err && err.message) || '';
          if (m.indexOf('INDISPONIBLE') > -1) {
            statut.textContent = T('Ces dates viennent d\'être réservées. Choisissez d\'autres dates.', 'These dates have just been booked. Please choose other dates.');
            chargerBase();
          } else if (m.indexOf('TROP_DE_DEMANDES') > -1) {
            statut.textContent = T('Nous avons déjà reçu plusieurs demandes de votre part aujourd\'hui. Nous revenons vers vous.', 'We have already received several requests from you today. We will get back to you.');
          } else if (m.indexOf('_INVALIDE') > -1 || m.indexOf('SEJOUR_TROP_LONG') > -1) {
            statut.textContent = T('Une information semble incorrecte. Vérifiez le formulaire (séjour de 60 nuits au maximum).', 'Some information looks incorrect. Please check the form (maximum stay: 60 nights).');
          } else {
            statut.textContent = ERR_ENVOI();
          }
        }).then(function () { occupe(false); });
      });
      return;
    }

    /* 2. Service de formulaire */
    if (envoi.endpoint) {
      occupe(true);
      fetch(envoi.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); merci(d, false); })
        .catch(function () { statut.textContent = ERR_ENVOI(); })
        .then(function () { occupe(false); });
      return;
    }

    /* 3. WhatsApp */
    window.open(lienWhatsApp(d), '_blank', 'noopener');
    statut.textContent = T('WhatsApp s\'ouvre avec votre demande. Il ne reste qu\'à l\'envoyer.', 'WhatsApp opens with your request. Just press send.');
  });

  /* ==========================================================
     Avis : le voyageur raconte son séjour.
     Avec Supabase : enregistré « en attente », publié par l'hôte depuis admin.html.
     Sans backend : envoyé à l'hôte par WhatsApp. Rien n'est publié automatiquement.
     ========================================================== */
  var avisForm = $('avis-form');
  if (avisForm) {
    var aPrenom = $('a-prenom'), aPays = $('a-pays'), aNote = $('a-note'), aMois = $('a-mois'), aTexte = $('a-texte'), aAccord = $('a-accord');
    var aErreur = $('avis-erreur'), aStatut = $('avis-statut'), aBouton = $('avis-envoi'), aListe = $('avis-liste');

    var aErr = function (msg, champ) {
      aErreur.textContent = msg; aErreur.hidden = false;
      if (champ) { champ.setAttribute('aria-invalid', 'true'); champ.focus(); }
      return false;
    };
    avisForm.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid');
      aErreur.hidden = true;
    });
    var aValider = function () {
      if (aPrenom.value.trim().length < 2) return aErr(T('Indiquez votre prénom.', 'Please enter your first name.'), aPrenom);
      if (!aNote.value) return aErr(T('Choisissez une note sur 10.', 'Please choose a score out of 10.'), aNote);
      if (aMois.value.trim().length < 3) return aErr(T('Indiquez le mois de votre séjour.', 'Please enter the month of your stay.'), aMois);
      if (aTexte.value.trim().length < 10) return aErr(T('Écrivez quelques mots sur votre séjour.', 'Please write a few words about your stay.'), aTexte);
      if (!aAccord.checked) return aErr(T('Cochez la case pour accepter la publication.', 'Please tick the box to accept publication.'), aAccord);
      aErreur.hidden = true;
      avisForm.querySelectorAll('[aria-invalid]').forEach(function (c) { c.removeAttribute('aria-invalid'); });
      return true;
    };
    var aOccupe = function (oui) {
      aBouton.disabled = oui;
      (aBouton.querySelector('.btn-shine') || aBouton).textContent = oui ? T('Envoi…', 'Sending…') : T('Envoyer mon avis', 'Send my review');
    };

    avisForm.addEventListener('submit', function (e) {
      e.preventDefault();
      aStatut.textContent = '';
      var piegeAvis = avisForm.querySelector('[name="site_web"]');
      if (piegeAvis && piegeAvis.value) { aStatut.textContent = T('Merci pour votre avis.', 'Thank you for your review.'); return; }
      if (!aValider()) return;
      var v = {
        prenom: aPrenom.value.trim(), pays: aPays.value.trim(), note: parseInt(aNote.value, 10),
        mois: aMois.value.trim(), texte: aTexte.value.trim()
      };
      var merciAvis = T('Merci ' + v.prenom + ' ! Votre avis sera publié après vérification.', 'Thank you ' + v.prenom + '! Your review will be published once checked.');

      /* 1. Supabase : avis enregistré en attente de vérification */
      if (SB.url && SB.cleAnon) {
        aOccupe(true);
        quandBase(function () {
          if (!base) { aErr(T('L\'envoi n\'a pas abouti. Réessayez dans un instant.', 'Sending failed. Please try again in a moment.')); aOccupe(false); return; }
          base.rpc('creer_avis', { p_prenom: v.prenom, p_pays: v.pays || null, p_note: v.note, p_mois: v.mois, p_texte: v.texte })
            .then(function (r) { if (r.error) throw r.error; aStatut.textContent = merciAvis; avisForm.reset(); })
            .catch(function (err) {
              var m = (err && err.message) || '';
              if (m.indexOf('TROP_DE_AVIS') > -1) aErr(T('Nous avons déjà reçu votre avis. Merci !', 'We have already received your review. Thank you!'));
              else aErr(T('L\'envoi n\'a pas abouti. Réessayez dans un instant.', 'Sending failed. Please try again in a moment.'));
            })
            .then(function () { aOccupe(false); });
        });
        return;
      }

      /* 2. Sans backend : l'avis part chez l'hôte par WhatsApp */
      var texte = T('Mon avis sur Rayan House\n', 'My review of Rayan House\n') +
        T('Prénom : ', 'First name: ') + v.prenom + (v.pays ? ' (' + v.pays + ')' : '') + '\n' +
        T('Note : ', 'Score: ') + v.note + '/10\n' +
        T('Séjour : ', 'Stay: ') + v.mois + '\n\n' + v.texte + '\n\n' +
        T('J\'accepte que cet avis soit publié sur le site avec mon prénom.', 'I agree that this review may be published on the website with my first name.');
      window.open('https://wa.me/' + ((DATA.envoi || {}).whatsapp || '212628592600') + '?text=' + encodeURIComponent(texte), '_blank', 'noopener');
      aStatut.textContent = T('WhatsApp s\'ouvre avec votre avis : il ne reste qu\'à l\'envoyer. Merci !', 'WhatsApp opens with your review: just press send. Thank you!');
    });

    /* Note moyenne de la carte : calculée à partir des avis affichés */
    var majMoyenne = function () {
      var notes = [].map.call(aListe.querySelectorAll('.avis__note strong'), function (s) { return parseFloat(s.textContent.replace(',', '.')); })
        .filter(function (n) { return !isNaN(n); });
      var moy = $('avis-moyenne'), nb = $('avis-nombre'), det = $('avis-detail');
      if (!notes.length || !moy) return;
      var m = notes.reduce(function (s, n) { return s + n; }, 0) / notes.length;
      moy.textContent = (Math.round(m * 10) / 10).toLocaleString(EN() ? 'en-GB' : 'fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      nb.textContent = notes.length + (notes.length > 1 ? T(' avis', ' reviews') : T(' avis', ' review'));
      var compte = {};
      notes.forEach(function (n) { var k = Math.floor(n); compte[k] = (compte[k] || 0) + 1; });
      det.innerHTML = Object.keys(compte).sort(function (x, y) { return y - x; }).map(function (k) {
        return '<p><span>' + k + ' / 10</span><i></i><b>' + compte[k] + (compte[k] > 1 ? T(' avis', ' reviews') : T(' avis', ' review')) + '</b></p>';
      }).join('');
    };
    majMoyenne();
    document.addEventListener('rh:langue', majMoyenne);

    /* Avis publiés par l'hôte (Supabase) : ajoutés à la liste, texte inséré sans interprétation HTML */
    var afficherAvis = function (liste) {
      (liste || []).forEach(function (a) {
        var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
        var li = el('li', 'avis__carte avis__carte--nouveau');
        var tete = el('div', 'avis__tete');
        var av = el('span', 'avis__avatar', (a.prenom || '?').charAt(0).toUpperCase()); av.setAttribute('aria-hidden', 'true');
        var auteur = el('p', 'avis__auteur', a.prenom + ' · ');
        auteur.appendChild(el('span', null, (a.pays ? a.pays + ' · ' : '') + a.mois));
        var note = el('p', 'avis__note');
        note.appendChild(el('strong', null, String(a.note))); note.appendChild(document.createTextNode(' / 10'));
        tete.appendChild(av); tete.appendChild(auteur); tete.appendChild(note);
        var bq = el('blockquote', 'avis__texte'); bq.appendChild(el('p', null, a.texte));
        li.appendChild(tete); li.appendChild(bq);
        aListe.insertBefore(li, aListe.firstChild);
      });
      majMoyenne();
    };
    if (SB.url && SB.cleAnon) {
      quandBase(function () {
        if (base) base.rpc('avis_publies').then(function (r) { if (!r.error && r.data) afficherAvis(r.data); });
      });
    }
  }
})();
