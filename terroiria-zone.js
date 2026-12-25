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

  // 0. Chiffres à côté des liens vers les autres pages locales : toujours à jour (compteurs.json, régénéré à chaque import)
  if (window.fetch) {
    fetch('https://cdn.jsdelivr.net/gh/terroiriafr/terroiria-cdn@main/compteurs.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (c) {
      riche.querySelectorAll('li > a[href*="/circuit-court/"]').forEach(function (a) {
        var s = /\/circuit-court\/([a-z0-9-]+)/.exec(a.getAttribute('href') || ''), n = s && c[s[1]], x = a.nextSibling;
        if (n && x && x.nodeType === 3 && /^\s*\(\d+( lieux)?\)\s*$/.test(x.nodeValue)) x.nodeValue = x.nodeValue.replace(/\d+/, n);
      });
    }).catch(function () {});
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
    d.setAttribute('data-c', (h3.textContent || '').replace(/\(\d+\)\s*$/, '').trim());
    var lienC = h3.querySelector('a'); if (lienC) d.setAttribute('data-href', lienC.getAttribute('href'));
    var s = document.createElement('summary');
    h3.parentNode.insertBefore(d, h3);
    s.appendChild(h3);
    s.insertAdjacentHTML('beforeend', '<span class="tz-chev" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D2A20" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg></span>');
    d.appendChild(s); d.appendChild(ul);
    groupes.push(d);
  });

  // 2 bis. Paris : arrondissements dans l'ordre 1er → 20e (groupes et listes de liens)
  var numArr = function (t) { var m = /^\s*Paris\s+(\d+)/.exec(t || ''); return m ? +m[1] : 0; };
  if (/\/circuit-court\/[a-z-]*paris/.test(location.pathname)) {
    var parents = [];
    groupes.forEach(function (d) { if (numArr(d.getAttribute('data-c')) && parents.indexOf(d.parentNode) < 0) parents.push(d.parentNode); });
    parents.forEach(function (p) {
      var gs = groupes.filter(function (d) { return d.parentNode === p && numArr(d.getAttribute('data-c')); });
      if (gs.length < 2) return;
      var repere = document.createComment('tz'); p.insertBefore(repere, gs[0]);
      gs.sort(function (a, b) { return numArr(a.getAttribute('data-c')) - numArr(b.getAttribute('data-c')); })
        .forEach(function (d) { p.insertBefore(d, repere); });
      p.removeChild(repere);
    });
    riche.querySelectorAll('ul').forEach(function (ul) {
      var lis = Array.prototype.slice.call(ul.children);
      if (lis.length < 2 || !lis.every(function (li) { return numArr(li.textContent); })) return;
      lis.sort(function (a, b) { return numArr(a.textContent) - numArr(b.textContent); }).forEach(function (li) { ul.appendChild(li); });
    });
    riche.querySelectorAll('h2').forEach(function (h) { if (/arrondissements les plus fournis/i.test(h.textContent)) h.textContent = 'Par arrondissement'; });
  }

  var niveau = (document.querySelector('[data-tz-niveau]') || { getAttribute: function () { return ''; } }).getAttribute('data-tz-niveau') || '';

  // 3. Filtres (seulement les valeurs présentes sur la page)
  var typesPresents = ORDRE_T.filter(function (t) { return lieux.some(function (li) { return li.getAttribute('data-t') === t; }); });
  var nivPresents = ORDRE_N.filter(function (k) { return lieux.some(function (li) { return li.getAttribute('data-v') === k; }); });
  var nivParK = {}; Object.keys(NIVEAUX).forEach(function (c) { nivParK[NIVEAUX[c].k] = NIVEAUX[c]; });
  var sansAccent = function (x) { return String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var esc = function (x) { return String(x).replace(/[<&"]/g, ''); };
  var LOUPE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5C6B5F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m20 20-4.2-4.2"></path></svg>';
  function bloc(nom, legende, valeurs, rendu, badges) {
    var h = '<fieldset><legend>' + legende + '</legend><div class="tz-ch' + (badges ? ' tz-ch-b' : '') + '">';
    h += '<label class="tz-on"><input type="radio" name="' + nom + '" value="" checked>Tous</label>';
    valeurs.forEach(function (v) { h += '<label><input type="radio" name="' + nom + '" value="' + v + '">' + rendu(v) + '</label>'; });
    return h + '</div></fieldset>';
  }
  function cases(nom, legende, valeurs) {
    var h = '<fieldset><legend>' + legende + '</legend><div class="tz-ch">';
    valeurs.forEach(function (v) { h += '<label><input type="checkbox" name="' + nom + '" value="' + v[0] + '">' + v[1] + '</label>'; });
    return h + '</div></fieldset>';
  }
  // Nom du lieu (texte avant le premier « · ») pour la recherche
  lieux.forEach(function (li) {
    var a = li.querySelector('a');
    li.setAttribute('data-q', sansAccent((a ? a.textContent : li.textContent.split('·')[0]) + ' ' + ((li.closest('details.tz-acc') || { getAttribute: function () { return ''; } }).getAttribute('data-c') || '')));
  });

  var communes = groupes.filter(function (d) { return !typeDuTitre(d.querySelector('h3')); });
  var avecCommunes = /departement|type/.test(niveau) && communes.length > 3;
  var estParis = /\/circuit-court\/[a-z-]*paris/.test(location.pathname);
  var html = '<div class="tz-f-l1"><label class="tz-rech"><span class="tz-vh">Chercher un lieu</span>' + LOUPE +
    '<input type="search" name="tz-q" placeholder="Chercher un lieu par son nom" autocomplete="off"></label>';
  if (avecCommunes) {
    html += '<div class="tz-dd-f"><span class="tz-vh" id="tz-dd-l">' + (estParis ? 'Arrondissement' : 'Commune') + '</span><div class="tz-dd">' +
      '<button type="button" class="tz-dd-b" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="tz-dd-l tz-dd-v"><span id="tz-dd-v">' + (estParis ? 'Tous les arrondissements' : 'Toutes les communes') + '</span>' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D2A20" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button>' +
      '<div class="tz-dd-p" hidden><label class="tz-dd-s"><span class="tz-vh">Chercher</span><input type="search" placeholder="Chercher ' + (estParis ? 'un arrondissement' : 'une commune') + '" autocomplete="off"></label>' +
      '<ul role="listbox" aria-label="' + (estParis ? 'Arrondissements' : 'Communes') + '" tabindex="-1"></ul></div></div></div>';
  }
  html += '</div><p class="tz-dd-lien" hidden></p>';
  if (typesPresents.length > 1) html += bloc('tz-t', 'Type de lieu', typesPresents, function (t) { return LIB_T[t]; });
  if (nivPresents.length > 1) html += bloc('tz-v', 'Niveau de vérification', nivPresents, function (k) { return badge(nivParK[k]); }, true);
  html += '<button type="button" class="tz-plus" aria-expanded="false" aria-controls="tz-plus-p"><span>Plus de filtres</span><i class="tz-plus-n" hidden></i>' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D2A20" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button>' +
    '<div class="tz-plus-p" id="tz-plus-p" hidden>' +
    '<label class="tz-sw"><input type="checkbox" name="tz-o" role="switch"><span class="tz-sw-t" aria-hidden="true"></span>Ouvert maintenant</label>' +
    cases('tz-p', 'Produits', [['L', 'Légumes'], ['F', 'Fruits'], ['O', 'Œufs'], ['X', 'Fromages et laitages'], ['P', 'Pain'], ['M', 'Miel'], ['E', 'Épicerie'], ['VBAR', 'Viande']]) +
    cases('tz-e', 'Engagements', [['b', 'Bio'], ['c', 'Vrac'], ['p', 'Petits producteurs']]) +
    '<p class="tz-plus-note">Produits, engagements et horaires d’après les informations publiques ou données par le lieu : vérifie avant de te déplacer.</p></div>' +
    '<div class="tz-bas"><p class="tz-compte" aria-live="polite"></p><button type="button" class="tz-eff" hidden>Tout effacer</button>' +
    (groupes.length > 1 ? '<button type="button" class="tz-repl">Tout replier</button>' : '') + '</div>';

  var form = document.createElement('div');
  form.className = 'tz-f'; form.setAttribute('role', 'group'); form.setAttribute('aria-label', 'Filtrer les lieux');
  form.innerHTML = html;
  var cible = document.querySelector('.tz-riche');
  cible.parentNode.insertBefore(form, cible);
  var compte = form.querySelector('.tz-compte'), eff = form.querySelector('.tz-eff'), repl = form.querySelector('.tz-repl'),
    rechL = form.querySelector('input[name="tz-q"]'), plus = form.querySelector('.tz-plus'), plusP = form.querySelector('.tz-plus-p'),
    plusN = form.querySelector('.tz-plus-n');
  var vide = document.createElement('div'); vide.className = 'tz-vide'; vide.hidden = true;
  vide.innerHTML = '<p>Aucun lieu ne correspond à ces filtres.</p><button type="button" class="tz-eff2">Tout effacer</button>';
  cible.parentNode.insertBefore(vide, cible);

  // Données de la carte (produits, engagements, horaires) : chargées seulement si on en a besoin
  var DONNEES = 'https://cdn.jsdelivr.net/gh/terroiriafr/terroiria-cdn@main/lieux.json';
  var parSlug = null, chargement = null;
  function charger() {
    if (chargement) return chargement;
    chargement = fetch(DONNEES).then(function (r) { return r.json(); }).then(function (d) {
      parSlug = {}; var parNom = {};
      (d.lieux || []).forEach(function (x) { var o = { p: x[8] || '', e: x[9] || '', c: x[10] || '' }; parSlug[x[2]] = o; parNom[sansAccent(x[1]) + '|' + sansAccent(x[4])] = o; });
      lieux.forEach(function (li) {
        var a = li.querySelector('a'), m = a && /\/lieux\/([^/?#]+)/.exec(a.getAttribute('href') || '');
        var g = li.closest('details.tz-acc'), com = g ? sansAccent(g.getAttribute('data-c')) : '';
        li._d = (m && parSlug[m[1]]) || parNom[sansAccent((a ? a.textContent : li.textContent.split('·')[0]).trim()) + '|' + com] || null;
      });
      statuts();
    }).catch(function () { chargement = null; });
    return chargement;
  }
  // « Ouvert maintenant » à l'heure de Paris, à partir du code de créneaux (lundi = 0)
  function maintenant() {
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday) * 1440 + (+p.hour % 24) * 60 + (+p.minute);
  }
  function etat(code, t) {
    if (!code) return null;
    var res = 'ferme';
    String(code).split(',').forEach(function (c) {
      var m = /^([0-6])([0-2]\d)([0-5]\d)([0-2]\d)([0-5]\d)$/.exec(c.trim()); if (!m) return;
      var s = +m[1] * 1440 + (+m[2]) * 60 + (+m[3]), e = +m[1] * 1440 + (+m[4]) * 60 + (+m[5]);
      if (e <= s) e += 1440;
      [t, t + 10080].forEach(function (x) { if (x >= s && x < e) res = (e - x <= 30 && res !== 'ouvert') ? 'bientot' : 'ouvert'; });
    });
    return res;
  }
  var LIB_E = { ouvert: 'Ouvert', bientot: 'Ferme bientôt', ferme: 'Fermé' };
  function statuts() {
    var t = maintenant();
    lieux.forEach(function (li) {
      var st = li._d ? etat(li._d.c, t) : null, s = li.querySelector('.tz-st');
      li._st = st;
      if (!st) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('span'); li.appendChild(s); }
      s.className = 'tz-st tz-st-' + st; s.textContent = LIB_E[st];
    });
  }
  if ('requestIdleCallback' in window) requestIdleCallback(function () { charger(); }, { timeout: 4000 }); else setTimeout(charger, 1500);
  setInterval(function () { if (parSlug) { statuts(); appliquer(true); } }, 60000);

  var communeChoisie = '';
  function valeurs(nom) { return Array.prototype.map.call(form.querySelectorAll('input[name="' + nom + '"]:checked'), function (i) { return i.value; }); }
  function appliquer(silencieux) {
    var t = (form.querySelector('input[name="tz-t"]:checked') || {}).value || '';
    var v = (form.querySelector('input[name="tz-v"]:checked') || {}).value || '';
    var q = sansAccent(rechL.value.trim()), c = communeChoisie;
    var ps = valeurs('tz-p'), es = valeurs('tz-e'), o = !!form.querySelector('input[name="tz-o"]:checked');
    var avances = ps.length + es.length + (o ? 1 : 0);
    if (avances && !parSlug) { compte.textContent = 'Chargement des informations…'; charger().then(function () { appliquer(); }); return; }
    var n = 0;
    lieux.forEach(function (li) {
      var g = li.closest('details.tz-acc'), d = li._d;
      var ok = (!t || li.getAttribute('data-t') === t) && (!v || li.getAttribute('data-v') === v) &&
        (!c || (g && g.getAttribute('data-c') === c)) && (!q || li.getAttribute('data-q').indexOf(q) !== -1) &&
        (!ps.length || (d && ps.every(function (p) { return p.split('').some(function (x) { return d.p.indexOf(x) !== -1; }); }))) &&
        (!es.length || (d && es.every(function (e) { return d.e.indexOf(e) !== -1; }))) &&
        (!o || li._st === 'ouvert' || li._st === 'bientot');
      li.hidden = !ok; if (ok) n++;
    });
    var actifs = !!(t || v || c || q || avances);
    groupes.forEach(function (d) { d.hidden = !d.querySelector('li[data-v]:not([hidden])'); if (actifs && !d.hidden && !silencieux) d.open = true; });
    // Les sections de liens et d'explications s'effacent pendant une recherche, pour aller droit aux lieux
    riche.classList.toggle('tz-filtre', actifs);
    form.querySelectorAll('.tz-ch label').forEach(function (l) { l.classList.toggle('tz-on', l.querySelector('input').checked); });
    plusN.hidden = !avances; plusN.textContent = avances;
    compte.textContent = n + (n > 1 ? ' lieux' : ' lieu') + (actifs ? (n > 1 ? ' affichés' : ' affiché') + ' sur ' + lieux.length : '');
    eff.hidden = !actifs; vide.hidden = n !== 0;
    if (barreN) barreN.textContent = compte.textContent;
    if (!silencieux) memoriser(t, v, c, q, ps, es, o);
    majRepl();
  }
  function effacer() {
    form.querySelectorAll('input[type="radio"][value=""]').forEach(function (i) { i.checked = true; });
    form.querySelectorAll('input[type="checkbox"]').forEach(function (i) { i.checked = false; });
    rechL.value = ''; if (choisirCommune) choisirCommune(''); else { communeChoisie = ''; appliquer(); }
  }
  form.addEventListener('change', function (e) { if (e.target.name !== 'tz-q') appliquer(); });
  var minuteur; rechL.addEventListener('input', function () { clearTimeout(minuteur); minuteur = setTimeout(appliquer, 120); });
  eff.addEventListener('click', effacer); vide.querySelector('button').addEventListener('click', effacer);
  plus.addEventListener('click', function () {
    var o = plusP.hidden; plusP.hidden = !o; plus.setAttribute('aria-expanded', o ? 'true' : 'false'); plus.classList.toggle('tz-plus-o', o);
    if (o) charger();
  });
  function majRepl() {
    if (!repl) return;
    var vis = groupes.filter(function (d) { return !d.hidden; });
    repl.textContent = vis.length && vis.every(function (d) { return !d.open; }) ? 'Tout déplier' : 'Tout replier';
  }
  if (repl) {
    repl.addEventListener('click', function () { var ouvrir = repl.textContent === 'Tout déplier'; groupes.forEach(function (d) { d.open = ouvrir; }); majRepl(); });
    groupes.forEach(function (d) { d.addEventListener('toggle', majRepl); });
  }

  // Filtres gardés dans l'adresse : on peut partager une recherche ou revenir dessus
  function memoriser(t, v, c, q, ps, es, o) {
    if (!window.history || !history.replaceState) return;
    var u = new URLSearchParams();
    if (c) u.set('c', c); if (t) u.set('t', t); if (v) u.set('v', v); if (q) u.set('q', rechL.value.trim());
    if (ps.length) u.set('p', ps.join(',')); if (es.length) u.set('e', es.join('')); if (o) u.set('o', '1');
    var s = u.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }

  var choisirCommune = null;
  if (avecCommunes) {
    var dd = form.querySelector('.tz-dd'), btn = dd.querySelector('.tz-dd-b'), pan = dd.querySelector('.tz-dd-p'),
      liste = pan.querySelector('ul'), rech = pan.querySelector('input'), val = dd.querySelector('#tz-dd-v'),
      lienP = form.querySelector('.tz-dd-lien');
    var opts = [{ c: '', n: lieux.length, lib: estParis ? 'Tous les arrondissements' : 'Toutes les communes' }].concat(communes.map(function (d) {
      return { c: d.getAttribute('data-c'), n: d.querySelectorAll('li[data-v]').length, href: d.getAttribute('data-href'), lib: d.getAttribute('data-c') };
    }).sort(function (a, b) { return estParis ? numArr(a.c) - numArr(b.c) : a.c.localeCompare(b.c, 'fr', { numeric: true }); }));
    opts.forEach(function (o, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'tz-dd-o' + i; li.setAttribute('data-i', i);
      li.innerHTML = '<span>' + esc(o.lib) + '</span><span class="tz-dd-n">' + o.n + '</span>';
      li.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      liste.appendChild(li);
    });
    var visibles = function () { return Array.prototype.filter.call(liste.children, function (li) { return !li.hidden; }); };
    var marquer = function (li) {
      Array.prototype.forEach.call(liste.children, function (x) { x.classList.toggle('tz-dd-a', x === li); });
      if (li) { rech.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
    };
    var fermer = function (rendreFocus) { pan.hidden = true; btn.setAttribute('aria-expanded', 'false'); dd.classList.remove('tz-dd-o'); if (rendreFocus) btn.focus(); };
    var filtrerListe = function () {
      var q = sansAccent(rech.value.trim());
      Array.prototype.forEach.call(liste.children, function (li, i) { li.hidden = !!q && (i === 0 || sansAccent(opts[i].lib).indexOf(q) === -1); });
      marquer(visibles()[0]);
    };
    var ouvrir = function () {
      pan.hidden = false; btn.setAttribute('aria-expanded', 'true'); dd.classList.add('tz-dd-o');
      rech.value = ''; filtrerListe(); rech.focus(); marquer(liste.querySelector('[aria-selected="true"]'));
    };
    var choisir = function (li, sansFocus) {
      var o = opts[+li.getAttribute('data-i')];
      communeChoisie = o.c; val.textContent = o.lib;
      Array.prototype.forEach.call(liste.children, function (x) { x.setAttribute('aria-selected', x === li ? 'true' : 'false'); });
      dd.classList.toggle('tz-dd-choisi', !!o.c);
      if (o.href) { lienP.innerHTML = '<a href="' + esc(o.href) + '">Ouvrir la page ' + esc(o.lib) + ' →</a>'; lienP.hidden = false; } else lienP.hidden = true;
      if (!pan.hidden) fermer(!sansFocus); appliquer();
    };
    choisirCommune = function (c) {
      var i = 0; opts.forEach(function (o, k) { if (o.c === c) i = k; });
      choisir(liste.children[i], true);
    };
    btn.addEventListener('click', function () { pan.hidden ? ouvrir() : fermer(true); });
    rech.addEventListener('input', filtrerListe);
    rech.addEventListener('keydown', function (e) {
      var vs = visibles(), cur = liste.querySelector('.tz-dd-a'), i = vs.indexOf(cur);
      if (e.key === 'ArrowDown') { e.preventDefault(); marquer(vs[Math.min(i + 1, vs.length - 1)]); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marquer(vs[Math.max(i - 1, 0)]); }
      else if (e.key === 'Enter') { e.preventDefault(); if (cur) choisir(cur); }
      else if (e.key === 'Escape') { e.preventDefault(); fermer(true); }
    });
    liste.addEventListener('click', function (e) { var li = e.target.closest('[role="option"]'); if (li) choisir(li); });
    document.addEventListener('click', function (e) { if (!pan.hidden && !dd.contains(e.target)) fermer(false); });
  }

  // Barre flottante en verre : nombre de lieux, retour aux filtres, haut de page
  var barre = document.createElement('div'), barreN = null;
  barre.className = 'tz-barre'; barre.setAttribute('aria-hidden', 'true');
  barre.innerHTML = '<span class="tz-barre-n"></span><button type="button" tabindex="-1" class="tz-barre-f">Filtres</button>' +
    '<button type="button" tabindex="-1" class="tz-barre-h" aria-label="Haut de page"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D2A20" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"></path></svg></button>';
  document.body.appendChild(barre); barreN = barre.querySelector('.tz-barre-n');
  var douce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  barre.querySelector('.tz-barre-f').addEventListener('click', function () { form.scrollIntoView({ behavior: douce, block: 'start' }); setTimeout(function () { rechL.focus({ preventScroll: true }); }, 400); });
  barre.querySelector('.tz-barre-h').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: douce }); });
  if ('IntersectionObserver' in window) {
    var fin = document.querySelector('.tz-encart') || document.querySelector('.tf-ft');
    var formVu = true, finVue = false;
    var maj = function () { var on = !formVu && !finVue; barre.classList.toggle('tz-barre-on', on); barre.setAttribute('aria-hidden', on ? 'false' : 'true'); barre.querySelectorAll('button').forEach(function (b) { b.tabIndex = on ? 0 : -1; }); };
    new IntersectionObserver(function (e) { formVu = e[0].isIntersecting || e[0].boundingClientRect.top > 0; maj(); }).observe(form);
    if (fin) new IntersectionObserver(function (e) { finVue = e[0].isIntersecting; maj(); }).observe(fin);
  }

  // Filtres repris de l'adresse
  var u = new URLSearchParams(location.search);
  ['t', 'v'].forEach(function (k) { var x = u.get(k), i = x && form.querySelector('input[name="tz-' + k + '"][value="' + x.replace(/[^a-z]/g, '') + '"]'); if (i) i.checked = true; });
  if (u.get('q')) rechL.value = u.get('q');
  (u.get('p') || '').split(',').forEach(function (x) { var i = x && form.querySelector('input[name="tz-p"][value="' + x.replace(/[^A-Z]/g, '') + '"]'); if (i) i.checked = true; });
  (u.get('e') || '').split('').forEach(function (x) { var i = form.querySelector('input[name="tz-e"][value="' + x.replace(/[^a-z]/g, '') + '"]'); if (i) i.checked = true; });
  if (u.get('o')) form.querySelector('input[name="tz-o"]').checked = true;
  if ((u.get('p') || u.get('e') || u.get('o')) && plusP.hidden) plus.click();
  if (u.get('c') && choisirCommune) choisirCommune(u.get('c')); else appliquer(true);

  // 4. Forme de la zone en fond (fichier SVG du dépôt, par slug de page)
  var slug = (location.pathname.match(/\/circuit-court\/([a-z0-9-]+)/) || [])[1];
  var wrap = document.querySelector('.tz-wrap');
  if (slug && wrap && BASE && window.fetch) {
    fetch(BASE + 'formes/' + slug + '.svg').then(function (r) { return r.ok ? r.text() : ''; }).then(function (svg) {
      if (!svg || svg.indexOf('<svg') !== 0) return;
      var f = document.createElement('div');
      f.className = 'tz-forme' + (/departement|type/.test(niveau) ? ' tz-forme--dep' : '');
      f.setAttribute('aria-hidden', 'true');
      f.innerHTML = '<div>' + svg + '</div>';
      // Sur ordinateur la forme est en fond (position absolue) ; sur téléphone elle s'affiche centrée, juste avant le bouton « Voir sur la carte »
      var intro = wrap.querySelector('.tz-intro');
      if (intro) intro.parentNode.insertBefore(f, intro.nextSibling); else wrap.insertBefore(f, wrap.firstChild);
    }).catch(function () {});
  }
})();
