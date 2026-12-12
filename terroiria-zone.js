/* Terroiria – pages locales (collection Zones, /circuit-court/…).
   Le contenu (titres, listes de lieux, liens) est déjà dans le HTML pour Google.
   Ce script ajoute seulement l'habillage : badges de vérification, accordéons,
   filtres par type et par niveau, et la forme de la zone en fond. */
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var riche = document.querySelector('.tz-riche .w-richtext') || document.querySelector('.tz-riche');
  if (!riche) return;

  var SVG = function (inner, stroke) {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="' + stroke + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  };
  var NIVEAUX = {
    'vérifié sur place': { k: 'v', label: 'Vérifié sur place', pts: 3, ico: SVG('<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3Z"></path><path d="m8.5 12 2.5 2.5 4.5-5"></path>', '#1D2A20') },
    'validé par le lieu': { k: 'l', label: 'Validé par le lieu', pts: 2, ico: SVG('<path d="m5 12.5 4 4L19 6.5"></path>', '#FFFFFF') },
    'infos données par le lieu': { k: 'n', label: 'Infos données par le lieu', pts: 1, ico: SVG('<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1-4.2A8 8 0 1 1 20 12Z"></path><path d="M8.5 11h7M8.5 14h4.5"></path>', '#3F4D42') },
    'à découvrir': { k: 'x', label: 'À découvrir', pts: 0, ico: SVG('<circle cx="11" cy="11" r="6.5"></circle><path d="m20 20-4.2-4.2"></path>', '#3F4D42') }
  };
  var ORDRE_N = ['v', 'l', 'n', 'x'];
  var TYPES = {
    'amap': 'amap', 'magasin bio ou coopératif': 'bio', 'magasins bio ou coopératifs': 'bio',
    'épicerie': 'epicerie', 'épiceries': 'epicerie', 'ferme': 'ferme', 'fermes': 'ferme',
    'marché': 'marche', 'marchés': 'marche', 'boutique de producteurs': 'boutique', 'boutiques de producteurs': 'boutique'
  };
  var LIB_T = { amap: 'AMAP', bio: 'Magasins bio', epicerie: 'Épiceries', ferme: 'Fermes', marche: 'Marchés', boutique: 'Boutiques de producteurs' };
  var ORDRE_T = ['amap', 'bio', 'epicerie', 'ferme', 'boutique', 'marche'];

  function badge(n) {
    var j = '';
    for (var i = 0; i < 3; i++) j += '<i' + (i < n.pts ? ' class="on"' : '') + '></i>';
    return '<span class="tz-bdg tz-bdg-' + n.k + '"><span class="tz-bdg-i">' + n.ico + '</span>' + n.label + '<span class="tz-bdg-j" aria-hidden="true">' + j + '</span></span>';
  }
  function typeDuTitre(h) {
    var t = (h.textContent || '').replace(/\(\d+\)\s*$/, '').trim().toLowerCase();
    return TYPES[t] || null;
  }

  // 1. Lignes de lieux : « Nom · Type · niveau » -> badge + type en donnée
  var lieux = [];
  riche.querySelectorAll('li').forEach(function (li) {
    var last = li.lastChild;
    if (!last || last.nodeType !== 3) return;
    var m = last.nodeValue.match(/^(.*?)\s·\s([^·]+)$/);
    if (!m) return;
    var niv = NIVEAUX[m[2].trim().toLowerCase()];
    if (!niv) return;
    var avant = m[1];
    var typeTxt = avant.match(/·\s*([^·]+)\s*$/);
    if (typeTxt && TYPES[typeTxt[1].trim().toLowerCase()]) li.setAttribute('data-t', TYPES[typeTxt[1].trim().toLowerCase()]);
    last.nodeValue = avant + ' ';
    li.insertAdjacentHTML('beforeend', badge(niv));
    li.setAttribute('data-v', niv.k);
    lieux.push(li);
  });
  if (!lieux.length) return;

  // 2. Groupes « titre + liste » -> accordéons ouverts
  var groupes = [];
  Array.prototype.slice.call(riche.querySelectorAll('h3')).forEach(function (h3) {
    var ul = h3.nextElementSibling;
    if (!ul || ul.tagName !== 'UL' || !ul.querySelector('li[data-v]')) return;
    var t = typeDuTitre(h3);
    if (t) ul.querySelectorAll('li[data-v]').forEach(function (li) { if (!li.getAttribute('data-t')) li.setAttribute('data-t', t); });
    var d = document.createElement('details');
    d.className = 'tz-acc'; d.open = true;
    var s = document.createElement('summary');
    h3.parentNode.insertBefore(d, h3);
    s.appendChild(h3);
    s.insertAdjacentHTML('beforeend', '<span class="tz-chev" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D2A20" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg></span>');
    d.appendChild(s); d.appendChild(ul);
    groupes.push(d);
  });

  // 3. Filtres (seulement les valeurs présentes sur la page)
  var typesPresents = ORDRE_T.filter(function (t) { return lieux.some(function (li) { return li.getAttribute('data-t') === t; }); });
  var nivPresents = ORDRE_N.filter(function (k) { return lieux.some(function (li) { return li.getAttribute('data-v') === k; }); });
  var nivParK = {}; Object.keys(NIVEAUX).forEach(function (c) { nivParK[NIVEAUX[c].k] = NIVEAUX[c]; });
  var uid = 0;
  function bloc(nom, legende, valeurs, rendu, badges) {
    var h = '<fieldset><legend>' + legende + '</legend><div class="tz-ch' + (badges ? ' tz-ch-b' : '') + '">';
    h += '<label class="tz-on"><input type="radio" name="' + nom + '" value="" checked>Tous</label>';
    valeurs.forEach(function (v) { h += '<label><input type="radio" name="' + nom + '" value="' + v + '">' + rendu(v) + '</label>'; uid++; });
    return h + '</div></fieldset>';
  }
  var html = '';
  if (typesPresents.length > 1) html += bloc('tz-t', 'Type de lieu', typesPresents, function (t) { return LIB_T[t]; });
  if (nivPresents.length > 1) html += bloc('tz-v', 'Niveau de vérification', nivPresents, function (k) { return badge(nivParK[k]); }, true);
  if (!html) return;
  var form = document.createElement('div');
  form.className = 'tz-f'; form.setAttribute('role', 'group'); form.setAttribute('aria-label', 'Filtrer les lieux');
  form.innerHTML = html + '<p class="tz-compte" aria-live="polite"></p>';
  var cible = document.querySelector('.tz-riche');
  cible.parentNode.insertBefore(form, cible);
  var compte = form.querySelector('.tz-compte');

  function appliquer() {
    var t = (form.querySelector('input[name="tz-t"]:checked') || {}).value || '';
    var v = (form.querySelector('input[name="tz-v"]:checked') || {}).value || '';
    var n = 0;
    lieux.forEach(function (li) {
      var ok = (!t || li.getAttribute('data-t') === t) && (!v || li.getAttribute('data-v') === v);
      li.hidden = !ok; if (ok) n++;
    });
    groupes.forEach(function (d) { d.hidden = !d.querySelector('li[data-v]:not([hidden])'); });
    form.querySelectorAll('label').forEach(function (l) { l.classList.toggle('tz-on', l.querySelector('input').checked); });
    compte.textContent = (t || v) ? (n === 0 ? 'Aucun lieu ne correspond à ces filtres.' : n + (n > 1 ? ' lieux affichés' : ' lieu affiché')) : '';
  }
  form.addEventListener('change', appliquer);

  // 4. Forme de la zone en fond (fichier SVG du dépôt, par slug de page)
  var slug = (location.pathname.match(/\/circuit-court\/([a-z0-9-]+)/) || [])[1];
  var wrap = document.querySelector('.tz-wrap');
  var niveau = (document.querySelector('[data-tz-niveau]') || {}).getAttribute ? document.querySelector('[data-tz-niveau]').getAttribute('data-tz-niveau') : '';
  if (slug && wrap && BASE && window.fetch) {
    fetch(BASE + 'formes/' + slug + '.svg').then(function (r) { return r.ok ? r.text() : ''; }).then(function (svg) {
      if (!svg || svg.indexOf('<svg') !== 0) return;
      var f = document.createElement('div');
      f.className = 'tz-forme' + (/departement|type/.test(niveau) ? ' tz-forme--dep' : '');
      f.setAttribute('aria-hidden', 'true');
      f.innerHTML = '<div>' + svg + '</div>';
      wrap.insertBefore(f, wrap.firstChild);
    }).catch(function () {});
  }
})();
