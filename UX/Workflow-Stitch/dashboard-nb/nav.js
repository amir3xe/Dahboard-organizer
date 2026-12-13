/*
 * Navigation de la copie noir et blanc du tableau de bord (39).
 * Les cibles pointent vers ../originaux/NN.html pour ne pas dupliquer les 68 ecrans.
 */
(function () {
  'use strict';

  var PATHS = {
    'vue-densemble': 'self',
    'mes-evenements': 58,
    'inscriptions-dossiers': 43,
    'jour-j-retrait-dossards': 26,
    'finances-reversements': 29,
    'communications-coureurs': 43,
    'configuration-club-equipe': 8
  };

  var RULES = [
    ['simulateur financier', 30],
    ['creer une nouvelle epreuve', 70],
    ['gerer l epreuve', 18],
    ['ouvrir le registre complet', 43],
    ['inviter un benevole', 8],
    ['traiter', 43]
  ];

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['\u2019]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function href(target) {
    if (target === 'self') return 'index.html';
    var n = parseInt(target, 10);
    return '../originaux/' + (n < 10 ? '0' + n : String(n)) + '.html';
  }

  function targetFor(el) {
    var path = el.getAttribute('data-path');
    if (path && PATHS[path]) return PATHS[path];
    var text = normalize(el.innerText || el.textContent || '');
    for (var i = 0; i < RULES.length; i += 1) {
      if (text.indexOf(RULES[i][0]) !== -1) return RULES[i][1];
    }
    return null;
  }

  document.querySelectorAll('a, button, [role="button"]').forEach(function (el) {
    var target = targetFor(el);
    if (!target) return;
    el.setAttribute('data-nav-target', href(target));
    if (el.tagName === 'A') el.setAttribute('href', href(target));
    if (!el.hasAttribute('title')) el.setAttribute('title', 'Aller a l ecran ' + target);
  });

  document.addEventListener(
    'click',
    function (event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var el = event.target && event.target.closest ? event.target.closest('[data-nav-target]') : null;
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      location.href = el.getAttribute('data-nav-target');
    },
    true
  );
})();
