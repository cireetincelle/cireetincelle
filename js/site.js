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
    { id: 'lotus', nom: 'Fleur de lotus', t: '#F0CFCB', b: 'bougie-fleur-de-lotus' },
    { id: 'vanille', nom: 'Vanille', t: '#E7D5B5', b: 'bougie-vanille' },
    { id: 'sakura', nom: 'Fleur de sakura', t: '#E9C6CE', b: 'bougie-sakura', f: 'fondant-sakura' },
    { id: 'patchouli', nom: 'Patchouli', t: '#C9A98A', b: 'bougie-patchouli', f: 'fondant-patchouli' },
    { id: 'ylang', nom: 'Ylang Musc', t: '#EFDF8A', b: 'bougie-ylang-musc', f: 'fondant-ylang-musc' },
    { id: 'pivoine', nom: 'Pivoine', t: '#EBA7AE', b: 'bougie-pivoine', f: 'fondant-pivoine' },
    { id: 'rose', nom: 'Rose', t: '#C9537A', f: 'fondant-rose', fondantSeul: true }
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

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var euros = function (n) {
    return (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  };
  var parfum = function (id) { return PARFUMS.filter(function (p) { return p.id === id; })[0]; };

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
    var t = 'Bonjour, je voudrais commander :\n';
    commande.forEach(function (l) {
      var d = ligne(l);
      t += '- ' + l.q + ' ' + d.texte + ' (' + euros(d.total) + ')\n';
    });
    t += 'Total : ' + euros(total()) + '\n';
    t += 'Mon prénom : ';
    return t;
  }

  /* ---------- Compteurs, barre du bas ---------- */
  function majCompteurs() {
    var n = nbArticles();
    $$('[data-nb]').forEach(function (e) { e.textContent = n; e.hidden = n === 0; });
    var barre = $('[data-barre]');
    barre.hidden = n === 0;
    document.body.classList.toggle('avec-barre', n > 0);
    $('[data-barre-nb]').textContent = n + (n > 1 ? ' articles' : ' article');
    $('[data-barre-total]').textContent = euros(total());
    if ($('[data-panier]').open) dessinerPanier();
  }

  /* ---------- Panier ---------- */
  function dessinerPanier() {
    var corps = $('[data-panier-corps]');
    var pied = $('[data-panier-pied]');
    if (!commande.length) {
      corps.innerHTML = '<p class="vide">Votre commande est vide pour l\'instant.<br>Choisissez un parfum et touchez « Ajouter ».</p>';
      pied.hidden = true;
      return;
    }
    pied.hidden = false;
    corps.innerHTML = commande.map(function (l, i) {
      var d = ligne(l);
      return '<div class="art">' +
        '<div class="art-nom">' + d.texte.charAt(0).toUpperCase() + d.texte.slice(1) + '<span>' + euros(d.prix) + ' l\'unité</span></div>' +
        '<div class="qte qte-petit">' +
          '<button type="button" data-p-moins="' + i + '" aria-label="Un de moins">−</button>' +
          '<output>' + l.q + '</output>' +
          '<button type="button" data-p-plus="' + i + '" aria-label="Un de plus">+</button>' +
        '</div>' +
        '<strong class="art-prix">' + euros(d.total) + '</strong>' +
      '</div>';
    }).join('') + '<button type="button" class="lien vider" data-vider>Vider la commande</button>';
    $('[data-panier-total]').textContent = euros(total());
    var t = texteSms();
    $('[data-sms]').href = 'sms:' + TEL + '?&body=' + encodeURIComponent(t);
    $('[data-sms-texte]').value = t;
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
    if (c.hasAttribute('data-ouvrir-panier')) { dessinerPanier(); ouvrir($('[data-panier]')); }
    else if (c.hasAttribute('data-ouvrir-mentions')) ouvrir($('[data-mentions]'));
    else if (c.hasAttribute('data-fermer')) fermer(c.closest('dialog'));
    else if (c.hasAttribute('data-p-plus')) { commande[+c.dataset.pPlus].q++; garder(); majCompteurs(); }
    else if (c.hasAttribute('data-p-moins')) {
      var i = +c.dataset.pMoins;
      if (--commande[i].q <= 0) commande.splice(i, 1);
      garder(); majCompteurs();
    }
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
    var liste = PARFUMS.filter(function (p) { return type === 'fondant' || !p.fondantSeul; });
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
    var ECHELLE = type === 'bougie' ? { petit: 0.9, grand: 1 } : { petit: 0.88, moyen: 0.94, grand: 1 };
    function placer() {
      var l = $('input[name="' + cle + '-format"]:checked', bloc).closest('.format');
      curseur.style.transform = 'translate(' + l.offsetLeft + 'px,' + l.offsetTop + 'px)';
      curseur.style.width = l.offsetWidth + 'px'; curseur.style.height = l.offsetHeight + 'px';
      fig.style.setProperty('--echelle', ECHELLE[format()]);
    }
    window.addEventListener('resize', placer);
    var dernier = PRIX[type][format()];
    function rouler(el, texte, monte) {
      if (calme || el.textContent === texte) { el.textContent = texte; return; }
      var ancien = el.querySelector('.r-new');
      el.innerHTML = '<span class="roule' + (monte ? '' : ' bas') + '"><span class="r-old">' + (ancien ? ancien.textContent : el.textContent) + '</span><span class="r-new">' + texte + '</span></span>';
    }
    function sauter(el) { el.classList.remove('saute'); void el.offsetWidth; el.classList.add('saute'); }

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
      PARFUMS.map(function (p) { return '<option value="' + p.id + '">' + p.nom + '</option>'; }).join('');
  });

  /* ---------- Petit message ---------- */
  var tt;
  function toast(m) {
    var t = $('[data-toast]');
    t.textContent = m; t.classList.add('vu');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('vu'); }, 2200);
  }

  $('[data-annee]').textContent = new Date().getFullYear();
  majCompteurs();
})();
