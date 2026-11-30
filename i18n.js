/* ==========================================================
   Rayan House : version anglaise de la page (bouton FR / EN)
   Le français est écrit dans index.html ; ce fichier contient l'anglais.
   Chaque ligne : [sélecteur CSS, ce qu'on remplace, texte(s) anglais dans l'ordre de la page]
   « html » = contenu de l'élément ; sinon nom de l'attribut (alt, aria-label, title).
   Choix de la langue : ?lang=en dans l'adresse, sinon le dernier choix du visiteur,
   sinon la langue du téléphone (français → FR, toute autre langue → EN).
   ========================================================== */
(function () {
  'use strict';
  var root = document.documentElement;

  var WA = 'https://wa.me/212682094620';
  var TEL_EN = '+212 682 094 620';

  var EN = [
    ['.skip', 'html', 'Skip to content'],
    ['.nav', 'aria-label', 'Main navigation'],
    ['.nav__list a', 'html', ['The house', 'A day here', 'Rooms', 'Getting here']],
    ['.header-cta .btn-shine', 'html', 'Book'],
    ['.menu nav', 'aria-label', 'Mobile menu'],
    ['.menu__list a', 'html', ['The house', 'A day here', 'Rooms', 'Getting here', 'Practical info']],
    ['.menu > .btn .btn-shine', 'html', 'Book my room'],

    // Hero
    ['.hero__sr', 'html', ', guesthouse in Tamraght'],
    ['.hero__accroche', 'html', 'Your break in Tamraght'],
    ['.hero__phrase', 'html', 'Six rooms, a rooftop terrace and breakfast included, close to Imourane beach.'],
    ['.hero__bas .btn-shine', 'html', 'Book my room'],
    ['.hero__photo-info', 'html', 'The rooftop terrace of the house'],

    // La maison
    ['.maison__declaration', 'html', 'Six rooms between Agadir and Taghazout. Breakfast in the morning. Then, the ocean. Back home, the rooftop terrace.'],
    ['#maison-titre', 'html', 'The house'],
    ['.maison__lien .btn-shine', 'html', 'See the rooms'],
    ['.maison__grande img', 'alt', 'The common room: bench seating, a large plant, table and chairs under wicker lamps.'],
    ['.bande', 'aria-label', 'Photos of the house'],
    ['.bande img', 'alt', [
      'The entrance of the house, framed by terracotta potted plants.',
      'The dining room: table set with ceramic bowls, woven chairs and plants.',
      'Terracotta potted plants against a stone wall.',
      'The rooftop terrace: red rug, embroidered cushions, poufs and plants in the sun.',
      'White staircase with wooden steps and two plants on the landing.']],
    ['.maison__atouts li', 'html', ['Breakfast included', 'Rooftop terrace', 'Free Wi-Fi and parking']],
    ['.rh-carte__titre', 'html', 'Breakfast<br>included'],
    ['.rh-carte__desc', 'html', 'Served every morning,<br>from 8:00 to 10:30.'],

    // Une journée
    ['.journee__titre', 'html', 'A day at Rayan House'],
    ['.panneau--matin img', 'alt', 'Table set with painted ceramic bowls and plates.'],
    ['.panneau--matin h3', 'html', 'In the morning'],
    ['.panneau--matin .panneau__grand', 'html', '8:00 – 10:30'],
    ['.panneau--matin .panneau__texte > p:last-child', 'html', 'Continental breakfast included.'],
    ['.panneau--mer h3', 'html', 'Then, the beach'],
    ['.trajet', 'aria-label', 'From Rayan House to Imourane beach: about a 15-minute walk.'],
    ['.trajet__point', 'html', ['Rayan House', 'Imourane beach']],
    ['.panneau--mer .panneau__grand', 'html', '≈ 15 min on foot'],
    ['.panneau--mer .panneau__texte > p:last-child', 'html', 'Devil’s Rock, the surf spot, is about 1.3 km away.'],
    ['.panneau--toit img', 'alt', 'The rooftop terrace with red embroidered cushions, poufs and plants.'],
    ['.panneau--toit h3', 'html', 'Back home'],
    ['.panneau--toit .panneau__grand', 'html', 'The rooftop terrace'],
    ['.panneau--toit .panneau__texte > p:last-child', 'html', 'Poufs, low tables and cushions, in the open air.'],

    // Chambres
    ['#chambres-titre', 'html', 'Six rooms for two'],
    ['.chambres__chapo', 'html', 'All soundproofed, with Wi-Fi and daily housekeeping.'],
    ['.defile', 'aria-label', 'Photos of the rooms and bathrooms'],
    ['.defile__piste img:not([aria-hidden])', 'alt', [
      'Room with a large bed and embroidered cushions.',
      'Room with two single beds and a wooden headboard.',
      'Bed under a headboard of colourful wooden planks.',
      'Light wood storage corner in a room.',
      'Double ceramic washbasin and wooden mirror.']],
    ['.rooms__nom', 'html', ['Standard <small>courtyard view · 13 m²</small>', 'Deluxe', 'Comfort', 'Basic', 'Comfort', 'Comfort']],
    ['.rooms__lit', 'html', ['Bedding [À COMPLÉTER]', '1 queen-size bed', '1 king-size bed or 2 large single beds',
      '1 king-size bed or 2 single beds', '1 king-size bed or 2 single beds', '1 king-size bed or 2 single beds']],
    ['.rooms__choix', 'html', [1, 2, 3, 4, 5, 6].map(function (n) { return 'Choose<span class="sr-only"> room ' + n + '</span>'; })],
    ['.rooms__note', 'html', 'Price per night, for two people.'],
    ['.lieux__piste span', 'html', ['Tamraght', 'Imourane Beach', 'Devil’s Rock', 'Taghazout', 'Agadir',
      'Tamraght', 'Imourane Beach', 'Devil’s Rock', 'Taghazout', 'Agadir']],

    // Accès
    ['#acces-titre', 'html', 'Where to find us'],
    ['.acces__adresse', 'html', 'Tamraght 80023, Morocco'],
    ['.distances dt', 'html', ['Imourane Beach', 'Devil’s Rock', 'Agadir Marina', 'Al Massira Airport']],
    ['.distances dd', 'html', ['≈ 15 min on foot', '≈ 1.3 km', '15 to 17 min by car', '[À COMPLÉTER]']],
    ['.acces__restos', 'html', 'Restaurants within walking distance: Machi Mouchkil (4 min), Daydream (8 min), Tifawin (10 min), Timam Du Chef and Merlan (11 min).'],
    ['.acces .lien', 'html', 'Open in Google Maps<span class="sr-only"> (new tab)</span>'],
    ['.acces__carte iframe', 'title', 'Map: Rayan House in Tamraght'],

    // Infos pratiques
    ['#infos-titre', 'html', 'Practical info'],
    ['.infos__cles dt', 'html', ['Check-in', 'Check-out', 'Breakfast', 'Payment']],
    ['.infos__cles dd', 'html', ['14:30 – 22:00', 'before 12:00', '8:00 – 10:30', 'cash']],
    ['.infos__plus summary', 'html', 'All conditions'],
    ['.infos__liste dt', 'html', ['Reception', 'Arriving after 21:00', 'On arrival', 'Minimum age', 'Tourist tax',
      'Extra person', 'Pets', 'Accessibility', 'On site']],
    ['.infos__liste dd', 'html', ['8:00 to 19:00', 'please let us know in advance',
      'an ID and a deposit (card or cash) may be requested', '18 years old to check in',
      'about €1.01 to €1.02 per person per night, free for children under 12', 'an extra charge may apply',
      'not allowed', 'no lift, not wheelchair accessible', 'free Wi-Fi, free uncovered parking, daily housekeeping']],

    // Réservation
    ['#reserver-titre', 'html', 'Book direct'],
    ['.reserver__aide > p:not(.reserver__note):not(.reserver__tel)', 'html', 'Your dates, your room, your details. We reply to confirm.'],
    ['.reserver__note', 'html', 'Cash payment on site.'],
    ['.reserver__tel', 'html', 'Prefer to call?<br>\n            <a class="reserver__numero" href="tel:+212682094620">' + TEL_EN + '</a><br>\n            <a class="lien" href="' + WA + '" target="_blank" rel="noopener">Message us on WhatsApp<span class="sr-only"> (new tab)</span></a>'],
    ['label[for="f-chambre"]', 'html', 'Room'],
    ['#f-chambre option', 'html', ['Any room, depending on availability', 'Room 1 · Standard, courtyard view', 'Room 2 · Deluxe',
      'Room 3 · Comfort', 'Room 4 · Basic', 'Room 5 · Comfort', 'Room 6 · Comfort']],
    ['.resa__dates legend', 'html', 'Dates of stay'],
    ['#cal-consigne', 'html', 'Tap your check-in day, then your check-out day.'],
    ['.cal__legende', 'html', '<span class="cal__cle cal__cle--pris">12</span> fully booked'],
    ['#err-dates', 'html', 'Please choose a check-in date and a check-out date.'],
    ['label[for="f-personnes"]', 'html', 'Guests'],
    ['#f-personnes option', 'html', ['2 guests', '1 guest']],
    ['label[for="f-heure"]', 'html', 'Expected arrival'],
    ['#f-heure option', 'html', ['I don’t know yet', 'Between 14:30 and 18:00', 'Between 18:00 and 21:00', 'Between 21:00 and 22:00']],
    ['label[for="f-nom"]', 'html', 'First and last name'],
    ['#err-nom', 'html', 'Please enter your name.'],
    ['label[for="f-tel"]', 'html', 'Phone or WhatsApp'],
    ['#err-tel', 'html', 'Please enter a number where we can reach you.'],
    ['label[for="f-email"]', 'html', 'Email <span class="resa__facultatif">(optional)</span>'],
    ['#err-email', 'html', 'This email address looks incomplete.'],
    ['label[for="f-message"]', 'html', 'Message <span class="resa__facultatif">(optional)</span>'],
    ['label[for="f-accord"]', 'html', 'I accept cash payment and the minimum age of 18 to check in.'],
    ['#err-accord', 'html', 'Please tick this box to continue.'],
    ['.resa__envoi .btn-shine', 'html', 'Send my request'],

    // Bouton flottant et pied de page
    ['.resa-flottant .btn-shine', 'html', 'Book'],
    ['.pied__appel', 'html', 'A question, a booking?'],
    ['.pied__grand-tel', 'html', TEL_EN],
    ['.pied__titre', 'html', ['Address', 'Contact', 'On this page']],
    ['.pied__col:first-child p', 'html', 'Tamraght 80023<br>Morocco'],
    ['.pied__col:nth-child(2) p', 'html', 'Bookings: <a href="tel:+212682094620">' + TEL_EN + '</a><br>\n           <a href="' + WA + '" target="_blank" rel="noopener">Message us on WhatsApp<span class="sr-only"> (new tab)</span></a><br>\n           Email: [À COMPLÉTER]<br>Social media: [À COMPLÉTER]'],
    ['.pied nav', 'aria-label', 'Page sections'],
    ['.pied nav a', 'html', ['The house', 'Rooms', 'Getting here', 'Practical info']],
    ['.pied__cta .btn-shine', 'html', 'Book my room'],
    ['.pied__bas', 'html', '© 2026 Rayan House · Tamraght, Morocco']
  ];

  var META = {
    fr: { titre: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content || '' },
    en: { titre: 'Rayan House Tamraght | Guesthouse near Agadir and Taghazout',
          desc: 'Six-room guesthouse in Tamraght, Morocco: breakfast included, rooftop terrace, free Wi-Fi and parking, 15 minutes’ walk from Imourane beach.' }
  };

  /* On mémorise le français tel qu'il est dans la page, avant toute modification */
  var entrees = [];
  EN.forEach(function (ligne) {
    var els = document.querySelectorAll(ligne[0]);
    var vals = Array.isArray(ligne[2]) ? ligne[2] : [ligne[2]];
    for (var i = 0; i < els.length && i < vals.length; i++) {
      var el = els[i], prop = ligne[1];
      entrees.push({ el: el, prop: prop, en: vals[i], fr: prop === 'html' ? el.innerHTML : el.getAttribute(prop) });
    }
  });

  var bouton = document.getElementById('langue');

  function appliquer(langue, annoncer) {
    entrees.forEach(function (e) {
      var v = langue === 'en' ? e.en : e.fr;
      if (e.prop === 'html') { if (e.el.innerHTML !== v) e.el.innerHTML = v; }
      else if (v === null) e.el.removeAttribute(e.prop);
      else e.el.setAttribute(e.prop, v);
    });
    root.lang = langue;
    document.title = META[langue].titre;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.content = META[langue].desc;
    if (bouton) {
      bouton.textContent = langue === 'en' ? 'FR' : 'EN';
      bouton.setAttribute('lang', langue === 'en' ? 'fr' : 'en');
      bouton.setAttribute('aria-label', langue === 'en' ? 'Passer en français' : 'Switch to English');
    }
    if (annoncer) {
      // On ne mémorise que le choix fait par le visiteur, pas la détection automatique
      try { localStorage.setItem('rh-langue', langue); } catch (err) { /* navigation privée */ }
      document.dispatchEvent(new CustomEvent('rh:langue', { detail: langue }));
    }
  }

  /* Langue de départ */
  var depart = 'fr';
  var param = (location.search.match(/[?&]lang=(fr|en)\b/) || [])[1];
  var memo = null;
  try { memo = localStorage.getItem('rh-langue'); } catch (err) { /* ignoré */ }
  if (param) depart = param;
  else if (memo === 'fr' || memo === 'en') depart = memo;
  else if (!/^fr\b/i.test(navigator.language || 'fr')) depart = 'en';
  if (depart === 'en') appliquer('en', false); // avant main.js : les titres seront découpés directement en anglais
  else if (bouton) appliquer('fr', false);

  if (bouton) {
    bouton.addEventListener('click', function () {
      appliquer(root.lang === 'en' ? 'fr' : 'en', true);
    });
  }
})();
