/*
 * Navigation de la planche CourseDZ.
 * Chaque bouton/lien "utile" mene a un autre ecran HTML du dossier originaux/.
 * Regle : on ne touche qu'aux elements reconnus (data-path ou phrase explicite),
 * les onglets internes, filtres, cases et fermetures de modale restent locaux.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 1. data-path : convention deja presente dans les maquettes          */
  /* ------------------------------------------------------------------ */
  var GLOBAL_PATHS = {
    'devenir-organisateur': 30,
    'tarifs-et-simulateur': 30,
    'simulateur': 30,
    'connexion-organisateur': 39,
    'connexion': 39,
    'inscription-organisateur': 50,
    'compte-structure': 50,
    'representation-justificatifs': 33,
    'verification-validation': 49,
    'accueil': 46,
    'comment-ca-marche': 46,
    'pourquoi-coursedz': 46,
    'faq-organisateurs': 46,
    'mes-evenements': 58,
    'tableau-de-bord': 39,
    'espace-global': 39,
    'overview': 18,
    'vue-densemble': 39,
    'vue-d-ensemble': 18,
    'creation-d-evenement': 70,
    'creation-identite': 70,
    'creation-formats': 45,
    'creation-sas-vagues': 21,
    'publication-validation': 17,
    'logistique-dossards': 20,
    'retrait-dossards-logistique': 20,
    'jour-j-retrait': 26,
    'jour-j-et-retrait': 26,
    'jour-j-retrait-dossards': 26,
    'jour-j-scan': 26,
    'jour-j': 26,
    'inscriptions-dossiers': 43,
    'inscriptions-et-dossiers': 43,
    'inscriptions': 43,
    'registrations-bibs': 43,
    'participants': 43,
    'validation-dossiers': 3,
    'equipe-benevoles': 8,
    'equipe-roles': 8,
    'equipe': 8,
    'staff-benevoles': 8,
    'volunteers-logistics': 8,
    'finances-payout': 29,
    'finances-et-payout': 29,
    'finances-versements': 29,
    'finances-reversements': 29,
    'finances': 29,
    'resultats-import': 53,
    'resultats': 44,
    'resultats-classements': 44,
    'resultats-chrono': 44,
    'chronometrage-live': 44,
    'timing-live-tracking': 44,
    'recompenses-dotations': 27,
    'epreuves-parcours': 36,
    'courses': 36,
    'courses-management': 36,
    'parametres': 41,
    'parametres-organisation': 41,
    'organizer-settings': 41,
    'configuration': 9,
    'remise-dossard': 72,
    'check-in-sas': 24,
    'historique-alertes': 67,
    'sos-assistance': 67,
    'deconnexion': 40,
    'centre-daide': 46,
    'aide-rapide': 46,
    'assistance': 46,
    'evenements': 58,
    'editions': 58,
    'organisateur': 50,
    'communications-coureurs': 43,
    'configuration-club-equipe': 8
  };

  /* Surcharges par page (contexte tableau de bord vs evenement) */
  var PAGE_PATHS = {
    // Tableaux de bord organisateur : "Vue d'ensemble" = accueil du dashboard
    '12': { 'vue-d-ensemble': 39, 'mes-evenements': 58 },
    '21': { 'vue-d-ensemble': 39 },
    '23': { 'vue-d-ensemble': 39 },
    '38': { 'vue-d-ensemble': 39 },
    '39': { 'vue-d-ensemble': 39, 'vue-densemble': 39 },
    '45': { 'vue-d-ensemble': 39 },
    '51': { 'vue-d-ensemble': 39 },
    '58': { 'vue-densemble': 39, 'mes-evenements': 58 },
    '69': { 'vue-densemble': 39 },
    '70': { 'vue-d-ensemble': 39 },
    '73': { 'vue-densemble': 39 },

    // Contexte evenement / course
    '62': { 'tableau-de-bord': 18, 'vue-densemble': 18 },

    // Accueil = dashboard pour les consoles de travail
    '3': { 'accueil': 39 },
    '9': { 'accueil': 39 },
    '56': { 'accueil': 39 },
    '66': { 'accueil': 39 }
  };

  /* ------------------------------------------------------------------ */
  /* 2. Boutons : phrases -> numero d'ecran cible                        */
  /* ------------------------------------------------------------------ */
  var RULES = {
    '1': [
      ['scanner coureur suivant', 24],
      ['autoriser exceptionnellement', 13],
      ['refuser & orienter', 67]
    ],
    '2': [
      ['selectionner ce pack', 50],
      ['choisir le pack club', 50],
      ['choisir le pack elite', 50],
      ['choisir cette formule', 50],
      ['formule selectionnee', 50]
    ],
    '3': [
      ['approuver le document', 28],
      ['valider les 42 dossiers', 43]
    ],
    '4': [
      ['choisir cette formule', 50],
      ['formule selectionnee', 50]
    ],
    '5': [
      ['continuer vers sas', 21],
      ['retour a l etape 1', 70]
    ],
    '6': [
      ['continuer vers sas', 21],
      ['retour a l etape 1', 70]
    ],
    '8': [
      ['candidatures & recrutement', 57]
    ],
    '9': [
      ['publier l evenement', 17],
      ['apercu page publique', 18],
      ['configurer l etape 5', 33],
      ['modifier la regle', 21],
      ['parametrer', 21]
    ],
    '10': [
      ['sas & formats', 36],
      ['village & retrait', 20],
      ['voir fiche', 28],
      ['valider le dossier', 28],
      ['modifier', 70]
    ],
    '11': [
      ['epreuves & parcours', 36],
      ['inscriptions & dossiers', 43],
      ['retrait dossards & sas', 20],
      ['recompenses & primes', 27],
      ['equipe & benevoles', 8],
      ['parametres & annulation', 41],
      ['reprendre la configuration', 21],
      ['voir le recapitulatif', 9],
      ['ouvrir la gestion de cette course', 36],
      ['ajouter une epreuve', 45]
    ],
    '12': [
      ['continuer vers etape 2', 45]
    ],
    '13': [
      ['scanner le suivant', 24],
      ['details dossier', 72],
      ['annuler cette validation', 24]
    ],
    '14': [
      ['continuer vers les justificatifs', 33]
    ],
    '15': [
      ['voir les inscriptions', 43],
      ['configurer le trace', 45],
      ['scan dossard', 24],
      ['vue d ensemble', 18],
      ['courses', 36],
      ['inscriptions', 43],
      ['equipe', 8],
      ['jour j', 26],
      ['resultats', 44],
      ['sas de depart', 21],
      ['categories d age', 21],
      ['recompenses & dotations', 27]
    ],
    '16': [
      ['epreuves & parcours', 36],
      ['inscriptions & dossiers', 43],
      ['retrait dossards & sas', 20],
      ['recompenses & primes', 27],
      ['equipe & benevoles', 8],
      ['parametres & annulation', 41],
      ['reprendre la configuration', 21],
      ['voir le recapitulatif', 9],
      ['ouvrir la gestion de cette course', 36]
    ],
    '17': [
      ['lancer officiellement', 18],
      ['fermer', 18]
    ],
    '18': [
      ['configurer', 20],
      ['inscriptions & dossiers', 43]
    ],
    '19': [
      ['choisir club', 50],
      ['choisir elite', 50],
      ['formule selectionnee', 50]
    ],
    '20': [
      ['enregistrer les attributions', 26]
    ],
    '21': [
      ['enregistrer et previsualiser', 17],
      ['retour etape 2', 45]
    ],
    '23': [
      ['creer une epreuve', 70],
      ['gerer', 18],
      ['consulter tout le registre', 43]
    ],
    '24': [
      ['confirmer l entree', 13],
      ['refuser l acces', 1]
    ],
    '25': [
      ['basculer en vue course', 36],
      ['hub evenement', 18],
      ['focus course', 36],
      ['focus sas', 21],
      ['espace global', 39],
      ['home coursedz', 46],
      ['jour j & scan', 26],
      ['inscriptions', 43]
    ],
    '26': [
      ['valider la remise du dossard', 66],
      ['signaler litige', 65]
    ],
    '27': [
      ['continuer vers sas', 21],
      ['retour a l etape 1', 70],
      ['apercu vitrine coureur', 46]
    ],
    '28': [
      ['valider & confirmer', 43],
      ['refuser & notifier', 43]
    ],
    '30': [
      ['choisir club', 50],
      ['choisir elite', 50],
      ['formule selectionnee', 50]
    ],
    '31': [
      ['modifier l epreuve', 70],
      ['rapprochement bancaire satim', 29],
      ['consulter', 28],
      ['valider le dossier', 28]
    ],
    '33': [
      ['finaliser et verifier', 49],
      ['etape 1', 50]
    ],
    '35': [
      ['transmettre mon dossier', 49]
    ],
    '36': [
      ['modifier ce sas', 21],
      ['ajouter un 3e sas', 21],
      ['ajouter une nouvelle course', 45]
    ],
    '37': [
      ['choisir le pack club', 50],
      ['choisir le pack elite', 50],
      ['selectionner ce pack', 50],
      ['choisir cette formule', 50],
      ['formule selectionnee', 50]
    ],
    '38': [
      ['creer une epreuve', 70],
      ['gerer', 18],
      ['consulter tout le registre', 43]
    ],
    '39': [
      ['simulateur financier', 30],
      ['creer une nouvelle epreuve', 70],
      ['gerer l epreuve', 18],
      ['ouvrir le registre complet', 43],
      ['inviter un benevole', 8]
    ],
    '40': [
      ['se connecter', 72],
      ['creer un compte', 72],
      ['s inscrire', 72]
    ],
    '41': [
      ['valider et declencher', 42]
    ],
    '42': [
      ['executer le report', 18]
    ],
    '43': [
      ['valider certificats', 3],
      ['consulter la fiche', 28]
    ],
    '45': [
      ['continuer vers etape 3', 21],
      ['retour etape 1', 70]
    ],
    '49': [
      ['acceder a mon espace organisateur', 39]
    ],
    '50': [
      ['continuer vers les justificatifs', 33]
    ],
    '51': [
      ['continuer vers formats', 45]
    ],
    '52': [
      ['basculer en vue course', 36],
      ['hub evenement', 18],
      ['focus course', 36],
      ['focus sas', 21],
      ['espace global', 39],
      ['home coursedz', 46],
      ['jour j & scan', 26],
      ['inscriptions', 43]
    ],
    '53': [
      ['publier les resultats officiels', 44]
    ],
    '54': [
      ['devenir organisateur', 30],
      ['creer mon evenement maintenant', 50]
    ],
    '55': [
      ['activer mon espace', 33]
    ],
    '56': [
      ['traiter la file rapide', 3],
      ['assigner l equipe', 8],
      ['relancer', 57],
      ['ajuster quotas', 27],
      ['relance email auto', 43]
    ],
    '57': [
      ['accepter & affecter', 8],
      ['convocation & briefing', 8]
    ],
    '58': [
      ['creer un evenement', 70],
      ['reprendre la configuration', 9],
      ['rapports & chronos', 44],
      ['assistant de creation', 70]
    ],
    '62': [
      ['modifier', 70]
    ],
    '64': [
      ['enregistrer & publier', 17],
      ['retour aux formats', 45],
      ['apercu de la page publique', 18]
    ],
    '65': [
      ['nouveau scan', 72],
      ['signaler un litige', 67],
      ['forcer la reattribution', 66]
    ],
    '66': [
      ['valider la remise & suivant', 72],
      ['signaler litige', 65]
    ],
    '67': [
      ['reessayer le scan', 72],
      ['renvoyer guichet litiges', 66]
    ],
    '68': [
      ['valider les sas et publier', 17]
    ],
    '69': [
      ['continuer vers recompenses', 27],
      ['retour a l etape 2', 45]
    ],
    '70': [
      ['continuer vers etape 2', 45]
    ],
    '72': [
      ['valider la remise du dossard', 66],
      ['signaler un blocage', 65]
    ],
    '73': [
      ['continuer vers recompenses', 27],
      ['retour a l etape 2', 45]
    ],
    '74': [
      ['enregistrer les modifications', 29]
    ],
    '76': [
      ['modifier l epreuve', 70],
      ['releve satim & payout', 29],
      ['valider le dossier', 28],
      ['fiche', 28]
    ]
  };

  var NAV = { globalPaths: GLOBAL_PATHS, pagePaths: PAGE_PATHS, rules: RULES };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = NAV;
  }

  /* ------------------------------------------------------------------ */
  /* 3. Application dans la page                                         */
  /* ------------------------------------------------------------------ */
  if (typeof document === 'undefined') return;

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/_/g, ' ')
      .replace(/['\u2019]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function pageKey() {
    var file = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
    return String(parseInt(file, 10));
  }

  function toHref(target) {
    var n = parseInt(target, 10);
    return (n < 10 ? '0' + n : String(n)) + '.html';
  }

  var current = pageKey();
  var overrides = PAGE_PATHS[current] || {};
  var pathTargets = Object.assign({}, GLOBAL_PATHS, overrides);
  var pageRules = RULES[current] || [];

  function textOf(el) {
    return normalize(
      (el.innerText || el.textContent || '') +
        ' ' +
        (el.getAttribute('title') || '') +
        ' ' +
        (el.getAttribute('aria-label') || '')
    );
  }

  function targetFor(el) {
    var path = el.getAttribute('data-path');
    if (path && pathTargets[path]) return pathTargets[path];

    var text = textOf(el);
    if (!text) return null;

    for (var i = 0; i < pageRules.length; i += 1) {
      if (text.indexOf(pageRules[i][0]) !== -1) return pageRules[i][1];
    }
    return null;
  }

  document.querySelectorAll('a, button, [role="button"]').forEach(function (el) {
    var target = targetFor(el);
    if (!target) return;
    if (String(target) === current) return;

    el.setAttribute('data-nav-target', toHref(target));
    if (el.tagName === 'A') el.setAttribute('href', toHref(target));
    if (!el.hasAttribute('title')) el.setAttribute('title', 'Aller a l ecran ' + target);
  });

  document.addEventListener(
    'click',
    function (event) {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      var el = event.target && event.target.closest ? event.target.closest('[data-nav-target]') : null;
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      location.href = el.getAttribute('data-nav-target');
    },
    true
  );

  /* ------------------------------------------------------------------ */
  /* 4. Barre de navigation numerique (prev/next + planche)              */
  /* ------------------------------------------------------------------ */
  var files = [
    '01','02','03','04','05','06','08','09','10','11','12','13','14','15','16','17','18','19','20','21',
    '23','24','25','26','27','28','29','30','31','33','35','36','37','38','39','40','41','42','43','44',
    '45','46','47','48','49','50','51','52','53','54','55','56','57','58','62','63','64','65','66','67',
    '68','69','70','72','73','74','75','76'
  ];
  var file = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  var idx = files.indexOf(file);

  function makeLink(label, href, title) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    a.title = title;
    a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 8px;border-radius:8px;color:#313131;text-decoration:none;font:600 12px/1 system-ui,sans-serif;background:#fff;border:1px solid #d2d2d2;';
    return a;
  }

  var bar = document.createElement('div');
  bar.setAttribute('data-nav-bar', '1');
  bar.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483647;display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:12px;background:rgba(245, 245, 245, .96);border:1px solid #c1c1c1;box-shadow:0 6px 18px rgba(0,0,0,.12);font:12px/1 system-ui,sans-serif;color:#313131;backdrop-filter:blur(4px);';

  if (idx > 0) bar.appendChild(makeLink('←', files[idx - 1] + '.html', 'Écran précédent (' + files[idx - 1] + ')'));
  var label = document.createElement('span');
  label.textContent = file + ' / ' + files.length;
  label.style.cssText = 'min-width:52px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums;';
  label.title = 'Écran ' + file + ' sur ' + files.length;
  bar.appendChild(label);
  if (idx >= 0 && idx < files.length - 1) bar.appendChild(makeLink('→', files[idx + 1] + '.html', 'Écran suivant (' + files[idx + 1] + ')'));

  var planche = makeLink('Planche', '../index.html', 'Retour à la planche');
  planche.style.marginLeft = '4px';
  bar.appendChild(planche);

  var hide = document.createElement('button');
  hide.type = 'button';
  hide.textContent = '×';
  hide.title = 'Masquer';
  hide.style.cssText = 'margin-left:2px;width:24px;height:24px;border:0;border-radius:8px;background:transparent;color:#636363;cursor:pointer;font:16px/1 system-ui,sans-serif;';
  hide.onclick = function () { bar.remove(); };
  bar.appendChild(hide);

  function mount() { if (!document.body) return; document.body.appendChild(bar); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
