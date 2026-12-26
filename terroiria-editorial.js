/* Guides et Actus de Terroiria : sommaire, enregistrement, filtres, recherche. Rien n'est envoyé : tout reste sur l'appareil. */
(function () {
  var d = document, base = d.currentScript ? d.currentScript.src.replace(/[^/]*$/, '') : '', page = d.querySelector('[data-te=page]'); if (!page) return;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function lire(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function sansAccent(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').toLowerCase(); }
  var chemin = location.pathname.replace(/\/$/, '');

  // Sommaire « Sur cette page »
  var som = $('.te-som'), corps = $('[data-te=corps]');
  if (som && corps) {
    var titres = $$('h2', corps), pris = {};
    if (titres.length < 2) som.remove(); else {
      titres.forEach(function (h) {
        var id = sansAccent(h.textContent).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'partie';
        while (pris[id]) id += '-2'; pris[id] = 1; h.id = id;
        var a = d.createElement('a'); a.href = '#' + id; a.textContent = h.textContent; $('nav', som).appendChild(a);
      });
      var grand = window.matchMedia('(min-width:901px)'), regler = function () { som.open = grand.matches; };
      regler(); if (grand.addEventListener) grand.addEventListener('change', regler);
      if ('IntersectionObserver' in window) {
        var o = new IntersectionObserver(function (l) { l.forEach(function (x) { if (!x.isIntersecting) return; $$('a', som).forEach(function (a) { if (a.hash === '#' + x.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }); }, { rootMargin: '-10% 0px -70% 0px' });
        titres.forEach(function (h) { o.observe(h); });
      }
    }
  }

  // J'aime, partager, enregistrer
  var ba = $('.te-ba'), dit = $('.te-dit');
  function dire(t) { if (dit) dit.textContent = t; }
  function bascule(b, cle, oui, non) {
    if (!b) return; var l = lire(cle), on = l.indexOf(chemin) > -1;
    function peindre() { b.setAttribute('aria-pressed', String(on)); if (oui) b.querySelector('span').textContent = on ? oui : non; }
    peindre();
    b.addEventListener('click', function () {
      l = lire(cle).filter(function (x) { return x !== chemin; }); on = !on; if (on) l.push(chemin);
      if (!ecrire(cle, l)) { on = !on; dire('Ton navigateur bloque l’enregistrement.'); return; }
      peindre(); if (oui) dire(on ? 'Enregistré sur cet appareil.' : 'Retiré de tes guides.');
    });
  }
  if (ba) {
    d.body.classList.toggle('te-guide', !!$('.te-garde', ba));
    bascule($('.te-aime', ba), 'tr-aime'); bascule($('.te-garde', ba), 'tr-guides', 'Enregistré', 'Enregistrer');
  }
  $$('.te-partage').forEach(function (b) {
    b.addEventListener('click', function () {
      var u = location.origin + chemin;
      if (navigator.share) { navigator.share({ title: d.title, url: u }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { dire('Lien copié.'); var t = b.textContent; if (!dit) { b.textContent = 'Lien copié'; setTimeout(function () { b.textContent = t; }, 2000); } }, function () { dire(u); });
      else dire(u);
    });
  });

  // Listes : thèmes, recherche, guides enregistrés
  var cartes = $$('[data-te=carte]'); 
  if ($('[data-te=grille]') || $('.te-fi')) {
    var fi = $('.te-fi'), ch = $('.te-rech input'), theme = '', mot = '', miens = false, vide = $('.te-vide');
    var th = function (c) { var t = $('[data-te=theme]', c); return t ? t.textContent.trim() : ''; }, lien = function (c) { return (c.getAttribute('href') || '').replace(/\/$/, ''); };
    var appliquer = function () {
      var g = lire('tr-guides'), n = 0;
      cartes.forEach(function (c) { var v = (!theme || th(c) === theme) && (!mot || sansAccent(c.textContent).indexOf(mot) > -1) && (!miens || g.indexOf(lien(c)) > -1); (c.closest('[role=listitem]') || c).classList.toggle('te-cache', !v); if (v) n++; });
      var une = false; cartes.forEach(function (c) { var b = c.closest('[role=listitem]') || c, o = !une && !b.classList.contains('te-cache'); b.classList.toggle('te-une', o); if (o) une = true; });
      if (vide) { vide.hidden = n > 0; vide.textContent = miens ? 'Tu n’as pas encore enregistré de guide sur cet appareil.' : 'Rien ne correspond. Essaie un autre mot.'; }
    };
    if (fi) {
      var noms = []; cartes.forEach(function (c) { var t = th(c); if (t && noms.indexOf(t) < 0) noms.push(t); });
      if (noms.length > 1) [''].concat(noms).forEach(function (t) {
        var b = d.createElement('button'), s = d.createElement('span'); b.type = 'button'; b.textContent = t || 'Tous'; s.textContent = t ? cartes.filter(function (c) { return th(c) === t; }).length : cartes.length; b.appendChild(s);
        b.setAttribute('aria-pressed', String(!t)); b.addEventListener('click', function () { theme = t; miens = false; $$('button', fi).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); appliquer(); }); fi.appendChild(b);
      });
    }
    if (ch) { ch.form.addEventListener('submit', function (e) { e.preventDefault(); }); ch.addEventListener('input', function () { mot = sansAccent(ch.value.trim()); miens = false; appliquer(); }); }
    var mes = $('.te-mes button'); if (mes) mes.addEventListener('click', function () { miens = !miens; mes.textContent = miens ? 'Voir tous les guides' : 'Ouvrir mes guides'; appliquer(); $('[data-te=haut]').scrollIntoView({ block: 'start' }); });
    appliquer();
  }

  // Dessins et vignettes vidéo : l'article ne donne que le nom du fichier, l'adresse complète est ajoutée ici
  var edito = function (n) { return base + 'edito/' + n; };
  $$('img[data-v]').forEach(function (i) { i.loading = 'lazy'; i.src = edito(i.getAttribute('data-v')); });
  $$('.te-video[data-v]').forEach(function (v) {
    var t = $('.te-vn', v), b = d.createElement('button'); b.type = 'button'; b.className = 'te-vb'; b.setAttribute('aria-label', 'Lire la vidéo : ' + (t ? t.textContent : ''));
    b.innerHTML = '<img alt="" width="540" height="960" loading="lazy"><svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="#F5B800"/><path d="M29 22v28l23-14Z" fill="#1D2A20"/></svg>';
    b.firstChild.src = edito(v.getAttribute('data-v')); v.insertBefore(b, v.firstChild);
  });

  // Vidéos : le lecteur d'Instagram n'est chargé qu'au clic (aucun cookie avant)
  $$('.te-video[data-reel]').forEach(function (v) {
    var b = $('.te-vb', v); if (!b) return;
    b.addEventListener('click', function () {
      var f = d.createElement('iframe'); f.src = 'https://www.instagram.com/reel/' + v.getAttribute('data-reel') + '/embed/'; f.title = (b.getAttribute('aria-label') || 'Vidéo').replace('Lire la vidéo : ', 'Vidéo : ');
      f.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture'); f.setAttribute('allowfullscreen', ''); v.classList.add('te-lu'); v.replaceChild(f, b); f.focus();
    });
  });

  // Bloc « De saison » : visible seulement si la liste du mois est prête
  var mois = new Date().getMonth() + 1;
  $$('.te-saison[data-mois]').forEach(function (s) { s.hidden = +s.getAttribute('data-mois') !== mois; });
  // Dessins et bouton « Plus » ajoutés à la liste du mois (la liste des noms reste lisible sans script)
  $$('.te-saison:not([hidden]) .te-sa').forEach(function (u) {
    var l = $$('li', u);
    l.forEach(function (li, i) {
      var im = d.createElement('img'); im.src = base + 'saison/' + sansAccent(li.textContent.trim()).replace(/[^a-z0-9]+/g, '-') + '.svg'; im.alt = ''; im.width = im.height = 72; im.loading = 'lazy'; im.onerror = function () { im.remove(); }; li.insertBefore(im, li.firstChild);
      if (i > 6) { li.className = 'sup'; li.hidden = true; }
    });
    if (l.length > 7) { var p = d.createElement('li'); p.className = 'pl'; p.innerHTML = '<button type="button" aria-expanded="false"><svg class="pv" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Plus</span></button>'; u.insertBefore(p, l[7]); }
  });
  $$('.te-sa .pl button').forEach(function (b) { b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(o)); b.querySelector('span').textContent = o ? 'Moins' : 'Plus'; $$('.sup', b.closest('ul')).forEach(function (l) { l.hidden = !o; }); }); });
})();
