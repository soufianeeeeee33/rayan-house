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
      toggle.textContent = oui ? T('Fermer', 'Close') : 'Menu';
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
      toggle.textContent = toggle.getAttribute('aria-expanded') === 'true' ? T('Fermer', 'Close') : 'Menu';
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
     Réservation
     ========================================================== */
  var form = $('resa');
  if (!form) return;
  var inArrivee = $('b-arrivee'), inDepart = $('b-depart'), inPers = $('b-personnes');
  var inNom = $('b-nom'), inTel = $('b-tel'), inMail = $('b-email'), inMsg = $('b-message'), inAccord = $('b-accord');
  var boxErreur = $('resa-erreur'), boxTotal = $('resa-total'), statut = $('resa-statut'), bouton = $('resa-envoi');
  var pArrivee = $('p-arrivee'), pDepart = $('p-depart'), pPers = $('p-personnes'), pilule = $('pilule');

  /* Dates */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function plusJours(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function nuits(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function dateLongue(s) {
    return new Intl.DateTimeFormat(EN() ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parse(s));
  }
  function nombre(n) { return new Intl.NumberFormat(EN() ? 'en-GB' : 'fr-FR').format(n); }
  var aujourdhui = iso(new Date());

  /* Dates minimales : pas de date passée, départ au moins le lendemain de l'arrivée */
  function bornes(arr, dep) {
    arr.min = aujourdhui;
    dep.min = arr.value ? plusJours(arr.value, 1) : plusJours(aujourdhui, 1);
    if (arr.value && dep.value && dep.value <= arr.value) dep.value = plusJours(arr.value, 1);
  }
  [[pArrivee, pDepart], [inArrivee, inDepart]].forEach(function (paire) {
    if (!paire[0] || !paire[1]) return;
    bornes(paire[0], paire[1]);
    paire[0].addEventListener('change', function () { bornes(paire[0], paire[1]); if (paire[0] === inArrivee) majTotal(); });
    paire[1].addEventListener('change', function () { if (paire[1] === inDepart) majTotal(); });
  });
  inPers.addEventListener('input', majTotal);

  /* Nuits déjà prises (villa entière) : data.js, puis la base si Supabase est branché */
  var prises = [];
  function chargerPrises(liste) {
    prises = (liste || []).map(function (r) { return { du: r.du || r.arrivee, au: r.au || r.depart }; });
    majTotal();
  }
  chargerPrises(DATA.reservations);
  function chevauche(a, b) {
    return prises.some(function (p) { return a < p.au && p.du < b; });
  }

  /* Client Supabase (chargé seulement s'il est configuré) */
  var SB = DATA.supabase || {};
  var base = null, enAttente = [];
  function quandBase(fn) { if (base || !(SB.url && SB.cleAnon)) fn(); else enAttente.push(fn); }
  if (SB.url && SB.cleAnon) {
    var initBase = function () {
      if (window.supabase && window.supabase.createClient) base = window.supabase.createClient(SB.url, SB.cleAnon);
      enAttente.splice(0).forEach(function (fn) { fn(); });
      if (base) {
        base.rpc('nuits_prises').then(function (r) { if (!r.error && r.data) chargerPrises(r.data); });
        // prix de la villa modifiable depuis l'espace hôte (admin.html > Tarifs)
        base.from('chambres').select('prix').eq('id', 1).maybeSingle().then(function (r) {
          if (!r.error && r.data && r.data.prix !== null) { PRIX_MAD = Number(r.data.prix); majTotal(); }
        });
      }
    };
    if (window.supabase && window.supabase.createClient) initBase();
    else {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = initBase; s.onerror = initBase;
      document.head.appendChild(s);
    }
  }

  /* Prix estimé */
  function majTotal() {
    var a = inArrivee.value, b = inDepart.value;
    if (!a || !b || b <= a) { boxTotal.innerHTML = ''; return; }
    var n = nuits(a, b);
    var pers = Math.max(1, parseInt(inPers.value, 10) || 1);
    var lignes = '<dt>' + n + ' × ' + nombre(PRIX_MAD) + ' MAD</dt><dd>' + nombre(n * PRIX_MAD) + ' MAD</dd>' +
      '<dt>' + T('Soit environ', 'About') + '</dt><dd>' + (EN() ? '€' + nombre(n * PRIX_EUR) : nombre(n * PRIX_EUR) + ' €') + '</dd>' +
      '<dt>' + T('Taxe de séjour, en plus', 'Tourist tax, extra') + '</dt><dd>' +
      T('env. 1,01 à 1,02 € / pers. / nuit', 'approx. €1.01–1.02 / person / night') + '</dd>';
    var dispo = chevauche(a, b)
      ? '<p class="resa__indispo">' + T('Ces dates sont déjà réservées. Choisissez d\'autres dates.', 'These dates are already booked. Please choose other dates.') + '</p>'
      : '';
    boxTotal.innerHTML = '<dl>' + lignes + '</dl>' + dispo +
      '<p class="resa__resume">' + T('Du ', 'From ') + dateLongue(a) + T(' au ', ' to ') + dateLongue(b) + ' · ' +
      n + (n > 1 ? T(' nuits', ' nights') : T(' nuit', ' night')) + ' · ' + pers + ' ' + (pers > 1 ? T('personnes', 'guests') : T('personne', 'guest')) + '</p>';
  }
  document.addEventListener('rh:langue', function () { majTotal(); boxErreur.hidden = true; });

  /* Barre rapide du hero : préremplit le formulaire et descend jusqu'à lui */
  if (pilule) {
    pilule.addEventListener('submit', function (e) {
      e.preventDefault();
      if (pArrivee.value) inArrivee.value = pArrivee.value;
      if (pDepart.value) inDepart.value = pDepart.value;
      if (pPers.value) inPers.value = pPers.value;
      bornes(inArrivee, inDepart);
      majTotal();
      sectionResa.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' });
      setTimeout(function () { (inArrivee.value && inDepart.value ? inNom : inArrivee).focus({ preventScroll: true }); }, calme ? 0 : 600);
    });
  }

  /* Validation */
  function erreur(msg, champ) {
    boxErreur.textContent = msg;
    boxErreur.hidden = false;
    if (champ) { champ.setAttribute('aria-invalid', 'true'); champ.focus(); }
    return false;
  }
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid');
    boxErreur.hidden = true;
  });
  function valider() {
    var a = inArrivee.value, b = inDepart.value;
    if (!a) return erreur(T('Choisissez une date d\'arrivée.', 'Please choose a check-in date.'), inArrivee);
    if (!b || b <= a) return erreur(T('Choisissez une date de départ après l\'arrivée.', 'Please choose a check-out date after check-in.'), inDepart);
    if (a < aujourdhui) return erreur(T('La date d\'arrivée est déjà passée.', 'The check-in date is in the past.'), inArrivee);
    if (chevauche(a, b)) return erreur(T('Ces dates sont déjà réservées. Choisissez d\'autres dates.', 'These dates are already booked. Please choose other dates.'), inArrivee);
    if (!(parseInt(inPers.value, 10) >= 1)) return erreur(T('Indiquez le nombre de personnes.', 'Please enter the number of guests.'), inPers);
    if (inNom.value.trim().length < 2) return erreur(T('Indiquez votre nom.', 'Please enter your name.'), inNom);
    if (inTel.value.replace(/\D/g, '').length < 6) return erreur(T('Indiquez un numéro pour vous joindre.', 'Please enter a number where we can reach you.'), inTel);
    if (inMail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inMail.value.trim())) return erreur(T('Cette adresse e-mail semble incomplète.', 'This email address looks incomplete.'), inMail);
    if (!inAccord.checked) return erreur(T('Cochez la case pour continuer.', 'Please tick the box to continue.'), inAccord);
    boxErreur.hidden = true;
    return true;
  }

  function texteWhatsApp(d) {
    var n = nuits(d.arrivee, d.depart);
    if (EN()) return 'Hello, I would like to book Rayan House (whole villa).\n' +
      'Check-in: ' + dateLongue(d.arrivee) + '\nCheck-out: ' + dateLongue(d.depart) + ' (' + n + ' night' + (n > 1 ? 's' : '') + ')\n' +
      'Guests: ' + d.personnes + '\nName: ' + d.nom + '\nPhone: ' + d.telephone +
      (d.email ? '\nEmail: ' + d.email : '') + (d.message ? '\n\n' + d.message : '');
    return 'Bonjour, je souhaite réserver Rayan House (villa entière).\n' +
      'Arrivée : ' + dateLongue(d.arrivee) + '\nDépart : ' + dateLongue(d.depart) + ' (' + n + ' nuit' + (n > 1 ? 's' : '') + ')\n' +
      'Personnes : ' + d.personnes + '\nNom : ' + d.nom + '\nTéléphone : ' + d.telephone +
      (d.email ? '\nE-mail : ' + d.email : '') + (d.message ? '\n\n' + d.message : '');
  }
  function lienWhatsApp(d) {
    return 'https://wa.me/' + ((DATA.envoi || {}).whatsapp || '212682094620') + '?text=' + encodeURIComponent(texteWhatsApp(d));
  }
  function occupe(oui) {
    bouton.disabled = oui;
    (bouton.querySelector('.btn-shine') || bouton).textContent = oui ? T('Envoi…', 'Sending…') : T('Envoyer ma demande', 'Send my request');
  }
  function merci(d, avecWhatsApp) {
    statut.textContent = T('Merci ' + d.nom + ', votre demande est bien enregistrée. Nous vous recontactons pour confirmer la réservation.',
      'Thank you ' + d.nom + ', your request has been received. We will get back to you to confirm your booking.');
    if (avecWhatsApp) {
      var a = document.createElement('a');
      a.className = 'bouton';
      a.href = lienWhatsApp(d); a.target = '_blank'; a.rel = 'noopener';
      var s = document.createElement('span');
      s.className = 'btn-shine';
      s.textContent = T('Prévenir aussi sur WhatsApp', 'Also notify us on WhatsApp');
      a.appendChild(s);
      statut.appendChild(document.createElement('br'));
      statut.appendChild(a);
    }
    form.reset(); inPers.value = 2; boxTotal.innerHTML = '';
    bornes(inArrivee, inDepart);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statut.textContent = '';
    var piege = form.querySelector('[name="site_web"]');
    if (piege && piege.value) { statut.textContent = T('Merci, votre demande est envoyée.', 'Thank you, your request has been sent.'); return; }
    if (!valider()) return;

    var d = {
      arrivee: inArrivee.value, depart: inDepart.value,
      personnes: parseInt(inPers.value, 10),
      nom: inNom.value.trim(), telephone: inTel.value.trim(),
      email: inMail.value.trim(), message: inMsg.value.trim()
    };
    var envoi = DATA.envoi || {};

    /* 1. Supabase */
    if (SB.url && SB.cleAnon) {
      occupe(true);
      quandBase(function () {
        if (!base) { statut.textContent = T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.'); occupe(false); return; }
        base.rpc('creer_demande', {
          p_chambre: null, p_arrivee: d.arrivee, p_depart: d.depart, p_personnes: d.personnes,
          p_nom: d.nom, p_telephone: d.telephone, p_email: d.email || null, p_heure: null, p_message: d.message || null
        }).then(function (r) {
          if (r.error) throw r.error;
          merci(d, !!envoi.whatsapp);
        }).catch(function (err) {
          var m = (err && err.message) || '';
          if (m.indexOf('INDISPONIBLE') > -1) {
            erreur(T('Ces dates viennent d\'être réservées. Choisissez d\'autres dates.', 'These dates have just been booked. Please choose other dates.'), inArrivee);
            base.rpc('nuits_prises').then(function (r) { if (!r.error && r.data) chargerPrises(r.data); });
          } else if (m.indexOf('TROP_DE_DEMANDES') > -1) {
            erreur(T('Nous avons déjà reçu plusieurs demandes de votre part aujourd\'hui. Nous revenons vers vous.', 'We have already received several requests from you today. We will get back to you.'));
          } else if (m.indexOf('_INVALIDE') > -1 || m.indexOf('SEJOUR_TROP_LONG') > -1) {
            erreur(T('Une information semble incorrecte. Vérifiez le formulaire (séjour de 60 nuits au maximum).', 'Some information looks incorrect. Please check the form (maximum stay: 60 nights).'));
          } else {
            erreur(T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.'));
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
        .catch(function () { erreur(T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.')); })
        .then(function () { occupe(false); });
      return;
    }

    /* 3. WhatsApp */
    window.open(lienWhatsApp(d), '_blank', 'noopener');
    statut.textContent = T('WhatsApp s\'ouvre avec votre demande. Il ne reste qu\'à l\'envoyer.', 'WhatsApp opens with your request. Just press send.');
  });
})();
