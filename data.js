/* ==========================================================
   Rayan House : données de réservation
   C'est le seul fichier à modifier pour le prix,
   les dates déjà prises et l'envoi des demandes.
   La villa se loue en entier (voir contenu-villa.md).
   ========================================================== */
window.RAYAN = {

  /* Prix de la villa entière, par nuit */
  prixNuitMAD: 2200,
  prixNuitEUR: 210,

  /* Dates déjà réservées pour la villa.
     du  = jour d'arrivée, au = jour de départ (la nuit du départ reste libre).
     Exemple : { du: "2026-12-20", au: "2026-12-27" }                         */
  reservations: [
  ],

  /* BACKEND SUPABASE (recommandé) : voir supabase/GUIDE.md.
     Une fois rempli, les dates prises viennent de la base (gérées depuis admin.html)
     et remplacent « reservations » ci-dessus.
     La clé « anon » est publique par conception : la sécurité est assurée par la base. */
  supabase: {
    url: "",       // ex. "https://abcdefgh.supabase.co"
    cleAnon: ""    // Settings > API > Project API keys > anon public
  },

  /* Sans Supabase : où envoyer les demandes.
     endpoint : adresse d'un service de formulaire (Formspree, Web3Forms…)
     whatsapp : numéro au format international sans + ni espaces */
  envoi: {
    endpoint: "",
    whatsapp: "212682094620"   // 06 82 09 46 20
  }
};
