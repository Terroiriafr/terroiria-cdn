/* Terroiria – finitions validées par Jules le 18/12/2026 (canevas « Pistes de finition »)
   Chargé sur tout le site (code de pied de page du site).
   1. Boutons : piste A (sobres et tactiles, coins 12 px, s'enfoncent d'1 px)
      + barre du bas en verre givré sur téléphone (piste C)
   2. Chargements : soleil du logo pour la carte et « Autour de moi » (piste B),
      squelette avec reflet puis fondu pour le reste (piste A)
   3. Mouvements : pastille des onglets qui glisse, accordéons en douceur,
      coche tracée dans les confirmations, contour vert au survol des lieux (sans inclinaison 3D)
   4. Geste signature : sur l'accueil, la carte d'Île-de-France plonge dans le département choisi,
      puis la page du département s'ouvre avec sa forme qui se pose en fond.
   Tout mouvement s'arrête si le visiteur a demandé moins d'animations. */
(function () {
  if (window.__trFin) return; window.__trFin = 1;
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I = '!important';
  var BTN = '.tf-btn,.tz-bt,.trq-btn,.trs-btn,.trc-ok,.trc-go,a.bt,.tr-menu-cta';
  function sel(s, suf) { return s.split(',').map(function (x) { return x + suf; }).join(','); }
  var css = [
    // 1. Boutons – piste A
    BTN + '{border-radius:12px' + I + ';transition:background-color .15s ease,box-shadow .15s ease,transform .15s ease' + I + '}',
    sel(BTN, ':active') + '{transform:translateY(1px)' + I + '}',
    sel(BTN, ':focus-visible') + '{outline:3px solid #F5B800' + I + ';outline-offset:3px}',
    '.tz-bt:not(.tz-bt-ghost){background:#1F5A2C' + I + '}',
    '.tf-green:hover,.tz-bt:not(.tz-bt-ghost):hover,.trq-btn--vert:hover{background:#174723' + I + '}',
    '.tf-sun:hover,.trc-ok:hover,a.bt:hover{background:#E8AE00' + I + '}',
    '.tf-ghost:hover,.tz-bt-ghost:hover{box-shadow:inset 0 0 0 1.5px #1F5A2C' + I + '}',
    // 1 bis. Barre du bas en verre givré (téléphone)
    '@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){@media (max-width:767px){' +
      '.tz-barre,.tr-barre{background:rgba(255,255,255,.72)' + I + ';-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 10px 30px -14px rgba(29,42,32,.45),inset 0 0 0 1px rgba(255,255,255,.75)' + I + '}' +
    '}}',
    // 2. Chargement de la carte et « Autour de moi » – soleil qui se lève
    '.tr-soleil{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(251,247,236,.88);font:700 15px/1.3 "Bricolage Grotesque",system-ui,sans-serif;color:#3F4D42;text-align:center;padding:16px;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .3s ease,visibility 0s linear .3s}',
    '.trc:not([data-tr-carte-prete]) .tr-soleil:not(.fini),.tr-soleil.on{opacity:1;visibility:visible;transition:opacity .3s ease}',
    '.tr-soleil .tr-so{animation:trLeve 1.4s ease-in-out infinite alternate}',
    '@keyframes trLeve{from{transform:translateY(10px)}to{transform:translateY(-2px)}}',
    '.tr-soleil .tr-pts{animation:trClign 1.2s ease-in-out infinite}',
    '@keyframes trClign{50%{opacity:.25}}',
    // 2 bis. Liste : les fiches arrivent en fondu après le squelette
    '.trc[data-tr-pret] .trc-liste>*{animation:trFondu .35s cubic-bezier(.2,.8,.2,1) both}',
    '.trc[data-tr-pret] .trc-liste>*:nth-child(2){animation-delay:.05s}.trc[data-tr-pret] .trc-liste>*:nth-child(3){animation-delay:.1s}.trc[data-tr-pret] .trc-liste>*:nth-child(4){animation-delay:.15s}.trc[data-tr-pret] .trc-liste>*:nth-child(5){animation-delay:.2s}',
    '@keyframes trFondu{from{opacity:0;transform:translateY(8px)}}',
    // 3.1 Onglets de la page d'un lieu : pastille jaune qui glisse
    '.tf-tabs>div{position:relative}',
    '.tr-curseur{position:absolute;left:0;top:0;height:0;width:0;border-radius:999px;background:#F5B800;z-index:0;pointer-events:none;transition:transform .25s cubic-bezier(.3,.7,.2,1),width .25s cubic-bezier(.3,.7,.2,1),opacity .2s ease}',
    '.tr-glisse .tf-tab{position:relative;z-index:1}',
    '.tr-glisse .tf-tab-on{background:transparent' + I + ';box-shadow:none' + I + '}',
    '.trc-chip,.tf-pill{transition:background-color .15s ease,box-shadow .15s ease,color .15s ease}',
    // 3.2 Accordéons : chevron qui tourne
    'details.tr-acc-anim{overflow:hidden}',
    // 3.3 Confirmation : la coche se trace
    '.tr-toast-i path{stroke-dasharray:24;stroke-dashoffset:24;animation:trTrace .4s .2s ease-out forwards}',
    '@keyframes trTrace{to{stroke-dashoffset:0}}',
    // 3.4 Cartes de lieu : plus d'inclinaison 3D ni de déplacement, contour vert au survol
    '.tf-card{transform:none' + I + ';transition:box-shadow .15s ease' + I + '}',
    '.tf-card:hover,.tf-card:focus-visible{box-shadow:0 0 0 2px #2F7A3D' + I + '}',
    '.tf-card img{transition:transform .3s ease}',
    '.tf-card:hover img{transform:scale(1.03)}',
    '.trc-item:hover{transform:none' + I + '}',
    // 4. Arrivée sur la page d'un département depuis l'accueil
    '.tr-arrivee .tz-forme svg{animation:trPose .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:50% 40%}',
    '@keyframes trPose{from{opacity:0;transform:scale(1.6)}}',
    '@media (prefers-reduced-motion:reduce){' + BTN + ',.tr-curseur,.tf-card,.tf-card img,.trc-chip,.tf-pill{transition:none' + I + '}' +
      '.tr-soleil .tr-so,.tr-soleil .tr-pts,.trc[data-tr-pret] .trc-liste>*,.tr-arrivee .tz-forme svg{animation:none' + I + '}' +
      '.tr-toast-i path{animation:none;stroke-dashoffset:0}' + sel(BTN, ':active') + '{transform:none' + I + '}}'
  ].join('');
  var st = document.createElement('style'); st.id = 'tr-finitions-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  // ---------- 4. Arrivée depuis l'accueil (à poser tôt, avant que la forme arrive) ----------
  try {
    var pl = sessionStorage.getItem('tr-plonge');
    if (pl) {
      sessionStorage.removeItem('tr-plonge');
      if (!calme && /^\/circuit-court\//.test(location.pathname)) {
        document.documentElement.classList.add('tr-arrivee');
        setTimeout(function () { document.documentElement.classList.remove('tr-arrivee'); }, 4000);
      }
    }
  } catch (e) {}

  function pret(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  pret(function () {
    // ---------- 2. Soleil sur les cartes ----------
    var LOGO = '<svg width="76" height="76" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="tr-so-cl"><circle cx="20" cy="20" r="20"/></clipPath></defs><circle cx="20" cy="20" r="20" fill="#2F7A3D"/><g clip-path="url(#tr-so-cl)"><path class="tr-so" d="M11 22a9 9 0 0 1 18 0Z" fill="#F5B800"/><rect x="0" y="22" width="40" height="18" fill="#2F7A3D"/></g><path d="M8 26c7-3 17-3 24 0M10 30c6-2 14-2 20 0" fill="none" stroke="#FBF7EC" stroke-width="2" stroke-linecap="round"/></svg>';
    function soleils() {
      document.querySelectorAll('.trc-carte').forEach(function (c) {
        if (c.querySelector('.tr-soleil')) return;
        var s = document.createElement('div'); s.className = 'tr-soleil'; s.setAttribute('aria-hidden', 'true');
        s.innerHTML = LOGO + '<p class="tr-so-t" style="margin:0">On prépare la carte<span class="tr-pts">…</span></p>';
        c.appendChild(s);
        var trc = c.closest('.trc');
        // si Google ne répond pas, on ne laisse pas le soleil indéfiniment
        setTimeout(function () { s.classList.add('fini'); }, 12000);
        document.addEventListener('tr:google-refus', function () { s.classList.add('fini'); });
        var msg = c.querySelector('.trc-message');
        if (!msg) return;
        var t = s.querySelector('.tr-so-t'), attente = false;
        new MutationObserver(function () {
          var txt = msg.textContent || '';
          if (/^Recherche de ta position/.test(txt)) {
            attente = true;
            t.innerHTML = 'On cherche les lieux près de toi<span class="tr-pts">…</span>';
            s.classList.add('on');
          } else if (attente) {
            attente = false;
            s.classList.remove('on');
          }
        }).observe(msg, { childList: true, characterData: true, subtree: true });
      });
    }
    soleils();
    new MutationObserver(function () { var c = document.querySelectorAll('.trc-carte'), s = document.querySelectorAll('.tr-soleil'); if (c.length > s.length) soleils(); })
      .observe(document.body, { childList: true, subtree: true });

    // ---------- 3.1 Pastille des onglets qui glisse ----------
    document.querySelectorAll('.tf-tabs>div').forEach(function (rang) {
      if (rang.querySelector('.tr-curseur')) return;
      var cur = document.createElement('span'); cur.className = 'tr-curseur'; cur.setAttribute('aria-hidden', 'true');
      rang.insertBefore(cur, rang.firstChild); rang.classList.add('tr-glisse');
      function placer() {
        var on = rang.querySelector('.tf-tab-on');
        if (!on) { cur.style.opacity = '0'; return; }
        cur.style.opacity = '1';
        cur.style.width = on.offsetWidth + 'px'; cur.style.height = on.offsetHeight + 'px';
        cur.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
      }
      placer();
      new MutationObserver(placer).observe(rang, { attributes: true, subtree: true, attributeFilter: ['class'] });
      window.addEventListener('resize', placer);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(placer);
    });

    // ---------- 3.2 Accordéons en douceur ----------
    function fermeH(d, sum) {
      var cs = getComputedStyle(d);
      return sum.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    }
    document.addEventListener('click', function (e) {
      if (calme || e.defaultPrevented) return;
      var sum = e.target.closest && e.target.closest('details > summary');
      if (!sum || e.target.closest('a')) return;
      var d = sum.parentNode;
      if (!d.animate || d.hasAttribute('data-tr-sans-anim')) return;
      e.preventDefault();
      if (d._trAnim) d._trAnim.cancel();
      var debut = d.offsetHeight, fin;
      d.classList.add('tr-acc-anim');
      if (!d.open) { d.open = true; fin = d.offsetHeight; }
      else fin = fermeH(d, sum);
      var a = d.animate({ height: [debut + 'px', fin + 'px'] }, { duration: 250, easing: 'cubic-bezier(.3,.7,.2,1)' });
      d._trAnim = a;
      var ouvre = fin > debut;
      a.onfinish = function () { d._trAnim = null; if (!ouvre) d.open = false; d.classList.remove('tr-acc-anim'); };
      a.oncancel = function () { d.classList.remove('tr-acc-anim'); };
    }, false);

    // ---------- 4. Signature : la carte plonge dans le département ----------
    var CODES = { 'paris': '75', 'hauts-de-seine': '92', 'seine-saint-denis': '93', 'val-de-marne': '94', 'yvelines': '78', 'seine-et-marne': '77', 'essonne': '91', 'val-doise': '95' };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.tf-dep');
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var m = /\/circuit-court\/([^/?#]+)/.exec(a.getAttribute('href') || ''); if (!m) return;
      var code = CODES[m[1]]; if (!code) return;
      try { sessionStorage.setItem('tr-plonge', code); } catch (er) {}
      var svg = document.querySelector('.tf-idf svg');
      var p = svg && svg.querySelector('path[data-d="' + code + '"]');
      if (calme || !p || !svg.getBBox) return;
      var r = svg.getBoundingClientRect();
      if (r.bottom < 40 || r.top > window.innerHeight - 40 || r.width < 50) return; // carte hors de vue : on part tout de suite
      e.preventDefault();
      var href = a.href, vb = svg.viewBox.baseVal, de = [vb.x, vb.y, vb.width, vb.height];
      var b = p.getBBox(), marge = Math.max(b.width, b.height) * 0.18;
      var ratio = de[2] / de[3], w = b.width + 2 * marge, h = b.height + 2 * marge;
      if (w / h > ratio) h = w / ratio; else w = h * ratio;
      var vers = [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h];
      svg.querySelectorAll('path[data-d]').forEach(function (q) {
        q.style.transition = 'opacity .45s ease,fill .3s ease';
        if (q !== p) q.style.opacity = '.18';
      });
      p.style.fill = '#F5B800'; p.style.stroke = '#1F5A2C';
      var t0 = performance.now(), D = 650, parti = false;
      function partir() { if (parti) return; parti = true; location.href = href; }
      function pas(t) {
        var k = Math.min(1, (t - t0) / D), q = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        svg.setAttribute('viewBox', de.map(function (v, i) { return (v + (vers[i] - v) * q).toFixed(2); }).join(' '));
        if (k < 1) requestAnimationFrame(pas); else setTimeout(partir, 80);
      }
      requestAnimationFrame(pas);
      setTimeout(partir, D + 400); // filet de sécurité
      window.addEventListener('pageshow', function (ev) { if (ev.persisted) { svg.setAttribute('viewBox', de.join(' ')); svg.querySelectorAll('path[data-d]').forEach(function (q) { q.style.opacity = ''; q.style.fill = ''; q.style.stroke = ''; }); } }, { once: true });
    });
  });
})();

/* Revue du site du 18/12/2026, décisions de Jules (11h59) — plan d'action, points 1 à 12.
   Tout est réversible : retirer ce bloc rend le site comme avant. */
(function () {
  if (window.__trRevue) return; window.__trRevue = 1;
  var I = '!important';
  var chemin = location.pathname.replace(/\/$/, '') || '/';
  var css = [
    // 4-5. Accueil et toutes les pages : plus d'icônes qui flottent, de souligné jaune, de fondus au défilement
    '.tf-flotte{display:none' + I + '}',
    '.tf-souligne::after{display:none' + I + '}h1 .tf-hl,h1 .tf-souligne{color:inherit' + I + '}',
    '.tr-pg>section,.tr-pg section{animation:none' + I + ';opacity:1' + I + ';transform:none' + I + '}',
    '.tf-heromap .tf-mk-sel::before{animation:none' + I + '}',
    '.tf-pret .tf-bdg{opacity:1' + I + '}.tf-bcard .tf-bdg,.tf-bcard .tf-bdg::after{animation:none' + I + '}',
    // 9. Surlignages jaunes -> gras simple ; étiquettes en capitales -> minuscules grasses
    '.tf-mark{background:none' + I + ';padding:0' + I + ';border-radius:0' + I + ';color:inherit' + I + ';font-weight:700' + I + '}',
    '.tf-eyebrow,.tf-cap{text-transform:none' + I + ';letter-spacing:0' + I + ';font-size:15px' + I + '}',
    '.tr-sans-capitales{text-transform:none' + I + ';letter-spacing:0' + I + '}',
    // 4. Une seule ligne de preuve sous la recherche (accueil)
    '.tr-preuve{margin:28px 0 0;padding-top:20px;border-top:1px solid #E6DFCB;font-size:16px;line-height:1.5;color:#3F4D42}',
    '.tr-preuve b{color:#1F5A2C;font-weight:800}',
    // 3. À propos : chiffres en Bricolage Grotesque, une ligne sobre sans cartes colorées
    '.tf-stats{display:flex' + I + ';flex-wrap:wrap' + I + ';gap:12px 0' + I + ';border-top:1px solid #E6DFCB;border-bottom:1px solid #E6DFCB;padding:20px 0}',
    '.tf-stat{flex:1 1 180px' + I + ';padding:0 24px 0 0' + I + ';border-radius:0' + I + ';background:none' + I + ';color:#1D2A20' + I + ';overflow:visible' + I + '}',
    '.tf-stat:nth-child(even){background:none' + I + ';color:#1D2A20' + I + '}',
    '.tf-stat::after,.tf-stat:nth-child(even)::after{display:none' + I + '}',
    '.tf-stat+.tf-stat{padding-left:24px' + I + ';border-left:1px solid #E6DFCB}',
    '.tf-stat-n,.tf-stat:nth-child(even) .tf-stat-n{font-family:"Bricolage Grotesque",system-ui,sans-serif' + I + ';font-style:normal' + I + ';font-weight:800' + I + ';font-size:40px' + I + ';letter-spacing:-.02em' + I + ';color:#1F5A2C' + I + '}',
    '.tf-stat *{color:inherit}.tf-stat .tf-stat-n{color:#1F5A2C' + I + '}',
    '@media (max-width:560px){.tf-stat+.tf-stat{padding-left:0' + I + ';border-left:0' + I + '}.tf-stat{flex-basis:50%' + I + '}}',
    // 12. Téléphone : 3 pastilles sur l'accueil, dégradé au bout des onglets qui défilent
    '@media (max-width:480px){.tr-pastilles a:nth-child(n+4){display:none' + I + '}}',
    '@media (max-width:760px){.tr-glisse.tr-suite{-webkit-mask-image:linear-gradient(90deg,#000 82%,transparent);mask-image:linear-gradient(90deg,#000 82%,transparent)}}',
    // 11. Texte caché pour les lecteurs d'écran
    '.tr-lecteur{position:absolute' + I + ';width:1px' + I + ';height:1px' + I + ';overflow:hidden' + I + ';clip:rect(0 0 0 0)' + I + ';white-space:nowrap' + I + '}',
    // 1. Message « membre fondateur » après 3 pages vues : non bloquant, refermable
    '.tr-membre{position:fixed;z-index:60;right:20px;bottom:20px;width:min(380px,calc(100vw - 32px));padding:20px 20px 18px;border-radius:16px;background:#FFFFFF;color:#1D2A20;box-shadow:0 0 0 1px #E6DFCB,0 18px 40px -18px rgba(29,42,32,.45);font:400 16px/1.45 "Bricolage Grotesque",system-ui,sans-serif;transition:opacity .25s ease,transform .25s ease}',
    '.tr-membre[hidden]{display:none}.tr-membre.tr-entre{opacity:0;transform:translateY(12px)}',
    '.tr-membre p{margin:0 44px 12px 0}.tr-membre p b{font-weight:800}',
    '.tr-membre form{display:flex;gap:8px}.tr-membre input[type=email]{flex:1;min-width:0;min-height:44px;padding:0 12px;border:0;border-radius:12px;box-shadow:inset 0 0 0 1.5px #E6DFCB;font:400 16px "Bricolage Grotesque",system-ui,sans-serif;color:#1D2A20;background:#FBF7EC}',
    '.tr-membre input[type=email]:focus-visible{outline:3px solid #F5B800;outline-offset:2px}',
    '.tr-membre button[type=submit]{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#1F5A2C;color:#FFFFFF;font:700 16px "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}',
    '.tr-membre .tr-membre-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:12px;background:transparent;color:#3F4D42;font-size:22px;line-height:1;cursor:pointer}',
    '.tr-membre .tr-membre-x:focus-visible,.tr-membre button[type=submit]:focus-visible{outline:3px solid #F5B800;outline-offset:2px}',
    '.tr-membre small{display:block;margin-top:10px;font-size:13px;color:#5C6B5F}.tr-membre small a{color:#1F5A2C}',
    '.tr-membre .tr-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}',
    '.tr-membre-err{margin:8px 0 0' + I + ';font-size:14px;color:#9B2C1C}',
    '@media (max-width:760px){.tr-membre{left:16px;right:16px;bottom:96px;width:auto}}',
    '@media (prefers-reduced-motion: reduce){.tr-membre{transition:none}}'
  ].join('');
  var st = document.createElement('style'); st.id = 'tr-revue-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  function quand(f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }

  // Le texte d'exemple de la recherche reste fixe (il ne « se tape » plus tout seul)
  function rechercheFixe() {
    var q = document.getElementById('q');
    if (!q || q.__trFixe) return; q.__trFixe = 1;
    var t = 'Ta ville, ton quartier ou un produit';
    q.setAttribute('placeholder', t);
    try { Object.defineProperty(q, 'placeholder', { configurable: true, get: function () { return t; }, set: function () {} }); } catch (e) {}
  }

  quand(function () {
    rechercheFixe();

    // 4. Accueil : les 3 cartes de chiffres deviennent une ligne ; l'épingle emoji disparaît
    var compte = document.querySelector('.tr-pg [data-tf-compte]');
    var bloc = compte && compte.closest('p') && compte.closest('p').parentNode;
    if (bloc && bloc.children.length === 3 && /gratuit/.test(bloc.textContent)) {
      var n = compte.textContent.trim() || compte.getAttribute('data-tf-compte');
      var p = document.createElement('p'); p.className = 'tr-preuve';
      p.innerHTML = '<b><span data-tf-compte="' + compte.getAttribute('data-tf-compte') + '">' + n + '</span> lieux</b> sur la carte · gratuit, sans inscription · chaque info datée et sourcée';
      bloc.parentNode.replaceChild(p, bloc);
    }
    document.querySelectorAll('.tf-heromap span').forEach(function (s) {
      if (s.children.length === 0 && /^\s*📍/.test(s.textContent)) s.textContent = s.textContent.replace(/^\s*📍\s*/, '');
    });
    // 11. L'aperçu de carte se lit comme il s'affiche
    document.querySelectorAll('a.tf-heromap[aria-label]').forEach(function (a) { a.removeAttribute('aria-label'); });

    // 10. Pastilles de l'accueil vers les pages locales
    var pages = { 'Montreuil': '/circuit-court/montreuil', 'Paris+11e': '/circuit-court/paris-11e', 'Paris+20e': '/circuit-court/paris-20e', 'Paris+14e': '/circuit-court/paris-14e', 'Vincennes': '/circuit-court/vincennes' };
    document.querySelectorAll('a.tf-pill[href^="/carte?q="]').forEach(function (a) {
      var cle = a.getAttribute("href").slice(9);
      if (pages[cle]) a.setAttribute('href', pages[cle]);
      if (a.parentNode) a.parentNode.classList.add('tr-pastilles');
    });

    // 9. Étiquettes en capitales écrites dans la page (style en ligne)
    document.querySelectorAll('[style*="uppercase"]').forEach(function (e) { e.classList.add('tr-sans-capitales'); });

    // 11. Zone de contenu principal et titre principal
    var racineLieu = document.querySelector('[data-tr-lieu]');
    if (!document.querySelector('main,[role=main]') && racineLieu) racineLieu.setAttribute('role', 'main');
    var enTete = [].filter.call(document.querySelectorAll('.w-embed header'), function (h) { return h.nextElementSibling && h.nextElementSibling.tagName === 'SECTION'; })[0];
    if (!document.querySelector('main,[role=main]') && enTete) {
      var pg = enTete.parentNode;
      var haut = enTete;
      var debut = haut ? haut.nextElementSibling : pg.firstElementChild;
      if (debut) {
        var m = document.createElement('main'); m.id = 'contenu';
        var x = debut;
        while (x && x.tagName !== 'FOOTER' && !(x.matches && x.matches('script,style,.tr-membre'))) { var suiv = x.nextElementSibling; m.appendChild(x); x = suiv; }
        pg.insertBefore(m, x || null);
      }
    }
    if (!document.querySelector('h1')) {
      var cible = document.querySelector('main,[role=main]') || document.body;
      var h = document.createElement('h1'); h.className = 'tr-lecteur';
      h.textContent = (document.title || '').split(' · ')[0] || 'Terroiria';
      cible.insertBefore(h, cible.firstChild);
    }
    // 11. Titre du formulaire d'inscription (cadre beehiiv chargé plus tard)
    var essais = 0, tIf = setInterval(function () {
      document.querySelectorAll('iframe[src*="beehiiv"]:not([title])').forEach(function (f) { f.setAttribute('title', 'Inscription à la lettre Terroiria'); });
      if (++essais > 20) clearInterval(tIf);
    }, 500);

    // 12. Onglets qui défilent : léger dégradé tant qu'il reste des onglets à droite
    document.querySelectorAll('.tr-glisse').forEach(function (g) {
      function maj() { g.classList.toggle('tr-suite', g.scrollLeft + g.clientWidth < g.scrollWidth - 4); }
      g.addEventListener('scroll', maj, { passive: true }); window.addEventListener('resize', maj); maj();
    });

    membre();
  });

  // 1. « Terroiria te plaît ? » après 3 pages vues
  function membre() {
    var CLE = 'tr-membre', VUES = 'tr-pages-vues', FERME = 'tr-membre-ferme', ENVOI = 'https://script.google.com/macros/s/AKfycbyjAMBteWvc80MilWZDs94ikCq6r-yDCSNaMnw2wiUsOK-fbh9zBl-RnEsB52Z-Y8MJng/exec';
    var ls; try { ls = window.localStorage; ls.getItem(CLE); } catch (e) { return; }
    if (/^\/(pour-les-lieux|kit|mentions-legales|signaler|404)/.test(chemin) || /[?&]lieu=/.test(location.search)) return;
    var vues = (parseInt(ls.getItem(VUES), 10) || 0) + 1;
    try { ls.setItem(VUES, String(vues)); } catch (e) {}
    if (ls.getItem(CLE)) return;
    var ferme = parseInt(ls.getItem(FERME), 10) || 0;
    if (ferme && Date.now() - ferme < 28 * 864e5) return;
    if (vues < 3) return;
    setTimeout(function () {
      if (document.querySelector('.tr-membre')) return;
      var d = document.createElement('section');
      d.className = 'tr-membre tr-entre'; d.setAttribute('aria-labelledby', 'tr-membre-t');
      d.innerHTML = '<button type="button" class="tr-membre-x" aria-label="Fermer">\u00d7</button>' +
        '<p id="tr-membre-t"><b>Terroiria te plaît ?</b> Soutiens le projet en devenant membre fondateur : c\u2019est gratuit, et tu es prévenu dès qu\u2019un lieu ouvre près de chez toi.</p>' +
        '<form novalidate><label class="tr-lecteur" for="tr-membre-mail">Ton adresse mail</label>' +
        '<input id="tr-membre-mail" type="email" name="email" inputmode="email" autocomplete="email" placeholder="ton.mail@exemple.fr" required>' +
        '<input class="tr-hp" type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button type="submit">Je deviens membre</button></form>' +
        '<p class="tr-membre-err" role="alert" hidden>Vérifie ton adresse mail.</p>' +
        '<small>Tu reçois la lettre Terroiria. Désinscription en un clic. <a href="/mentions-legales">Confidentialité</a></small>';
      document.body.appendChild(d);
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.remove('tr-entre'); }); });
      function fermer(memo) {
        if (memo) { try { ls.setItem(FERME, String(Date.now())); } catch (e) {} }
        d.classList.add('tr-entre'); setTimeout(function () { d.remove(); }, 260);
        document.removeEventListener('keydown', echap);
      }
      function echap(e) { if (e.key === 'Escape') fermer(true); }
      document.addEventListener('keydown', echap);
      d.querySelector('.tr-membre-x').addEventListener('click', function () { fermer(true); });
      var f = d.querySelector('form'), champ = f.querySelector('input[type=email]'), err = d.querySelector('.tr-membre-err');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var mail = champ.value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail)) { err.hidden = false; champ.focus(); return; }
        try { ls.setItem(CLE, String(Date.now())); } catch (x) {}
        var q = new URLSearchParams(location.search), src = (q.get('src') || q.get('utm_source') || 'apres-3-pages').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
        try { fetch(ENVOI, { method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams({ email: mail, page: chemin + '?src=' + src, site: f.querySelector('.tr-hp').value }) }); } catch (x) {}
        d.innerHTML = '<p role="status" style="margin:0 44px 0 0"><b>Bienvenue parmi les membres fondateurs !</b> Un mail de bienvenue arrive.</p><button type="button" class="tr-membre-x" aria-label="Fermer">\u00d7</button>';
        d.querySelector('.tr-membre-x').addEventListener('click', function () { fermer(false); });
        setTimeout(function () { if (d.isConnected) fermer(false); }, 6000);
      });
    }, 2500);
  }
})();
