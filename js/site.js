/* Cire & Étincelle : choix des produits, commande, SMS */
(function () {
  'use strict';

  var TEL = '+33629395435';
  var CLE = 'cire-etincelle.commande';

  /* Parfums : photo de bougie (b) et de fondant (f) quand elles existent, teinte sinon */
  var PARFUMS = [
    { id: 'violette', nom: 'Violette', t: '#B8A6CF', b: 'bougie-violette' },
    { id: 'monoi', nom: 'Monoï', t: '#D9BFA6', b: 'bougie-monoi' },
    { id: 'lila', nom: 'Lila', t: '#B98AB0', b: 'bougie-lila', f: 'fondant-lila' },
    { id: 'pina', nom: 'Piña colada', t: '#EDD27A', b: 'bougie-pina-colada', f: 'fondant-pina-colada' },
    { id: 'linge', nom: 'Linge frais', t: '#CFE0E6', b: 'bougie-linge-frais', f: 'fondant-linge-frais' },
    { id: 'musc', nom: 'Musc', t: '#E3D3C7', f: 'fondant-musc', fondantSeul: true },
    { id: 'coton', nom: 'Fleur de coton', t: '#9FC9CB', b: 'bougie-fleur-de-coton', f: 'fondant-fleur-de-coton' },
    { id: 'poudree', nom: 'Étreinte poudrée', t: '#A9C3DB', f: 'fondant-etreinte-poudree', fondantSeul: true },
    { id: 'lotus', nom: 'Fleur de lotus', t: '#F0CFCB', b: 'bougie-fleur-de-lotus', bougieSeule: true },
    { id: 'vanille', nom: 'Vanille', t: '#E7D5B5', b: 'bougie-vanille' },
    { id: 'sakura', nom: 'Fleur de sakura', t: '#E9C6CE', b: 'bougie-sakura', f: 'fondant-sakura' },
    { id: 'patchouli', nom: 'Patchouli', t: '#C9A98A', b: 'bougie-patchouli', f: 'fondant-patchouli' },
    { id: 'ylang', nom: 'Ylang Musc', t: '#EFDF8A', b: 'bougie-ylang-musc', f: 'fondant-ylang-musc' },
    { id: 'pivoine', nom: 'Pivoine', t: '#EBA7AE', b: 'bougie-pivoine', f: 'fondant-pivoine' },
    { id: 'rose', nom: 'Rose', t: '#C9537A', f: 'fondant-rose', fondantSeul: true },
    { id: 'bubblegum', nom: 'Bubble gum', t: '#F2A7C8', fondantSeul: true },
    { id: 'lys', nom: 'Lys', t: '#FFFAEE', fondantSeul: true }
  ];

  var PRIX = {
    bougie: { petit: 9, grand: 14 },
    fondant: { petit: 0.5, moyen: 1.5, grand: 2.5 }
  };
  var NOMS = {
    bougie: { petit: ['petite bougie', 'petites bougies'], grand: ['grande bougie', 'grandes bougies'] },
    fondant: {
      petit: ['petit fondant cœur', 'petits fondants cœurs'],
      moyen: ['fondant moyen', 'fondants moyens'],
      grand: ['grand fondant 3D', 'grands fondants 3D']
    }
  };
  var DIRECTS = {
    bruleur: { nom: ['brûleur', 'brûleurs'], prix: 3 },
    decouverte: { nom: ['Pack Découverte', 'Packs Découverte'], prix: 6.5 },
    'lot-petits': { nom: ['lot de 5 petits cœurs', 'lots de 5 petits cœurs'], prix: 2 },
    'lot-moyens': { nom: ['lot de 3 moyens', 'lots de 3 moyens'], prix: 4 },
    'lot-grands': { nom: ['lot de 3 grands 3D', 'lots de 3 grands 3D'], prix: 6.5 }
  };

  /* Dessins des formats (64 × 64, posés sur la même ligne de sol) : contour, cire qui monte, flamme */
  var pot = function (x1, x2, haut) {
    var h = 58 - haut;
    return '<path class="d-cire" d="M' + (x1 + 2) + ' ' + (h + 8) + 'H' + (x2 - 2) + 'V' + 55 + 'Q' + (x2 - 2) + ' 56 ' + (x2 - 4) + ' 56H' + (x1 + 4) + 'Q' + (x1 + 2) + ' 56 ' + (x1 + 2) + ' 55Z"/>' +
      '<path class="d-trait" pathLength="1" d="M' + x1 + ' ' + h + 'V54Q' + x1 + ' 58 ' + (x1 + 4) + ' 58H' + (x2 - 4) + 'Q' + x2 + ' 58 ' + x2 + ' 54V' + h + '"/>' +
      '<path class="d-trait d-bord" pathLength="1" d="M' + (x1 - 1.5) + ' ' + h + 'H' + (x2 + 1.5) + '"/>' +
      '<path class="d-meche" d="M32 ' + (h + 8) + 'V' + (h + 3) + '"/>' +
      '<path class="d-flamme" d="M32 ' + (h - 6) + 'C35 ' + (h - 2) + ' 35 ' + (h + 2) + ' 32 ' + (h + 3) + 'C29 ' + (h + 2) + ' 29 ' + (h - 2) + ' 32 ' + (h - 6) + 'Z"/>';
  };
  var DESSINS = {
    bougie: { petit: pot(17, 47, 22), grand: pot(20, 44, 40) },
    fondant: {
      petit: '<path class="d-cire d-forme" pathLength="1" d="M32 57C24 51 21 47 21 43.5C21 40.5 23.5 38.5 26 38.5C28.5 38.5 30.5 40 32 42C33.5 40 35.5 38.5 38 38.5C40.5 38.5 43 40.5 43 43.5C43 47 40 51 32 57Z"/>',
      moyen: '<path class="d-cire d-forme" pathLength="1" d="M18 57C12 57 10 52.5 12 49C13.5 46.5 16.5 45.5 19 46.5C19.5 40.5 24 37 29 37.5C33.5 38 36.5 41 37.5 44.5C40 42.5 44 42.5 46.5 45C49 47.5 48.5 50.5 48 51C52 51 54 53.5 53 55.5C52.5 56.5 51.5 57 50 57Z"/>',
      grand: '<path class="d-cire d-forme" pathLength="1" d="M32 57C20 57 13 50 13 41C13 34 17 29 22 27C21 22 25 18 30 19C32 16 37 16 39 19C44 19 47 23 46 27C51 29 54 34 53 41C52 50 45 57 32 57Z"/>' +
        '<path class="d-trait d-detail" pathLength="1" d="M32 50C25 50 21 45 22 39C23 34 28 31 32 33C36 31 41 34 42 39C43 45 39 50 32 50ZM32 33C30 36 30 40 33 42C36 41 36 37 34 35"/>'
    }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var euros = function (n) {
    return (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  };
  var parfum = function (id) { return PARFUMS.filter(function (p) { return p.id === id; })[0]; };
  /* Certains parfums n'existent qu'en bougie ou qu'en fondant (les lots sont des fondants) */
  var existe = function (p, type) { return type === 'bougie' ? !p.fondantSeul : !p.bougieSeule; };

  /* ---------- Commande (gardée dans le navigateur) ---------- */
  var commande = [];
  try { commande = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { commande = []; }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(commande)); } catch (e) {} }

  function ligne(l) {
    var nom, prix;
    if (l.direct) { nom = DIRECTS[l.direct].nom; prix = DIRECTS[l.direct].prix; }
    else { nom = NOMS[l.type][l.format]; prix = PRIX[l.type][l.format]; }
    var texte = nom[l.q > 1 ? 1 : 0];
    var p = l.parfum && parfum(l.parfum);
    if (p) texte += ' ' + p.nom;
    else if (l.direct && l.direct !== 'bruleur') texte += ', parfums au choix';
    return { texte: texte, prix: prix, total: prix * l.q };
  }
  function total() { return commande.reduce(function (s, l) { return s + ligne(l).total; }, 0); }
  function nbArticles() { return commande.reduce(function (s, l) { return s + l.q; }, 0); }

  /* Une commande gardée d'une ancienne version du site (article retiré, chiffre abîmé)
     ne doit jamais bloquer la page : on ne garde que les lignes encore valables */
  commande = (Array.isArray(commande) ? commande : []).filter(function (l) {
    try {
      if (!l || typeof l !== 'object') return false;
      l.q = Math.min(99, Math.max(1, Math.round(Number(l.q)) || 1));
      if (l.parfum && (!parfum(l.parfum) || !existe(parfum(l.parfum), l.type))) return false;
      var d = ligne(l);
      return typeof d.texte === 'string' && isFinite(d.total);
    } catch (e) { return false; }
  });
  garder();

  /* « source » = l'image ou le bouton d'où part l'article (pour l'animation vers le panier) */
  function ajouter(l, source, bouton) {
    var meme = commande.filter(function (c) {
      return c.type === l.type && c.format === l.format && c.direct === l.direct && c.parfum === l.parfum;
    })[0];
    if (meme) meme.q += l.q; else commande.push(l);
    garder(); majCompteurs();
    var d = ligne(l);
    toast('Ajouté : ' + l.q + ' ' + d.texte);
    if (bouton && bouton.classList && bouton.classList.contains('btn') && !calme) {
      var ok = document.createElement('span');
      ok.className = 'ajoute-ok';
      ok.setAttribute('aria-hidden', 'true');
      ok.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Ajouté';
      bouton.appendChild(ok);
      setTimeout(function () { ok.classList.add('part'); setTimeout(function () { ok.remove(); }, 350); }, 1500);
    }
    document.dispatchEvent(new CustomEvent('ce:ajout', { detail: { source: source, bouton: bouton, couleur: l.parfum ? parfum(l.parfum).t : '' } }));
  }

  function texteSms() {
    var prenom = ($('[data-prenom]').value || '').trim();
    var t = 'Bonjour, ' + (prenom ? 'c\'est ' + prenom + '. Je' : 'je') + ' voudrais commander :\n';
    commande.forEach(function (l) {
      var d = ligne(l);
      t += '- ' + l.q + ' ' + d.texte + ' (' + euros(d.total) + ')\n';
    });
    t += 'Total : ' + euros(total()) + '\n';
    var plus = ($('[data-precision]').value || '').trim();
    if (plus) t += plus + '\n';
    t += 'Merci !';
    return t;
  }

  /* ---------- Compteurs, barre du bas ---------- */
  function majCompteurs(surPlace) {
    var n = nbArticles();
    $$('[data-nb]').forEach(function (e) { e.textContent = n; e.hidden = n === 0; });
    var barre = $('[data-barre]');
    barre.hidden = n === 0;
    document.body.classList.toggle('avec-barre', n > 0);
    $('[data-barre-nb]').textContent = n + (n > 1 ? ' articles' : ' article');
    $('[data-barre-total]').textContent = euros(total());
    if ($('[data-panier]').open && !surPlace) dessinerPanier();
  }

  /* ---------- Panier ---------- */
  /* Un chiffre qui change roule vers le haut (ou le bas) */
  function rouler(el, texte, monte) {
    if (calme || el.textContent === texte) { el.textContent = texte; return; }
    var ancien = el.querySelector('.r-new');
    el.innerHTML = '<span class="roule' + (monte ? '' : ' bas') + '"><span class="r-old">' + (ancien ? ancien.textContent : el.textContent) + '</span><span class="r-new">' + texte + '</span></span>';
  }
  function sauter(el) { el.classList.remove('saute'); void el.offsetWidth; el.classList.add('saute'); }

  var VIDE = '<div class="vide"><svg viewBox="0 0 64 64" aria-hidden="true"><path pathLength="1" d="M20 26V54Q20 58 24 58H40Q44 58 44 54V26M18.5 26H45.5"/><path d="M32 34V29"/></svg>' +
    '<p>Votre commande est vide pour l\'instant.<br>Choisissez un parfum et touchez « Ajouter ».</p></div>';

  /* Message relu avant les SMS (mis à jour à chaque lettre du prénom) */
  function majMessage() {
    var t = texteSms();
    $('[data-sms]').href = 'sms:' + TEL + '?&body=' + encodeURIComponent(t);
    $('[data-sms-texte]').value = t;
    $('[data-bulle]').textContent = t;
    majQr(t);
  }

  /* Sur un ordinateur : QR code à viser avec le téléphone, qui ouvre le SMS déjà écrit.
     Commande trop longue = code trop fin pour l'appareil photo : on garde « Copier le message » seul. */
  var surOrdi = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function majQr(t) {
    var bloc = $('[data-qr-bloc]');
    if (!bloc || !surOrdi || !window.QR) return;
    var dessin = '';
    try { dessin = QR.svg('SMSTO:' + TEL + ':' + t, 73); } catch (e) { dessin = ''; }
    $('[data-qr]').innerHTML = dessin;
    bloc.hidden = !dessin;
    $('[data-qr-sinon]').innerHTML = (dessin ? 'Ou envoyez ce message' : 'Envoyez ce message') + ' depuis votre téléphone au <strong>06 29 39 54 35</strong>&nbsp;:';
  }

  /* Change de vue dans la fenêtre : la nouvelle glisse depuis le côté */
  function vue(nom) {
    var avant = $('.panier-vue:not([hidden])');
    var apres = $('[data-vue="' + nom + '"]');
    if (avant === apres) return;
    var sens = nom === 'liste' || (nom === 'envoi' && avant && avant.dataset.vue === 'merci') ? -1 : 1;
    if (avant) avant.hidden = true;
    apres.hidden = false;
    if (nom === 'envoi') {
      majMessage();
      /* Sur un ordinateur, l'aide pour envoyer depuis le téléphone est ouverte d'office */
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('.ordi').open = true;
    }
    if (!calme && avant && apres.animate) apres.animate([{ opacity: 0, transform: 'translateX(' + 40 * sens + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    var t = $('[data-panier] .panier-tete h2');
    t.textContent = nom === 'liste' ? 'Ma commande' : nom === 'envoi' ? 'Votre message' : 'Merci\u00a0!';
  }

  function dessinerPanier(cascade) {
    var corps = $('[data-panier-corps]');
    var pied = $('[data-panier-pied]');
    if (!commande.length) {
      corps.innerHTML = VIDE;
      pied.hidden = true;
      return;
    }
    pied.hidden = false;
    corps.classList.toggle('cascade', !!cascade);
    corps.innerHTML = commande.map(function (l, i) {
      var d = ligne(l);
      return '<div class="art" style="--i:' + i + '">' +
        '<div class="art-nom">' + d.texte.charAt(0).toUpperCase() + d.texte.slice(1) + '<span>' + euros(d.prix) + ' l\'unité</span></div>' +
        '<div class="qte qte-petit">' +
          '<button type="button" data-p-moins="' + i + '" aria-label="Un de moins">−</button>' +
          '<output data-q>' + l.q + '</output>' +
          '<button type="button" data-p-plus="' + i + '" aria-label="Un de plus">+</button>' +
        '</div>' +
        '<strong class="art-prix" data-art-prix>' + euros(d.total) + '</strong>' +
      '</div>';
    }).join('') + '<button type="button" class="lien vider" data-vider>Vider la commande</button>';
    $('[data-panier-total]').textContent = euros(total());
    majMessage();
  }

  /* + / − dans la fenêtre : la ligne change sur place, elle s'en va en glissant à zéro */
  function changerQte(i, delta, bouton) {
    var l = commande[i];
    var avantTotal = total();
    var rangee = bouton.closest('.art');
    if (l.q + delta <= 0) {
      var finir = function () { commande.splice(i, 1); garder(); majCompteurs(); dessinerPanier(); };
      if (calme || !rangee.animate) return finir();
      rangee.style.overflow = 'hidden';
      rangee.animate([
        { opacity: 1, transform: 'none', height: rangee.offsetHeight + 'px' },
        { opacity: 0, transform: 'translateX(-30px)', height: rangee.offsetHeight + 'px', offset: 0.5 },
        { opacity: 0, transform: 'translateX(-30px)', height: '0px', paddingTop: '0px', paddingBottom: '0px' }
      ], { duration: 420, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards' }).onfinish = finir;
      return;
    }
    l.q += delta; garder();
    var q = $('[data-q]', rangee);
    q.textContent = l.q; sauter(q);
    rouler($('[data-art-prix]', rangee), euros(ligne(l).total), delta > 0);
    rouler($('[data-panier-total]'), euros(total()), total() >= avantTotal);
    majCompteurs(true);
    majMessage();
  }

  function ouvrir(dlg) {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('fige');
  }
  /* La fenêtre redescend avant de se fermer (tout de suite si les animations sont coupées) */
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fermer(dlg) {
    var fin = function () {
      dlg.classList.remove('ferme');
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    };
    if (calme || dlg.classList.contains('ferme')) return fin();
    dlg.classList.add('ferme');
    var fait = false;
    var une = function () { if (!fait) { fait = true; fin(); } };
    dlg.addEventListener('animationend', une, { once: true });
    setTimeout(une, 400);
  }
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('close', function () { document.documentElement.classList.remove('fige'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) fermer(dlg); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); fermer(dlg); }); /* touche Échap */
  });

  document.addEventListener('click', function (e) {
    var c = e.target.closest('button, a');
    if (!c) return;
    if (c.hasAttribute('data-ouvrir-panier')) { vue('liste'); dessinerPanier(true); ouvrir($('[data-panier]')); }
    else if (c.hasAttribute('data-vers-envoi')) { vue('envoi'); }
    else if (c.hasAttribute('data-vers-liste')) { dessinerPanier(); vue('liste'); }
    else if (c.hasAttribute('data-sms')) {
      if (!($('[data-prenom]').value || '').trim()) {
        e.preventDefault();
        var p = $('[data-prenom]');
        p.focus(); p.closest('.champ').classList.remove('manque'); void p.offsetWidth; p.closest('.champ').classList.add('manque');
        toast('Indiquez votre prénom, pour qu\'elle sache qui commande');
        return;
      }
      setTimeout(function () { vue('merci'); }, 700);
    }
    else if (c.hasAttribute('data-fini')) { commande = []; garder(); majCompteurs(); fermer($('[data-panier]')); toast('Merci pour votre commande\u00a0!'); }
    else if (c.hasAttribute('data-ouvrir-mentions')) ouvrir($('[data-mentions]'));
    else if (c.hasAttribute('data-fermer')) fermer(c.closest('dialog'));
    else if (c.hasAttribute('data-p-plus')) changerQte(+c.dataset.pPlus, 1, c);
    else if (c.hasAttribute('data-p-moins')) changerQte(+c.dataset.pMoins, -1, c);
    else if (c.hasAttribute('data-vider')) { commande = []; garder(); majCompteurs(); }
    else if (c.hasAttribute('data-copier')) {
      var ta = $('[data-sms-texte]');
      var fait = function () { toast('Message copié'); };
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(fait, function () { ta.select(); document.execCommand('copy'); fait(); });
      else { ta.select(); document.execCommand('copy'); fait(); }
    }
    else if (c.hasAttribute('data-ajout-direct')) {
      var id = c.dataset.ajoutDirect;
      var sel = $('[data-parfum-lot="' + id + '"]');
      var art = c.closest('article');
      ajouter({ direct: id, parfum: sel && sel.value ? sel.value : '', q: 1 }, (art && $('img', art)) || c, c);
    }
  });

  /* ---------- Choix bougie / fondant ---------- */
  $$('[data-produit]').forEach(function (bloc) {
    var type = bloc.dataset.produit;
    var liste = PARFUMS.filter(function (p) { return existe(p, type); });
    var cle = type === 'bougie' ? 'b' : 'f';
    var etat = { parfum: (liste.filter(function (p) { return p[cle]; })[0] || liste[0]).id, q: 1 };

    $('[data-parfums]', bloc).innerHTML = liste.map(function (p) {
      return '<label class="parfum">' +
        '<input type="radio" name="' + type + '-parfum" value="' + p.id + '"' + (p.id === etat.parfum ? ' checked' : '') + '>' +
        '<span class="pastille" style="--t:' + p.t + '"></span>' + p.nom + '</label>';
    }).join('');

    function format() { return $('input[name="' + (type === 'bougie' ? 'b' : 'f') + '-format"]:checked', bloc).value; }

    /* Les photos de tous les parfums, côte à côte : on les fait défiler au doigt */
    var FL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M';
    var fig = $('[data-photo]', bloc);
    var section = bloc.closest('.rayon');
    fig.innerHTML = '<div class="piste" data-piste>' + liste.map(function (p, i) {
      var src = p[cle] || (type === 'bougie' ? p.f : p.b);
      var autre = !p[cle] && src;
      var alt = (autre ? (type === 'bougie' ? 'Fondants ' : 'Bougie ') : (type === 'bougie' ? 'Bougie ' : 'Fondants ')) + p.nom;
      return '<div class="diapo" role="group" aria-label="' + p.nom + '" data-id="' + p.id + '">' + (src
        ? '<img src="img/' + src + '.webp" alt="' + alt + '" width="750" height="1000"' + (i > 1 ? ' loading="lazy"' : '') + '>'
        : '<div class="sans-photo" style="--t:' + p.t + '"><span>' + p.nom + '</span><small>Photo à venir</small></div>') + '</div>';
    }).join('') + '</div>' +
      '<div class="legende">' +
        '<p class="legende-nom" data-nom aria-live="polite"></p>' +
        '<span class="compte" data-compte></span>' +
        '<button type="button" class="fleche" data-prec aria-label="Parfum précédent">' + FL + '15 5l-7 7 7 7"/></svg></button>' +
        '<button type="button" class="fleche" data-suiv aria-label="Parfum suivant">' + FL + '9 5l7 7-7 7"/></svg></button>' +
      '</div>';
    var piste = $('[data-piste]', fig);
    var diapos = $$('.diapo', piste);
    var vise = -1; /* diapo visée par un défilement automatique : on ignore les étapes intermédiaires */

    function rang(id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return i; return 0; }
    function pas() { return diapos.length > 1 ? diapos[1].offsetLeft - diapos[0].offsetLeft : piste.clientWidth; }

    function photo(depuisPiste) {
      var p = parfum(etat.parfum);
      var i = rang(p.id);
      diapos.forEach(function (d, k) { d.classList.toggle('active', k === i); });
      var autre = !p[cle] && (p.f || p.b);
      var nom = $('[data-nom]', fig);
      nom.innerHTML = p.nom + (autre ? '<span>Photo ' + (type === 'bougie' ? 'des fondants' : 'de la bougie') + ' de ce parfum</span>' : (!p[cle] ? '<span>Photo à venir</span>' : ''));
      nom.classList.remove('change'); void nom.offsetWidth; nom.classList.add('change');
      $('[data-compte]', fig).textContent = (i < 9 ? '0' : '') + (i + 1) + ' / ' + liste.length;
      $('[data-prec]', fig).disabled = i === 0;
      $('[data-suiv]', fig).disabled = i === liste.length - 1;
      section.setAttribute('data-teinte', '');
      section.style.setProperty('--t', p.t);
      var radio = $('input[name="' + type + '-parfum"][value="' + p.id + '"]', bloc);
      if (radio && !radio.checked) radio.checked = true;
      if (!depuisPiste) {
        vise = i;
        piste.scrollTo({ left: i * pas(), behavior: calme ? 'auto' : 'smooth' });
        clearTimeout(piste._t); piste._t = setTimeout(function () { vise = -1; }, 900);
      }
    }

    var lu = 0;
    piste.addEventListener('scroll', function () {
      cancelAnimationFrame(lu);
      lu = requestAnimationFrame(function () {
        var i = Math.max(0, Math.min(liste.length - 1, Math.round(piste.scrollLeft / pas())));
        if (vise >= 0) { if (i === vise) vise = -1; return; }
        if (liste[i].id !== etat.parfum) { etat.parfum = liste[i].id; photo(true); maj(); }
      });
    }, { passive: true });
    $('[data-prec]', fig).addEventListener('click', function () { var i = rang(etat.parfum); if (i > 0) { etat.parfum = liste[i - 1].id; photo(); maj(); } });
    $('[data-suiv]', fig).addEventListener('click', function () { var i = rang(etat.parfum); if (i < liste.length - 1) { etat.parfum = liste[i + 1].id; photo(); maj(); } });
    /* Toucher une photo voisine la met au centre */
    diapos.forEach(function (d) {
      d.addEventListener('click', function () { if (d.dataset.id !== etat.parfum) { etat.parfum = d.dataset.id; photo(); maj(); } });
    });

    /* Le curseur glisse jusqu'au format choisi ; la photo prend la taille du format */
    var formats = $('.formats', bloc);
    var curseur = document.createElement('span');
    curseur.className = 'format-curseur'; curseur.setAttribute('aria-hidden', 'true');
    formats.appendChild(curseur);
    /* Chaque format a son petit dessin, à la même échelle : on voit la différence de taille */
    $$('.format', bloc).forEach(function (l) {
      var d = DESSINS[type][$('input', l).value];
      if (!d) return;
      var span = document.createElement('span');
      span.className = 'format-dessin';
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = '<svg viewBox="0 0 64 64">' + d + '</svg>';
      l.insertBefore(span, l.firstChild);
    });
    function placer() {
      var l = $('input[name="' + cle + '-format"]:checked', bloc).closest('.format');
      curseur.style.transform = 'translate(' + l.offsetLeft + 'px,' + l.offsetTop + 'px)';
      curseur.style.width = l.offsetWidth + 'px'; curseur.style.height = l.offsetHeight + 'px';
    }
    window.addEventListener('resize', placer);
    var dernier = PRIX[type][format()];

    function maj() {
      $('[data-val]', bloc).textContent = etat.q;
      var tot = PRIX[type][format()] * etat.q;
      rouler($('[data-total]', bloc), euros(tot), tot >= dernier);
      dernier = tot;
      placer();
      $('[data-choisi]', bloc).textContent = '· ' + parfum(etat.parfum).nom;
    }

    bloc.addEventListener('change', function (e) {
      if (e.target.name === type + '-parfum') { etat.parfum = e.target.value; photo(); }
      maj();
    });
    $('[data-plus]', bloc).addEventListener('click', function () { if (etat.q < 50) { etat.q++; maj(); sauter($('[data-val]', bloc)); } });
    $('[data-moins]', bloc).addEventListener('click', function () { if (etat.q > 1) { etat.q--; maj(); sauter($('[data-val]', bloc)); } });
    $('[data-ajouter]', bloc).addEventListener('click', function () {
      var vue = $('.diapo.active img, .diapo.active .sans-photo', fig);
      ajouter({ type: type, format: format(), parfum: etat.parfum, q: etat.q }, vue, this);
      etat.q = 1; maj();
    });

    photo(true); maj();
    requestAnimationFrame(function () { curseur.classList.add('pret'); });
    piste.scrollLeft = rang(etat.parfum) * pas();
  });

  /* Listes de parfums des lots */
  $$('[data-parfum-lot]').forEach(function (sel) {
    sel.innerHTML = '<option value="">Au choix, je précise par SMS</option>' +
      PARFUMS.filter(function (p) { return existe(p, 'fondant'); }).map(function (p) { return '<option value="' + p.id + '">' + p.nom + '</option>'; }).join('');
  });

  /* ---------- Petit message ---------- */
  var tt;
  function toast(m) {
    var t = $('[data-toast]');
    t.textContent = m; t.classList.add('vu');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('vu'); }, 2200);
  }

  var champPrenom = $('[data-prenom]');
  try { champPrenom.value = localStorage.getItem(CLE + '.prenom') || ''; } catch (e) {}
  champPrenom.addEventListener('input', function () {
    champPrenom.closest('.champ').classList.remove('manque');
    try { localStorage.setItem(CLE + '.prenom', champPrenom.value.trim()); } catch (e) {}
    majMessage();
  });
  $('[data-precision]').addEventListener('input', majMessage);

  $('[data-annee]').textContent = new Date().getFullYear();
  majCompteurs();
})();
