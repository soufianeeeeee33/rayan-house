/* Rayan House : menu mobile, animation d'ouverture, calendrier et formulaire de réservation */
(function () {
  'use strict';
  var root = document.documentElement;
  var DATA = window.RAYAN || { chambres: [], reservations: [], envoi: {}, devise: 'MAD' };

  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Langue (gérée par i18n.js) : T('texte FR', 'English text') */
  function EN() { return root.lang === 'en'; }
  function T(fr, en) { return EN() ? en : fr; }

  /* ======================================================
     1. Ouverture : démarre quand la photo du hero est prête
     ====================================================== */
  // L'animation d'ouverture est en CSS pur (styles.css) : elle n'attend pas ce script.
  var heroImg = document.querySelector('.hero__media img');
  root.classList.add('is-ready');

  /* ======================================================
     2. Découpage des titres en mots, du pied de page en lettres
     ====================================================== */
  function decouperMots(el) {
    var i = 0;
    var mots = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = mots.map(function (m) {
      return '<span class="m" aria-hidden="true"><span style="--i:' + (i++) + '">' + m + '</span></span>';
    }).join(' ');
  }
  if (!calme) document.querySelectorAll('[data-split]').forEach(decouperMots);
  // Changement de langue (i18n.js a remis le texte brut) : on redécoupe les titres en mots
  document.addEventListener('rh:langue', function () {
    if (!calme) document.querySelectorAll('[data-split]').forEach(decouperMots);
  });

  var nomPied = document.querySelector('[data-lettres]');
  if (nomPied && !calme) {
    nomPied.innerHTML = nomPied.textContent.split('').map(function (c, i) {
      return c === ' ' ? ' ' : '<span class="l" style="--i:' + i + '">' + c + '</span>';
    }).join('');
  }

  /* ======================================================
     3. Apparitions au défilement
     ====================================================== */
  var cibles = document.querySelectorAll('[data-split], [data-reveal], [data-lettres], .panneau');
  if ('IntersectionObserver' in window && !calme) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    cibles.forEach(function (el) { io.observe(el); });
  } else {
    cibles.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ======================================================
     4. Effets liés au défilement : hero, parallaxe, en-tête, journée
     ====================================================== */
  var header = document.getElementById('entete');
  var hero = document.querySelector('.hero');
  var heroContenu = document.querySelector('.hero__contenu');
  var parallaxes = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var journee = document.getElementById('journee');
  var piste = document.querySelector('.journee__piste');
  var barre = document.querySelector('.journee__progression');
  var chemin = document.querySelector('.trajet__chemin');
  var mqPiste = window.matchMedia('(min-width: 768px)');
  var enAttente = false;

  if (chemin) {
    var longueur = chemin.getTotalLength();
    chemin.style.strokeDasharray = longueur;
    chemin.style.strokeDashoffset = calme ? 0 : longueur;
  }

  function surDefilement() {
    enAttente = false;
    var y = window.scrollY;
    var vh = window.innerHeight;

    // En-tête : transparent sur le hero, fond plein ensuite (reste visible pour garder « Réserver » à portée)
    if (header) header.classList.toggle('is-solid', y > 40);

    if (calme) return;

    // Hero : la photo descend plus lentement que la page, le texte s'efface
    if (hero && y < vh * 1.2) {
      heroImg.style.translate = '0 ' + (y * 0.28) + 'px';
      if (heroContenu) {
        heroContenu.style.transform = 'translateY(' + (y * -0.12) + 'px)';
        heroContenu.style.opacity = String(Math.max(0, 1 - y / (vh * 0.7)));
      }
    }

    // Parallaxe douce des photos
    parallaxes.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var centre = (r.top + r.height / 2 - vh / 2);
      img.style.translate = '0 ' + (centre * parseFloat(img.getAttribute('data-parallax'))) + 'px';
    });

    // Journée : la piste défile à l'horizontale pendant que la section est épinglée
    if (journee && piste && mqPiste.matches) {
      var r2 = journee.getBoundingClientRect();
      var total = journee.offsetHeight - vh;
      var p = Math.min(1, Math.max(0, -r2.top / total));
      var dist = piste.scrollWidth - window.innerWidth;
      piste.style.transform = 'translate3d(' + (-p * dist) + 'px,0,0)';
      if (barre) barre.style.setProperty('--p', p.toFixed(4));
      if (chemin) {
        // le chemin se dessine pendant le passage du panneau « plage »
        var t = Math.min(1, Math.max(0, (p - 0.3) / 0.35));
        chemin.style.strokeDashoffset = longueur * (1 - t);
      }
    } else if (piste) {
      piste.style.transform = '';
      if (chemin) {
        var rc = chemin.getBoundingClientRect();
        var t2 = Math.min(1, Math.max(0, (vh - rc.top) / (vh * 0.5)));
        chemin.style.strokeDashoffset = longueur * (1 - t2);
      }
    }
  }
  function demander() {
    if (!enAttente) { enAttente = true; requestAnimationFrame(surDefilement); }
  }
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  surDefilement();

  /* ======================================================
     Bouton flottant « Réserver » : après le hero, hors de la section réservation
     ====================================================== */
  var flottant = document.getElementById('resa-flottant');
  var sectionResa = document.getElementById('reserver');
  if (flottant && hero && sectionResa && 'IntersectionObserver' in window) {
    var heroVisible = true, resaVisible = false;
    var majFlottant = function () { flottant.classList.toggle('is-visible', !heroVisible && !resaVisible); };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; majFlottant(); }, { rootMargin: '0px 0px -40% 0px' }).observe(hero);
    new IntersectionObserver(function (e) { resaVisible = e[0].isIntersecting; majFlottant(); }, { threshold: 0.15 }).observe(sectionResa);
  } else if (flottant) {
    flottant.classList.add('is-visible');
  }

  /* ======================================================
     5. Menu plein écran
     ====================================================== */
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? T('Fermer', 'Close') : 'Menu';
      menu.hidden = !open;
      document.body.classList.toggle('menu-ouvert', open);
      if (open) {
        requestAnimationFrame(function () { menu.classList.add('is-open'); });
        var first = menu.querySelector('a');
        if (first) first.focus();
      } else {
        menu.classList.remove('is-open');
      }
    };
    document.addEventListener('rh:langue', function () {
      toggle.textContent = toggle.getAttribute('aria-expanded') === 'true' ? T('Fermer', 'Close') : 'Menu';
    });
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960 && !menu.hidden) setOpen(false);
    });
  }

  /* ======================================================
     Outils dates et prix
     ====================================================== */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function nightsBetween(a, b) { return Math.round((b - a) / 86400000); }
  var FMT = {
    fr: { long: new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
          mois: new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }), nb: new Intl.NumberFormat('fr-FR') },
    en: { long: new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
          mois: new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }), nb: new Intl.NumberFormat('en-GB') }
  };
  var fmtLong = { format: function (d) { return FMT[EN() ? 'en' : 'fr'].long.format(d); } };
  var fmtMois = { format: function (d) { return FMT[EN() ? 'en' : 'fr'].mois.format(d); } };
  function money(n) {
    return FMT[EN() ? 'en' : 'fr'].nb.format(n) + ' ' + (DATA.devise || 'MAD');
  }
  function chambre(id) {
    for (var i = 0; i < DATA.chambres.length; i++) if (String(DATA.chambres[i].id) === String(id)) return DATA.chambres[i];
    return null;
  }

  /* Prix dans la liste des chambres */
  function appliquerPrix() {
    document.querySelectorAll('[data-prix]').forEach(function (el) {
      var c = chambre(el.getAttribute('data-prix'));
      if (c && typeof c.prix === 'number') el.textContent = money(c.prix);
    });
  }
  appliquerPrix();

  /* Nuits déjà prises, par chambre (data.js, puis remplacées par la base si Supabase est branché) */
  var pris = {};
  function construirePris(reservations) {
    pris = {};
    DATA.chambres.forEach(function (c) { pris[c.id] = {}; });
    (reservations || []).forEach(function (r) {
      if (!pris[r.chambre]) pris[r.chambre] = {};
      for (var d = parse(r.du); d < parse(r.au); d = addDays(d, 1)) pris[r.chambre][iso(d)] = true;
    });
  }
  construirePris(DATA.reservations);

  /* Client Supabase (optionnel) : actif dès que l'URL et la clé publique sont renseignées dans data.js.
     La bibliothèque n'est téléchargée que dans ce cas. */
  var SB = DATA.supabase || {};
  var base = null;
  var baseCallbacks = [];
  function quandBasePrete(fn) { if (base) fn(); else baseCallbacks.push(fn); }
  if (SB.url && SB.cleAnon) {
    var initBase = function () {
      base = window.supabase.createClient(SB.url, SB.cleAnon);
      baseCallbacks.splice(0).forEach(function (fn) { fn(); });
    };
    if (window.supabase && window.supabase.createClient) initBase();
    else {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = initBase;
      s.onerror = function () { baseCallbacks.splice(0).forEach(function (fn) { fn(); }); }; // base reste null
      document.head.appendChild(s);
    }
  }
  function nuitPrise(dateIso, idChambre) {
    if (idChambre) return !!(pris[idChambre] && pris[idChambre][dateIso]);
    // « Peu importe » : complet seulement si toutes les chambres sont prises
    var ids = Object.keys(pris);
    if (!ids.length) return false;
    return ids.every(function (id) { return pris[id][dateIso]; });
  }

  /* ======================================================
     Calendrier
     ====================================================== */
  var cal = document.getElementById('calendrier');
  var form = document.getElementById('resa');
  if (!cal || !form) return;

  var selChambre = document.getElementById('f-chambre');
  var inArrivee = document.getElementById('f-arrivee');
  var inDepart = document.getElementById('f-depart');
  var resume = document.getElementById('resume-dates');
  var totalBox = document.getElementById('resa-total');
  var statut = document.getElementById('resa-statut');

  var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var premierMois = new Date(today.getFullYear(), today.getMonth(), 1);
  var dernierMois = new Date(today.getFullYear(), today.getMonth() + 18, 1);
  var vue = new Date(premierMois);
  var debut = null, fin = null;
  var focusDate = new Date(today);
  var JOURS_FR = [['L', 'lundi'], ['M', 'mardi'], ['M', 'mercredi'], ['J', 'jeudi'], ['V', 'vendredi'], ['S', 'samedi'], ['D', 'dimanche']];
  var JOURS_EN = [['M', 'Monday'], ['T', 'Tuesday'], ['W', 'Wednesday'], ['T', 'Thursday'], ['F', 'Friday'], ['S', 'Saturday'], ['S', 'Sunday']];
  var mq = window.matchMedia('(min-width: 768px)');

  function plageLibre(a, b) { // nuits de a à b-1
    var c = selChambre.value;
    for (var d = new Date(a); d < b; d = addDays(d, 1)) if (nuitPrise(iso(d), c)) return false;
    return true;
  }

  function etat(d) {
    var s = iso(d), c = selChambre.value;
    var passe = d < today;
    var prise = nuitPrise(s, c);
    var possible;
    if (passe) possible = false;
    else if (debut && !fin && d > debut) possible = plageLibre(debut, d); // choix du départ
    else possible = !prise;                                              // choix de l'arrivée
    return { passe: passe, prise: prise, possible: possible };
  }

  function render(garderFocus) {
    var n = mq.matches ? 2 : 1;
    var html = '<div class="cal__nav">' +
      '<button type="button" data-nav="-1"' + (vue <= premierMois ? ' disabled' : '') + '>' + T('Mois précédent', 'Previous month') + '</button>' +
      '<button type="button" data-nav="1"' + (vue >= dernierMois ? ' disabled' : '') + '>' + T('Mois suivant', 'Next month') + '</button>' +
      '</div><div class="cal__mois-wrap">';

    for (var m = 0; m < 2; m++) {
      var mois = new Date(vue.getFullYear(), vue.getMonth() + m, 1);
      var idTitre = 'cal-mois-' + m;
      html += '<div class="cal__mois"' + (m >= n ? ' aria-hidden="true"' : '') + '>' +
        '<p class="cal__nom" id="' + idTitre + '">' + fmtMois.format(mois) + '</p>' +
        '<table role="grid" aria-labelledby="' + idTitre + '"><thead><tr>';
      (EN() ? JOURS_EN : JOURS_FR).forEach(function (j) { html += '<th scope="col"><abbr title="' + j[1] + '">' + j[0] + '</abbr></th>'; });
      html += '</tr></thead><tbody><tr>';
      var decal = (mois.getDay() + 6) % 7; // lundi = 0
      for (var i = 0; i < decal; i++) html += '<td></td>';
      var nbJours = new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate();
      for (var j = 1; j <= nbJours; j++) {
        var d = new Date(mois.getFullYear(), mois.getMonth(), j);
        var s = iso(d), e = etat(d);
        var cls = ['cal__jour'];
        var info = '';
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
          ' aria-label="' + fmtLong.format(d) + info + (e.possible ? '' : T(', indisponible', ', unavailable')) + '">' + j + '</button></td>';
        if ((decal + j) % 7 === 0 && j < nbJours) html += '</tr><tr>';
      }
      html += '</tr></tbody></table></div>';
    }
    html += '</div>';
    cal.innerHTML = html;

    if (garderFocus) {
      var b = cal.querySelector('[data-date="' + iso(focusDate) + '"]');
      if (b) b.focus();
    }
  }

  function moisVisibles() { return mq.matches ? 2 : 1; }
  function dansVue(d) {
    var a = vue, b = new Date(vue.getFullYear(), vue.getMonth() + moisVisibles(), 1);
    return d >= a && d < b;
  }
  function allerA(d) {
    if (d < today) d = new Date(today);
    focusDate = d;
    if (!dansVue(d)) {
      var cible = new Date(d.getFullYear(), d.getMonth(), 1);
      if (d >= vue) cible = new Date(d.getFullYear(), d.getMonth() - moisVisibles() + 1, 1);
      if (cible < premierMois) cible = new Date(premierMois);
      vue = cible;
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
    if (!debut) resume.textContent = T('Aucune date choisie.', 'No dates selected.');
    else if (!fin) resume.textContent = T('Arrivée le ', 'Check-in on ') + fmtLong.format(debut) + T('. Choisissez maintenant le jour de départ.', '. Now choose your check-out day.');
    else {
      var n = nightsBetween(debut, fin);
      resume.textContent = T('Du ', 'From ') + fmtLong.format(debut) + T(' au ', ' to ') + fmtLong.format(fin) + ', ' + n + (n > 1 ? T(' nuits.', ' nights.') : T(' nuit.', ' night.'));
      document.getElementById('err-dates').hidden = true;
    }
    majTotal();
  }

  function majTotal() {
    if (!debut || !fin) { totalBox.innerHTML = ''; return; }
    var n = nightsBetween(debut, fin);
    var c = chambre(selChambre.value);
    var lignes = '';
    if (!c) {
      lignes = '<dt>' + T('Prix', 'Price') + '</dt><dd>' + T('selon la chambre attribuée', 'depends on the room assigned') + '</dd>';
    } else if (typeof c.prix !== 'number') {
      lignes = '<dt>' + T('Prix par nuit', 'Price per night') + '</dt><dd>[À COMPLÉTER]</dd>';
    } else {
      lignes = '<dt>' + n + (n > 1 ? T(' nuits', ' nights') : T(' nuit', ' night')) + ' × ' + money(c.prix) + '</dt><dd>' + money(n * c.prix) + '</dd>';
    }
    lignes += '<dt>' + T('Taxe de séjour, en plus', 'Tourist tax, extra') + '</dt><dd>' + T('env. 1,01 à 1,02 € / pers. / nuit', 'approx. €1.01–1.02 / person / night') + '</dd>';
    totalBox.innerHTML = '<dl>' + lignes + '</dl>';
  }

  cal.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-nav]');
    if (nav) {
      var pas = +nav.getAttribute('data-nav');
      vue = new Date(vue.getFullYear(), vue.getMonth() + pas, 1);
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
    var map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (map[e.key] !== undefined) { e.preventDefault(); allerA(addDays(d, map[e.key])); }
    else if (e.key === 'Home') { e.preventDefault(); allerA(addDays(d, -((d.getDay() + 6) % 7))); }
    else if (e.key === 'End') { e.preventDefault(); allerA(addDays(d, 6 - ((d.getDay() + 6) % 7))); }
    else if (e.key === 'PageUp') { e.preventDefault(); allerA(new Date(d.getFullYear(), d.getMonth() - 1, d.getDate())); }
    else if (e.key === 'PageDown') { e.preventDefault(); allerA(new Date(d.getFullYear(), d.getMonth() + 1, d.getDate())); }
  });

  selChambre.addEventListener('change', function () {
    // Si les dates choisies ne sont plus libres pour cette chambre, on recommence
    if (debut && (nuitPrise(iso(debut), selChambre.value) || (fin && !plageLibre(debut, fin)))) {
      debut = fin = null;
      majChamps();
      resume.textContent = T('Ces dates ne sont pas libres pour cette chambre. Choisissez d\'autres dates.', 'These dates are not available for this room. Please choose other dates.');
    }
    majTotal();
    render(false);
  });

  if (mq.addEventListener) mq.addEventListener('change', function () { render(false); });
  render(false);
  // Changement de langue : calendrier, résumé des dates et total dans la nouvelle langue
  document.addEventListener('rh:langue', function () { render(false); majChamps(); });

  /* Tarifs et nuits occupées depuis la base (remplacent ceux de data.js) */
  function chargerBase() {
    quandBasePrete(function () {
      if (!base) return;
      Promise.all([
        base.from('chambres').select('id, nom, prix').order('id'),
        base.rpc('nuits_prises')
      ]).then(function (res) {
        var ch = res[0], np = res[1];
        if (!ch.error && ch.data && ch.data.length) {
          DATA.chambres = ch.data.map(function (c) {
            return { id: c.id, nom: c.nom, prix: c.prix === null ? null : Number(c.prix) };
          });
          appliquerPrix();
        }
        if (!np.error && np.data) {
          construirePris(np.data.map(function (r) { return { chambre: r.chambre_id, du: r.arrivee, au: r.depart }; }));
        }
        majTotal();
        render(false);
      }).catch(function () { /* hors ligne : on garde data.js */ });
    });
  }
  if (SB.url && SB.cleAnon) chargerBase();

  /* Boutons « Choisir » de la liste des chambres */
  document.querySelectorAll('[data-chambre]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      selChambre.value = btn.getAttribute('data-chambre');
      selChambre.dispatchEvent(new Event('change'));
      document.getElementById('reserver').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      selChambre.focus({ preventScroll: true });
    });
  });

  /* ======================================================
     Validation et envoi
     ====================================================== */
  function marquer(champ, idErreur, ok) {
    var err = document.getElementById(idErreur);
    if (champ) {
      champ.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (ok) champ.removeAttribute('aria-describedby'); else champ.setAttribute('aria-describedby', idErreur);
    }
    err.hidden = ok;
    return ok;
  }

  ['f-nom', 'f-tel', 'f-email'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      if (this.getAttribute('aria-invalid') === 'true') {
        this.setAttribute('aria-invalid', 'false');
        document.getElementById('err-' + id.slice(2)).hidden = true;
      }
    });
  });

  function texteWhatsApp(d) {
    var a = parse(d.arrivee), b = parse(d.depart);
    if (EN()) return 'Hello, I would like to book at Rayan House.\n' +
      'Room: ' + d.chambre + '\n' +
      'Check-in: ' + fmtLong.format(a) + '\n' +
      'Check-out: ' + fmtLong.format(b) + ' (' + d.nuits + ' night' + (d.nuits > 1 ? 's' : '') + ')\n' +
      'Guests: ' + d.personnes + '\n' +
      'Name: ' + d.nom + '\nPhone: ' + d.telephone +
      (d.email ? '\nEmail: ' + d.email : '') +
      (d.heure_arrivee ? '\nExpected arrival: ' + d.heure_arrivee : '') +
      (d.message ? '\n\n' + d.message : '');
    return 'Bonjour, je souhaite réserver à Rayan House.\n' +
      'Chambre : ' + d.chambre + '\n' +
      'Arrivée : ' + fmtLong.format(a) + '\n' +
      'Départ : ' + fmtLong.format(b) + ' (' + d.nuits + ' nuit' + (d.nuits > 1 ? 's' : '') + ')\n' +
      'Personnes : ' + d.personnes + '\n' +
      'Nom : ' + d.nom + '\nTéléphone : ' + d.telephone +
      (d.email ? '\nE-mail : ' + d.email : '') +
      (d.heure_arrivee ? '\nArrivée prévue : ' + d.heure_arrivee : '') +
      (d.message ? '\n\n' + d.message : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statut.textContent = '';
    var nom = document.getElementById('f-nom');
    var tel = document.getElementById('f-tel');
    var mail = document.getElementById('f-email');
    var accord = document.getElementById('f-accord');

    var okDates = marquer(null, 'err-dates', !!(debut && fin));
    var okNom = marquer(nom, 'err-nom', nom.value.trim().length > 1);
    var okTel = marquer(tel, 'err-tel', tel.value.replace(/\D/g, '').length >= 6);
    var okMail = marquer(mail, 'err-email', !mail.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()));
    var okAccord = marquer(accord, 'err-accord', accord.checked);

    if (!(okDates && okNom && okTel && okMail && okAccord)) {
      if (!okDates) { var b = cal.querySelector('[tabindex="0"]'); if (b) b.focus(); }
      else if (!okNom) nom.focus();
      else if (!okTel) tel.focus();
      else if (!okMail) mail.focus();
      else accord.focus();
      return;
    }

    var c = chambre(selChambre.value);
    var demande = {
      chambre: selChambre.options[selChambre.selectedIndex].text,
      arrivee: iso(debut),
      depart: iso(fin),
      nuits: nightsBetween(debut, fin),
      personnes: document.getElementById('f-personnes').value,
      nom: nom.value.trim(),
      telephone: tel.value.trim(),
      email: mail.value.trim(),
      heure_arrivee: document.getElementById('f-heure').value,
      message: document.getElementById('f-message').value.trim()
    };

    var envoi = DATA.envoi || {};
    var bouton = form.querySelector('.resa__envoi');
    var texteBouton = bouton.querySelector('span') || bouton;
    function occupe(oui) {
      bouton.disabled = oui;
      texteBouton.textContent = oui ? T('Envoi…', 'Sending…') : T('Envoyer ma demande', 'Send my request');
    }
    function apresSucces() {
      form.reset(); debut = fin = null; majChamps(); render(false);
    }

    // Piège à robots : champ invisible pour les humains
    var piege = form.querySelector('[name="site_web"]');
    if (piege && piege.value) { statut.textContent = T('Merci, votre demande est envoyée.', 'Thank you, your request has been sent.'); return; }

    /* 1. Backend Supabase */
    if (SB.url && SB.cleAnon) {
      occupe(true);
      quandBasePrete(function () {
        if (!base) {
          statut.textContent = T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.');
          occupe(false);
          return;
        }
        base.rpc('creer_demande', {
          p_chambre: c ? Number(c.id) : null,
          p_arrivee: demande.arrivee,
          p_depart: demande.depart,
          p_personnes: Number(demande.personnes),
          p_nom: demande.nom,
          p_telephone: demande.telephone,
          p_email: demande.email || null,
          p_heure: demande.heure_arrivee || null,
          p_message: demande.message || null
        }).then(function (r) {
          if (r.error) throw r.error;
          statut.textContent = T('Merci ' + demande.nom + ', votre demande est bien enregistrée. Nous vous recontactons pour confirmer la réservation.', 'Thank you ' + demande.nom + ', your request has been received. We will get back to you to confirm your booking.');
          // Bouton pour prévenir aussi l'hôte sur WhatsApp (utile tant que l'e-mail d'alerte n'est pas installé)
          if (envoi.whatsapp) {
            var lienWa = document.createElement('a');
            lienWa.className = 'btn resa__wa';
            lienWa.href = 'https://wa.me/' + envoi.whatsapp + '?text=' + encodeURIComponent(texteWhatsApp(demande));
            lienWa.target = '_blank';
            lienWa.rel = 'noopener';
            lienWa.innerHTML = T('<span>Prévenir aussi sur WhatsApp</span><span class="sr-only"> (nouvel onglet)</span>', '<span>Also notify us on WhatsApp</span><span class="sr-only"> (new tab)</span>');
            statut.appendChild(document.createElement('br'));
            statut.appendChild(lienWa);
          }
          apresSucces();
        }).catch(function (err) {
          var m = (err && err.message) || '';
          if (m.indexOf('INDISPONIBLE') > -1) {
            statut.textContent = T('Ces dates viennent d\'être réservées pour cette chambre. Choisissez d\'autres dates, ou « Peu importe ».', 'These dates have just been booked for this room. Please choose other dates, or "Any room".');
            chargerBase();
          } else if (m.indexOf('TROP_DE_DEMANDES') > -1) {
            statut.textContent = T('Nous avons déjà reçu plusieurs demandes de votre part aujourd\'hui. Nous revenons vers vous.', 'We have already received several requests from you today. We will get back to you.');
          } else if (m.indexOf('_INVALIDE') > -1 || m.indexOf('SEJOUR_TROP_LONG') > -1) {
            statut.textContent = T('Une information semble incorrecte (dates, nom ou téléphone). Vérifiez le formulaire. Séjour de 60 nuits au maximum.', 'Some information looks incorrect (dates, name or phone). Please check the form. Maximum stay: 60 nights.');
          } else {
            statut.textContent = T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.');
          }
        }).then(function () { occupe(false); });
      });
      return;
    }

    /* 2. Service de formulaire (Formspree, Web3Forms…) */
    if (envoi.endpoint) {
      occupe(true);
      fetch(envoi.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(demande)
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        statut.textContent = T('Merci ' + demande.nom + ', votre demande est envoyée. Nous vous recontactons pour confirmer la réservation.', 'Thank you ' + demande.nom + ', your request has been sent. We will get back to you to confirm your booking.');
        apresSucces();
      }).catch(function () {
        statut.textContent = T('L\'envoi n\'a pas abouti. Vérifiez votre connexion et réessayez.', 'Sending failed. Please check your connection and try again.');
      }).then(function () { occupe(false); });
      return;
    }

    /* 3. WhatsApp */
    if (envoi.whatsapp) {
      window.open('https://wa.me/' + envoi.whatsapp + '?text=' + encodeURIComponent(texteWhatsApp(demande)), '_blank', 'noopener');
      statut.textContent = T('WhatsApp s\'ouvre avec votre demande. Il ne reste qu\'à l\'envoyer.', 'WhatsApp opens with your request. Just press send.');
      return;
    }

    statut.textContent = 'Votre demande est prête, mais l\'envoi n\'est pas encore activé sur ce site. [À COMPLÉTER : réglage d\'envoi dans data.js]';
  });
})();
