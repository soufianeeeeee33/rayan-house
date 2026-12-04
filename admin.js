/* Rayan House : espace hôte (Supabase). Tout le texte venant des clients est inséré en textContent. */
(function () {
  'use strict';
  var cfg = (window.RAYAN && window.RAYAN.supabase) || {};
  var $ = function (id) { return document.getElementById(id); };
  var msg = $('message');

  function dire(texte, type) {
    msg.textContent = texte || '';
    msg.className = 'a-message' + (type ? ' is-' + type : '');
  }
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'texte') n.textContent = attrs[k];
      else if (k === 'classe') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (enfants || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  if (!cfg.url || !cfg.cleAnon || !window.supabase) {
    dire('Supabase n\'est pas encore configuré : renseignez « supabase.url » et « supabase.cleAnon » dans data.js (voir supabase/GUIDE.md).', 'erreur');
    return;
  }
  var sb = window.supabase.createClient(cfg.url, cfg.cleAnon);

  /* ---------- Dates ---------- */
  var fmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  function dateFr(iso) { var p = iso.split('-'); return fmt.format(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]))); }
  function nuits(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); }
  function aujourdhui() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function chevauche(a1, d1, a2, d2) { return a1 < d2 && a2 < d1; }

  /* ---------- État ---------- */
  var chambres = [], occupees = [];
  function nomChambre(id) {
    var c = chambres.find(function (x) { return x.id === id; });
    return c ? c.nom : 'Peu importe';
  }

  /* ---------- Connexion ---------- */
  async function verifierSession() {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) { afficher(false); return; }
    var admin = await sb.rpc('est_admin');
    if (admin.error || admin.data !== true) {
      dire('Ce compte n\'a pas accès à l\'espace hôte.', 'erreur');
      await sb.auth.signOut();
      afficher(false);
      return;
    }
    afficher(true);
    charger();
  }
  function afficher(connecte) {
    $('connexion').hidden = connecte;
    $('tableau').hidden = !connecte;
    $('deconnexion').hidden = !connecte;
  }
  $('form-connexion').addEventListener('submit', async function (e) {
    e.preventDefault();
    dire('Connexion…');
    var r = await sb.auth.signInWithPassword({ email: $('c-email').value.trim(), password: $('c-mdp').value });
    if (r.error) { dire('E-mail ou mot de passe incorrect.', 'erreur'); return; }
    dire('');
    verifierSession();
  });
  $('deconnexion').addEventListener('click', async function () {
    await sb.auth.signOut();
    afficher(false);
    dire('Vous êtes déconnecté.');
  });

  /* ---------- Chargement ---------- */
  async function charger() {
    var auj = aujourdhui();
    var res = await Promise.all([
      sb.from('chambres').select('id, nom, prix').order('id'),
      sb.from('reservations').select('*').eq('statut', 'demande').order('arrivee'),
      sb.from('reservations').select('*').in('statut', ['confirmee', 'bloquee']).gte('depart', auj).order('arrivee')
    ]);
    var err = res.find(function (r) { return r.error; });
    if (err) { dire('Chargement impossible : ' + err.error.message, 'erreur'); return; }
    chambres = res[0].data;
    occupees = res[2].data;
    dessinerDemandes(res[1].data);
    dessinerAvenir(occupees);
    dessinerTarifs();
    remplirSelectChambres($('b-chambre'), null);
    chargerAvis();
  }

  function remplirSelectChambres(select, choisie, arrivee, depart, ignorerId) {
    select.innerHTML = '';
    if (arrivee) select.appendChild(el('option', { value: '', texte: 'Choisir une chambre…' }));
    chambres.forEach(function (c) {
      var prise = arrivee && occupees.some(function (o) {
        return o.chambre_id === c.id && o.id !== ignorerId && chevauche(o.arrivee, o.depart, arrivee, depart);
      });
      var o = el('option', { value: String(c.id), texte: c.nom + (prise ? ' (occupée)' : '') });
      if (prise) o.disabled = true;
      if (choisie === c.id && !prise) o.selected = true;
      select.appendChild(o);
    });
  }

  /* ---------- Demandes ---------- */
  function dessinerDemandes(liste) {
    var box = $('liste-demandes');
    box.innerHTML = '';
    $('nb-demandes').textContent = String(liste.length);
    if (!liste.length) { box.appendChild(el('p', { classe: 'a-vide', texte: 'Aucune demande en attente.' })); return; }

    liste.forEach(function (r) {
      var n = nuits(r.arrivee, r.depart);
      var tel = (r.telephone || '').replace(/\D/g, '');
      var select = el('select', { id: 'ch-' + r.id });
      remplirSelectChambres(select, r.chambre_id, r.arrivee, r.depart, r.id);

      var texteWa = 'Bonjour ' + r.nom + ', merci pour votre demande à Rayan House du ' + dateFr(r.arrivee) + ' au ' + dateFr(r.depart) + '. ';
      var dl = el('dl', {}, [
        el('dt', { texte: 'Chambre demandée' }), el('dd', { texte: nomChambre(r.chambre_id) }),
        el('dt', { texte: 'Personnes' }), el('dd', { texte: String(r.personnes) }),
        el('dt', { texte: 'Téléphone' }), el('dd', { texte: r.telephone }),
        r.email ? el('dt', { texte: 'E-mail' }) : null, r.email ? el('dd', { texte: r.email }) : null,
        r.heure_arrivee ? el('dt', { texte: 'Arrivée prévue' }) : null, r.heure_arrivee ? el('dd', { texte: r.heure_arrivee }) : null,
        r.message ? el('dt', { texte: 'Message' }) : null, r.message ? el('dd', { texte: r.message }) : null,
        el('dt', { texte: 'Reçue le' }), el('dd', { texte: new Date(r.cree_le).toLocaleString('fr-FR') })
      ]);

      var btnOk = el('button', { classe: 'a-btn', type: 'button', texte: 'Confirmer' });
      var btnNon = el('button', { classe: 'a-btn a-btn--clair', type: 'button', texte: 'Refuser' });
      btnOk.addEventListener('click', function () { confirmer(r, select, btnOk); });
      btnNon.addEventListener('click', function () { changerStatut(r.id, 'refusee', 'Refuser la demande de ' + r.nom + ' ?'); });

      box.appendChild(el('article', { classe: 'a-demande' }, [
        el('div', { classe: 'a-demande__tete' }, [
          el('h3', { texte: r.nom }),
          el('p', { classe: 'a-demande__dates', texte: dateFr(r.arrivee) + ' → ' + dateFr(r.depart) + ' · ' + n + (n > 1 ? ' nuits' : ' nuit') })
        ]),
        dl,
        el('div', { classe: 'a-liens' }, [
          tel ? el('a', { href: 'https://wa.me/' + tel + '?text=' + encodeURIComponent(texteWa), target: '_blank', rel: 'noopener', texte: 'Répondre sur WhatsApp' }) : null,
          tel ? el('a', { href: 'tel:+' + tel, texte: 'Appeler' }) : null,
          r.email ? el('a', { href: 'mailto:' + r.email, texte: 'Écrire un e-mail' }) : null
        ]),
        el('div', { classe: 'a-demande__actions' }, [
          el('div', {}, [el('label', { for: 'ch-' + r.id, texte: 'Chambre attribuée' }), select]),
          btnOk, btnNon
        ])
      ]));
    });
  }

  async function confirmer(r, select, bouton) {
    var ch = Number(select.value);
    if (!ch) { dire('Choisissez la chambre à attribuer avant de confirmer.', 'erreur'); select.focus(); return; }
    bouton.disabled = true;
    var res = await sb.from('reservations').update({ statut: 'confirmee', chambre_id: ch }).eq('id', r.id);
    bouton.disabled = false;
    if (res.error) {
      dire(res.error.code === '23P01'
        ? 'Cette chambre est déjà occupée sur ces dates. Choisissez-en une autre.'
        : 'Erreur : ' + res.error.message, 'erreur');
      return;
    }
    dire('Réservation de ' + r.nom + ' confirmée (' + nomChambre(ch) + '). Pensez à prévenir le client.', 'ok');
    charger();
  }

  async function changerStatut(id, statut, question) {
    if (question && !window.confirm(question)) return;
    var res = await sb.from('reservations').update({ statut: statut }).eq('id', id);
    if (res.error) { dire('Erreur : ' + res.error.message, 'erreur'); return; }
    dire('Mis à jour.', 'ok');
    charger();
  }

  /* ---------- À venir ---------- */
  function dessinerAvenir(liste) {
    var tb = $('liste-avenir');
    tb.innerHTML = '';
    if (!liste.length) {
      tb.appendChild(el('tr', {}, [el('td', { colspan: '5', classe: 'a-vide', texte: 'Rien de prévu pour le moment.' })]));
      return;
    }
    liste.forEach(function (r) {
      var bloquee = r.statut === 'bloquee';
      var btn = el('button', { classe: 'a-btn a-btn--clair', type: 'button', texte: bloquee ? 'Débloquer' : 'Annuler' });
      btn.addEventListener('click', function () {
        changerStatut(r.id, 'annulee', bloquee ? 'Débloquer ces dates ?' : 'Annuler la réservation de ' + r.nom + ' ? Les dates redeviendront libres sur le site.');
      });
      tb.appendChild(el('tr', { classe: bloquee ? 'is-bloquee' : '' }, [
        el('td', { texte: nomChambre(r.chambre_id) }),
        el('td', { texte: dateFr(r.arrivee) }),
        el('td', { texte: dateFr(r.depart) }),
        el('td', { texte: bloquee ? 'Dates bloquées' + (r.note_hote ? ' · ' + r.note_hote : '') : r.nom + ' · ' + r.telephone }),
        el('td', {}, [btn])
      ]));
    });
  }

  /* ---------- Bloquer des dates ---------- */
  $('form-bloquer').addEventListener('submit', async function (e) {
    e.preventDefault();
    var du = $('b-du').value, au = $('b-au').value;
    if (!du || !au || au <= du) { dire('La date de départ doit être après la date d\'arrivée.', 'erreur'); return; }
    var res = await sb.from('reservations').insert({
      statut: 'bloquee', chambre_id: Number($('b-chambre').value),
      arrivee: du, depart: au, note_hote: $('b-note').value.trim() || null
    });
    if (res.error) {
      dire(res.error.code === '23P01' ? 'Ces dates chevauchent une réservation existante pour cette chambre.' : 'Erreur : ' + res.error.message, 'erreur');
      return;
    }
    e.target.reset();
    dire('Dates bloquées.', 'ok');
    charger();
  });

  /* ---------- Tarifs ---------- */
  function dessinerTarifs() {
    var box = $('liste-tarifs');
    box.innerHTML = '';
    chambres.forEach(function (c) {
      var inp = el('input', { id: 'prix-' + c.id, type: 'number', min: '0', step: '1', inputmode: 'numeric' });
      inp.value = c.prix === null ? '' : String(Number(c.prix));
      box.appendChild(el('div', {}, [el('label', { for: 'prix-' + c.id, texte: c.nom }), inp]));
    });
  }
  $('form-tarifs').addEventListener('submit', async function (e) {
    e.preventDefault();
    for (var i = 0; i < chambres.length; i++) {
      var v = $('prix-' + chambres[i].id).value;
      var res = await sb.from('chambres').update({ prix: v === '' ? null : Number(v) }).eq('id', chambres[i].id);
      if (res.error) { dire('Erreur : ' + res.error.message, 'erreur'); return; }
    }
    dire('Tarifs enregistrés. Ils s\'affichent sur le site au prochain chargement.', 'ok');
    charger();
  });

  /* ---------- Avis des voyageurs ---------- */
  var STATUTS_AVIS = { en_attente: 'En attente', publie: 'Publié', refuse: 'Refusé' };
  async function chargerAvis() {
    var res = await sb.from('avis').select('*').order('cree_le', { ascending: false });
    var box = $('liste-avis');
    box.innerHTML = '';
    if (res.error) { box.appendChild(el('p', { classe: 'a-vide', texte: 'Avis indisponibles : ' + res.error.message })); return; }
    var liste = res.data || [];
    $('nb-avis').textContent = String(liste.filter(function (a) { return a.statut === 'en_attente'; }).length);
    if (!liste.length) { box.appendChild(el('p', { classe: 'a-vide', texte: 'Aucun avis reçu pour le moment.' })); return; }
    liste.forEach(function (a) {
      var actions = el('div', { classe: 'a-demande__actions' });
      if (a.statut !== 'publie') {
        var pub = el('button', { classe: 'a-btn', type: 'button', texte: 'Publier' });
        pub.addEventListener('click', function () { statutAvis(a.id, 'publie'); });
        actions.appendChild(pub);
      }
      if (a.statut !== 'refuse') {
        var ref = el('button', { classe: 'a-btn a-btn--clair', type: 'button', texte: a.statut === 'publie' ? 'Retirer du site' : 'Refuser' });
        ref.addEventListener('click', function () { statutAvis(a.id, 'refuse'); });
        actions.appendChild(ref);
      }
      box.appendChild(el('article', { classe: 'a-demande' }, [
        el('div', { classe: 'a-demande__tete' }, [
          el('h3', { texte: a.prenom + (a.pays ? ' · ' + a.pays : '') }),
          el('p', { classe: 'a-demande__dates', texte: a.note + '/10 · ' + a.mois + ' · ' + STATUTS_AVIS[a.statut] })
        ]),
        el('p', { texte: a.texte }),
        actions
      ]));
    });
  }
  async function statutAvis(id, statut) {
    var res = await sb.from('avis').update({ statut: statut }).eq('id', id);
    if (res.error) { dire('Erreur : ' + res.error.message, 'erreur'); return; }
    dire(statut === 'publie' ? 'Avis publié : il apparaît maintenant sur le site.' : 'Avis retiré du site.', 'ok');
    chargerAvis();
  }

  verifierSession();
})();
