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
