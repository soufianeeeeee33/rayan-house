/* ==========================================================
   Rayan House : version anglaise de la page (bouton FR / EN)
   Le français est écrit dans index.html ; ce fichier contient l'anglais
   (repris du descriptif fourni par le client, voir contenu-villa.md).
   Chaque ligne : [sélecteur CSS, ce qu'on remplace, texte(s) anglais dans l'ordre de la page]
   « html » = contenu de l'élément ; sinon nom de l'attribut (alt, aria-label, title, placeholder).
   Choix de la langue : ?lang=en dans l'adresse, sinon le dernier choix du visiteur,
   sinon la langue du téléphone (français → FR, toute autre langue → EN).
   ========================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var WA = 'https://wa.me/212682094620';
  var TEL_EN = '+212 682 094 620';
  var NV = '<span class="sr-only"> (new tab)</span>';

  var EN = [
    ['.skip', 'html', 'Skip to content'],
    ['.nav', 'aria-label', 'Main navigation'],
    ['.nav a', 'html', ['The villa', 'The spaces', 'Activities', 'Getting here', 'Info', 'Reviews']],
    ['.entete__cta .btn-shine', 'html', 'Book'],
    ['.menu nav', 'aria-label', 'Mobile menu'],
    ['.menu__liste a', 'html', ['The villa', 'The spaces', 'Activities', 'Getting here', 'Practical info', 'Reviews']],
    ['.menu > .bouton .btn-shine', 'html', 'Book the villa'],

    // Hero
    ['.hero .sur-titre', 'html', 'Tamraght · Morocco'],
    ['.hero__titre', 'html', 'Your villa in <em>Tamraght</em>'],
    ['.hero__phrase', 'html', 'Six bedrooms, a rooftop terrace with ocean views, homemade breakfast and housekeeping included. For families, groups, surf retreats and remote work.'],
    ['.hero__prix', 'html', '<strong>€210</strong> per night · 2,200 MAD, for the whole villa'],
    ['.hero__photo img', 'alt', 'The rooftop terrace at sunset, facing the ocean: mint tea and a tagine on the table.'],
    ['.hero__photo figcaption', 'html', 'The rooftop terrace at sunset'],
    ['.pilule label', 'html', ['Check-in', 'Check-out', 'Guests']],
    ['.pilule__envoi', 'aria-label', 'Check availability and book'],

    // Chiffres
    ['.chiffres', 'aria-label', 'The villa at a glance'],
    ['.chiffres__valeur', 'html', ['6 bedrooms', 'Ocean view', '€210 / night']],
    ['.chiffres__legende', 'html', ['and 5 bathrooms', 'from the rooftop terrace', 'whole villa · 2,200 MAD']],

    // La villa
    ['#villa .sur-titre', 'html', 'The villa'],
    ['#villa-titre', 'html', 'A spacious home to <em>gather</em>.'],
    ['.duo__texte p:not(.sur-titre)', 'html', 'A group getaway, a yoga and surf retreat or a productive workation: this expansive home offers plenty of space, comfort and privacy for everyone.'],
    ['.duo__texte .lien-fleche', 'html', 'See the spaces <span aria-hidden="true">→</span>'],
    ['.duo__photo img', 'alt', 'The entrance of the villa: wooden door and terracotta potted plants.'],
    ['.duo__photo figcaption', 'html', 'The entrance'],
    ['.trio__photo img', 'alt', [
      'The living room: bench seating, a large wooden table, woven chairs and wicker lamps.',
      'The façade of the villa: a white building over several floors, wrought-iron balconies and palm trees by the entrance.',
      'The rooftop terrace: red rug, embroidered cushions, a long table and plants in the sun.']],
    ['.trio__photo figcaption', 'html', ['The living room', 'The façade', 'The rooftop terrace']],

    // Une journée
    ['#journee > .sur-titre', 'html', 'A day here'],
    ['#journee-titre', 'html', 'Morning, the beach, <em>the rooftop</em>.'],
    ['.moment .sur-titre', 'html', ['In the morning', 'Then', 'Back home']],
    ['.moment h3', 'html', ['Homemade <em>breakfast</em>', 'The <em>beach</em>', 'The <em>rooftop terrace</em>']],
    ['.moment__texte > p:not(.sur-titre)', 'html', [
      'Freshly prepared for your group every morning and included in your stay. Served from 8:00 to 10:30.',
      'About a 15-minute walk to Imourane beach. Devil’s Rock, the surf spot, is about 1.3 km away. Surf lessons available on request.',
      'Breathtaking panoramic sea views: the ideal spot for morning coffee at sunrise or drinks at sunset.']],
    ['.moment .lien-fleche', 'html', 'See the activities <span aria-hidden="true">→</span>'],
    ['.moment__photo img', 'alt', ['Table set with painted ceramic bowls and plates.', 'A glass of tea and a tagine on the rooftop, facing the sea at sunset.', 'The rooftop terrace: poufs, a Berber rug, a small wooden table and plants.']],

    // Les espaces
    ['#espaces > .sur-titre', 'html', 'The spaces'],
    ['#espaces-titre', 'html', 'Room for <em>everyone</em>'],
    ['#espaces .intro', 'html', 'The whole villa is yours: bedrooms, living room, kitchen, courtyard and rooftop terrace.'],
    ['.liste-espaces__nom', 'html', ['6 bedrooms', '5 bathrooms', 'Rooftop terrace', 'Living room & co-working', 'Courtyard', 'Fully equipped kitchen']],
    ['.liste-espaces__detail', 'html', [
      'Spacious and well appointed, with plenty of privacy for everyone.',
      'Convenient for large groups.',
      'Panoramic ocean views.',
      'A large living area for group dining, relaxing and remote working.',
      'A tranquil, greenery-filled interior patio.',
      'Large, with modern appliances and generous prep space.']],
    ['.mosaique__photo img', 'alt', [
      'Bedroom with a large bed, a wooden headboard and embroidered cushions.',
      'Bedroom with two single beds and a log headboard.',
      'Bedroom with a headboard of colourful wooden planks.',
      'The courtyard: terracotta potted plants in front of a stone wall.',
      'Bathroom: double ceramic washbasin and wooden mirror.']],

    // Inclus
    ['#inclus > .sur-titre', 'html', 'In the price'],
    ['#inclus-titre', 'html', 'What’s <em>included</em>'],
    ['#inclus .carte h3', 'html', ['Breakfast', 'Daily housekeeping', 'Fresh linens', 'Free Wi-Fi', 'Free parking', 'The whole villa']],
    ['#inclus .carte p', 'html', [
      'Homemade, prepared for your group every morning.',
      'A spotless home throughout your stay.',
      'Scheduled bed sheet and towel changes.',
      'Throughout the villa, co-working corner included.',
      'On site, uncovered.',
      '6 bedrooms and every space, just for your group.']],

    // Activités
    ['#activites > .sur-titre', 'html', 'On request'],
    ['#activites-titre', 'html', 'Surf, yoga <em>and escapes</em>'],
    ['#activites .intro', 'html', 'Arranged directly by us during your stay.'],
    ['.carte__prix', 'html', ['€35 <span>/ person</span>', '€15 <span>/ person</span>', 'On request', 'On request']],
    ['.carte--activite h3', 'html', ['All-inclusive surf', 'Yoga', 'Adventure', 'Day trips']],
    ['.carte--activite > p:not(.carte__prix)', 'html', [
      'A lesson with a certified instructor, board and wetsuit, round-trip transport to the best surf spots and a packed lunch. All levels.',
      'Guided sessions with certified teachers on the ocean-view rooftop or in the courtyard. Sunrise flows or post-surf stretching.',
      'Quad biking, scenic hiking and desert sandboarding.',
      'Paradise Valley, the Mini Sahara, Essaouira, Marrakech and the surrounding coastal gems, with a guide.']],
    ['#activites > .lien-fleche', 'html', 'All our activities and services <span aria-hidden="true">→</span>' + NV],

    // Avis (les citations restent dans leur langue d'origine) et formulaire
    ['#avis > .sur-titre', 'html', 'Reviews'],
    ['#avis-titre', 'html', 'They <em>stayed here</em>'],
    ['#avis > .intro', 'html', 'What our guests wrote after their stay, copied as written.'],
    ['.avis__note', 'html', ['<strong>9.0</strong> / 10 · <span>Fabulous</span>', '<strong>2</strong> / 10 · <span>Poor</span>', '<strong>10</strong> / 10 · <span>Exceptional</span>', '<strong>10</strong> / 10 · <span>Exceptional</span>', '<strong>10</strong> / 10 · <span>Exceptional</span>']],
    ['.avis__sans', 'html', 'No comment.'],
    ['.avis__points', 'html', 'Highlights: cleanliness, staff and service, property and facilities.'],
    ['.avis__auteur', 'html', ['Cathy · <span>France · October 2026</span>', 'Raouia · <span>United States · August 2026</span>', 'Reyes · <span>Spain · July 2026 · family trip</span>', 'Ff · <span>Morocco · December 2025</span>', 'Sana · <span>Morocco · December 2025</span>']],
    ['#avis-form-titre', 'html', 'Stayed with us? <em>Tell us about it.</em>'],
    ['.avis-form__intro', 'html', 'Your review will be published on this page once checked.'],
    ['.avis-form__champ label', 'html', ['First name', 'Country <span class="facultatif">(optional)</span>', 'Score out of 10', 'Month of your stay', 'Your review']],
    ['#a-note option:first-child', 'html', 'Choose…'],
    ['#a-mois', 'placeholder', 'e.g. March 2027'],
    ['label[for="a-accord"]', 'html', 'I agree that my review may be published on this website with my first name.'],
    ['#avis-envoi .btn-shine', 'html', 'Send my review'],

    // Accès
    ['#acces .sur-titre', 'html', 'Getting here'],
    ['.acces__adresse', 'html', 'Tamraght 80023, Morocco'],
    ['.distances li', 'html', ['Imourane beach ≈ 15 min on foot', 'Devil’s Rock ≈ 1.3 km', 'Agadir Marina: 15 to 17 min by car', 'Al Massira Airport: [À COMPLÉTER]',
      'Machi Mouchkil: 4 min', 'Daydream: 8 min', 'Tifawin: 10 min', 'Timam Du Chef and Merlan: 11 min']],
    ['.acces__sous-titre', 'html', '<em>Restaurants within walking distance</em>'],
    ['.acces__texte .lien-fleche', 'html', 'Open in Google Maps <span aria-hidden="true">→</span>' + NV],
    ['.acces__carte iframe', 'title', 'Map: Rayan House in Tamraght'],

    // Infos
    ['#infos .sur-titre', 'html', 'Practical info'],
    ['#infos-titre', 'html', 'Before <em>you arrive</em>'],
    ['.infos__liste li', 'html', [
      'Check-in from 14:30 to 22:00, check-out before 12:00',
      'Breakfast from 8:00 to 10:30',
      'Cash payment',
      'Reception from 8:00 to 19:00. Arriving after 21:00: please let us know',
      'On arrival: an ID and a deposit (card or cash) may be requested',
      'Minimum age of 18 to check in',
      'Tourist tax: about €1.01 to €1.02 per person per night, free for children under 12',
      'No pets',
      'No lift, not wheelchair accessible',
      'Maximum capacity of the villa: [À COMPLÉTER]']],

    // Réservation (calendrier des disponibilités)
    ['#reserver-titre', 'html', 'Book direct'],
    ['.reserver__aide > p:not(.reserver__note):not(.reserver__tel)', 'html', 'Your dates, the number of guests, your details. We reply to confirm.'],
    ['.reserver__note', 'html', '€210 per night (2,200 MAD) for the whole villa. Cash payment on site.'],
    ['.reserver__tel', 'html', 'Prefer to call?<br>\n            <a class="reserver__numero" href="tel:+212682094620">' + TEL_EN + '</a><br>\n            <a class="lien" href="' + WA + '" target="_blank" rel="noopener">Message us on WhatsApp' + NV + '</a>'],
    ['.resa__dates legend', 'html', 'Dates of stay'],
    ['#cal-consigne', 'html', 'Tap your check-in day, then your check-out day.'],
    ['.cal__legende', 'html', '<span class="cal__cle cal__cle--pris">12</span> fully booked'],
    ['#err-dates', 'html', 'Please choose a check-in date and a check-out date.'],
    ['label[for="f-personnes"]', 'html', 'Guests'],
    ['#err-personnes', 'html', 'Please enter the number of guests.'],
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
    ['#resa-envoi .btn-shine', 'html', 'Send my request'],

    // Bouton flottant et pied de page
    ['.resa-flottant span', 'html', 'Book'],
    ['.pied > p:nth-child(2)', 'html', 'Tamraght 80023, Morocco'],
    ['.pied > p:nth-child(3)', 'html', '<a href="tel:+212682094620">' + TEL_EN + '</a> · <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp' + NV + '</a>'],
    ['.pied__complet', 'html', 'Social media: [À COMPLÉTER]'],
    ['.pied__bas', 'html', '© 2026 Rayan House · Tamraght, Morocco']
  ];

  var META = {
    fr: { titre: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content || '' },
    en: { titre: 'Rayan House Tamraght | 6-bedroom villa with ocean-view rooftop terrace',
          desc: 'Spacious 6-bedroom, 5-bathroom villa in Tamraght, Morocco: ocean-view rooftop, homemade breakfast and housekeeping included, surf and yoga on request. €210 per night for the whole villa.' }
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
  if (depart === 'en') appliquer('en', false);
  else if (bouton) appliquer('fr', false);

  if (bouton) {
    bouton.addEventListener('click', function () {
      appliquer(root.lang === 'en' ? 'fr' : 'en', true);
    });
  }
})();
