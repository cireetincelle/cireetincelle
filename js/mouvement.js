/* Cire & Étincelle : le mouvement de la page (ouverture, apparitions, profondeur, panier) */
(function () {
  'use strict';

  var h = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Titres coupés en mots, chaque ligne monte à son tour ---------- */
  function couper(t) {
    if (t.dataset.coupe) return;
    t.dataset.coupe = '1';
    var mots = t.textContent.trim().split(/ +/);
    t.setAttribute('aria-label', t.textContent.trim());
    t.innerHTML = mots.map(function (m) {
      return '<span class="m" aria-hidden="true"><span>' + m.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></span>';
    }).join(' ');
    lignes(t);
  }
  /* Numéro de ligne de chaque mot (à refaire quand la police arrive ou que la largeur change) */
  function lignes(t) {
    var haut = null, l = -1;
    $$('.m', t).forEach(function (m) {
      if (Math.abs(m.offsetTop - haut) > 4 || haut === null) { haut = m.offsetTop; l++; }
      m.style.setProperty('--l', l);
    });
  }
  $$('.rayon-tete h2, .atelier h2').forEach(function (t) { t.setAttribute('data-lignes', ''); });
  if (!calme) {
    $$('[data-lignes]').forEach(couper);
    var refaire = function () { $$('[data-lignes]').forEach(lignes); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaire);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(refaire, 200); });
  }

  /* ---------- Bande des parfums qui défile ---------- */
  var bande = $('[data-defile]');
  if (bande) {
    var noms = $$('[data-produit="fondant"] .parfum').map(function (p) { return p.textContent.trim(); });
    var une = noms.map(function (n) { return '<span>' + n + '</span>'; }).join('');
    bande.innerHTML = une + une;
  }

  /* ---------- Haut de page : départ après l'ouverture ---------- */
  var cadre = $('[data-cadre]');
  function pret() {
    if (h.classList.contains('pret')) return;
    h.classList.add('pret');
    setTimeout(function () { if (cadre) cadre.classList.add('pose'); }, 2000);
  }
  var photo = cadre && $('img', cadre);
  var photoPrete = new Promise(function (ok) {
    if (!photo || photo.complete) return ok();
    photo.addEventListener('load', ok); photo.addEventListener('error', ok);
    setTimeout(ok, 2500);
  });

  var ouverture = $('[data-ouverture]');
  if (h.classList.contains('ouvre') && ouverture) {
    try { sessionStorage.setItem('ce.ouverture', '1'); } catch (e) {}
    var fini = false;
    var finir = function () {
      if (fini) return; fini = true;
      h.classList.remove('ouvre');
      ouverture.remove();
    };
    /* Le rideau se lève à 1,45 s : le haut de page se joue dessous */
    photoPrete.then(function () { setTimeout(pret, 2200); });
    ouverture.addEventListener('animationend', function (e) { if (e.animationName === 'rideau') finir(); });
    /* Un toucher passe l'ouverture */
    ouverture.addEventListener('pointerdown', function () {
      pret();
      ouverture.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }).onfinish = finir;
    });
    setTimeout(function () { pret(); finir(); }, 5200); /* sécurité */
  } else {
    if (ouverture) ouverture.remove();
    photoPrete.then(function () { requestAnimationFrame(function () { requestAnimationFrame(pret); }); });
  }

  if (calme || !('IntersectionObserver' in window)) {
    h.classList.add('pret');
    $$('[data-lignes]').forEach(function (t) { t.classList.add('vu'); });
  } else {
    /* ---------- Apparitions en descendant ---------- */
    var vus = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('vu'); vus.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -4% 0px' });

    function groupe(liste) {
      liste.forEach(function (el, i) { el.classList.add('revele'); el.style.setProperty('--i', i); vus.observe(el); });
    }
    $$('.rayon-tete, .atelier > div').forEach(function (b) {
      groupe($$(':scope > :not(h2)', b));
      $$(':scope > h2', b).forEach(function (t) { vus.observe(t); });
    });
    groupe($$('.atouts li'));
    $$('.choix-panneau').forEach(function (p) { groupe($$(':scope > *', p)); });
    $$('.choix-photo, .mode-emploi > div, .note, .offre-texte, .conseils-grille > div').forEach(function (el) { groupe([el]); });
    groupe($$('.lot'));
    groupe($$('.etapes li'));
    groupe($$('.pied-in > *'));
    /* Une image cachée par son rideau compte comme invisible : on surveille donc le bloc qui la contient */
    var parents = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { $$('.revele-img', en.target).forEach(function (i) { i.classList.add('vu'); }); parents.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -4% 0px' });
    $$('.atelier img, .offre-vedette img').forEach(function (img) { img.classList.add('revele-img'); parents.observe(img.parentNode); });
  }

  /* ---------- Profondeur : la photo du haut glisse moins vite que la page ---------- */
  var tete = $('.tete');
  var dernier = window.scrollY, attente = 0;
  function defiler() {
    attente = 0;
    var y = window.scrollY;
    if (photo && !calme && y < cadre.offsetHeight + cadre.offsetTop) {
      photo.style.setProperty('--p', (y * 0.16).toFixed(1) + 'px');
    }
    /* En-tête : caché en descendant, revient dès qu'on remonte */
    if (tete && !h.classList.contains('fige')) {
      tete.classList.toggle('colle', y > 10);
      if (y > 420 && y - dernier > 6) tete.classList.add('cache');
      else if (dernier - y > 6 || y < 200) tete.classList.remove('cache');
    }
    dernier = y;
  }
  window.addEventListener('scroll', function () { if (!attente) attente = requestAnimationFrame(defiler); }, { passive: true });
  /* Un lien du menu ramène l'en-tête */
  document.addEventListener('focusin', function (e) { if (tete && tete.contains(e.target)) tete.classList.remove('cache'); });

  /* ---------- Ajout : l'article vole jusqu'à « Ma commande » ---------- */
  function rebond() {
    $$('.btn-panier, .barre').forEach(function (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    $$('[data-nb]').forEach(function (n) { n.classList.remove('saute'); void n.offsetWidth; n.classList.add('saute'); });
  }
  document.addEventListener('ce:ajout', function (e) {
    if (tete) tete.classList.remove('cache');
    var src = e.detail && e.detail.source;
    var cible = window.innerWidth < 860 && !$('[data-barre]').hidden ? $('.barre .btn') : $('.btn-panier');
    if (calme || !src || !cible || !src.getBoundingClientRect || !document.body.animate) return rebond();
    var a = src.getBoundingClientRect();
    var horsEcran = function (r) { return r.bottom < 40 || r.top > window.innerHeight - 40; };
    /* Photo hors de l'écran : une pastille part du bouton touché */
    if (horsEcran(a) && e.detail.bouton) { src = e.detail.bouton; a = src.getBoundingClientRect(); }
    if (horsEcran(a)) return rebond();
    /* Petite vignette : la photo du parfum, ou une pastille de sa couleur */
    var v;
    if (src.tagName === 'IMG') {
      v = document.createElement('img'); v.src = src.currentSrc || src.src; v.alt = '';
      var c = Math.min(a.width, a.height, 160);
      a = { left: a.left + (a.width - c) / 2, top: a.top + (a.height - c) / 2, width: c, height: c };
    } else {
      v = document.createElement('i'); v.className = 'rond';
      v.style.background = (e.detail && e.detail.couleur) || '#8E5B55';
      a = { left: a.left + a.width / 2 - 18, top: a.top + a.height / 2 - 18, width: 36, height: 36 };
    }
    v.classList.add('vol');
    v.style.cssText += ';left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    /* La cible est mesurée juste après l'arrivée éventuelle de l'en-tête */
    setTimeout(function () {
      var b = cible.getBoundingClientRect();
      var dx = b.left + b.width / 2 - (a.left + a.width / 2);
      var dy = b.top + b.height / 2 - (a.top + a.height / 2);
      var fin = 24 / a.width;
      v.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1, borderRadius: '6px' },
        { transform: 'translate(' + dx * 0.35 + 'px,' + (dy * 0.35 - 70) + 'px) scale(' + Math.max(fin * 3, 0.45) + ')', opacity: 1, borderRadius: '30%', offset: 0.4 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + fin + ')', opacity: 0.2, borderRadius: '50%' }
      ], { duration: 760, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' }).onfinish = function () {
        v.remove(); rebond();
      };
    }, 60);
  });
})();
