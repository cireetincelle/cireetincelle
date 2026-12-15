/* Cire & Étincelle : une soirée en 3D, que le visiteur fait lui-même.
   Allumer la bougie, choisir un parfum, déposer un fondant qui fond. */
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

export function demarrer(section) {
  var scene3 = section.querySelector('[data-scene]');
  var toile = section.querySelector('[data-toile]');
  var vague = section.querySelector('[data-vague]');
  var etapes = Array.prototype.slice.call(section.querySelectorAll('[data-etape]'));
  var noms = Array.prototype.slice.call(section.querySelectorAll('[data-senteur]'));

  /* Parfums montrés quand la bougie s'allume : couleur vive (fumée) et pastel (écran) */
  /* Les 12 parfums des bougies ; ceux qui se ressemblent partagent la même couleur de fumée */
  var VIOLET = '#9E86C2', ROSEC = '#E28C97', BLEU = '#7FA3D4', JAUNE = '#E2BC45', BEIGE = '#C9A27A';
  var SENTEURS = [
    { n: 'Violette', c: VIOLET }, { n: 'Lila', c: VIOLET },
    { n: 'Pivoine', c: ROSEC }, { n: 'Fleur de lotus', c: ROSEC }, { n: 'Fleur de sakura', c: ROSEC },
    { n: 'Fleur de coton', c: '#6FB2B4' }, { n: 'Linge frais', c: BLEU },
    { n: 'Piña colada', c: JAUNE }, { n: 'Ylang Musc', c: JAUNE },
    { n: 'Monoï', c: BEIGE }, { n: 'Vanille', c: BEIGE }, { n: 'Patchouli', c: '#B98257' }
  ];
  SENTEURS.forEach(function (s) { s.f = '#' + new THREE.Color(s.c).lerp(new THREE.Color('#FFFFFF'), 0.75).getHexString(); });
  var boite = section.querySelector('[data-senteurs]');
  if (boite) boite.innerHTML = SENTEURS.map(function (s) { return '<button type="button" data-senteur aria-pressed="false">' + s.n + '</button>'; }).join('');
  noms = Array.prototype.slice.call(section.querySelectorAll('[data-senteur]'));
  var ROSE = { c: '#D9708E', f: '#F4D3DC' };
  var CREME = ['#FBF8F3', '#E9DFD0'];
  var SOIR = ['#F8E6CC', '#DDB892'];

  var rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 0.95;

  var scene = new THREE.Scene();
  var pm = new THREE.PMREMGenerator(rendu);
  scene.environment = pm.fromScene(new RoomEnvironment(rendu), 0.04).texture;

  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  var cle = new THREE.DirectionalLight('#FFF1E0', 1.1); cle.position.set(2.5, 5, 5); scene.add(cle);
  var dos = new THREE.DirectionalLight('#FFFFFF', 2.4); dos.position.set(-2, 3, -5); scene.add(dos);
  var feu = new THREE.PointLight('#FFB066', 0, 6, 2); scene.add(feu);
  var feu2 = new THREE.PointLight('#FFB066', 0, 3, 2); scene.add(feu2);

  var monde = new THREE.Group(); scene.add(monde);

  /* ---------- Petits outils ---------- */
  function profil(pts) { return pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }); }
  function toileTex(w, h, dessin) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    dessin(c.getContext('2d'));
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function rond(x, cx, cy, r, stops) {
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function rampe(p, a, b) { return lim((p - a) / (b - a)); }
  function doux(t) { return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  var cA = new THREE.Color(), cB = new THREE.Color();
  function couleur(a, b, t) { cA.set(a); cB.set(b); return '#' + cA.lerp(cB, t).getHexString(); }

  /* ---------- La rondelle de bois ---------- */
  var bois = toileTex(512, 512, function (x) {
    x.fillStyle = '#C9A27A'; x.fillRect(0, 0, 512, 512);
    for (var r = 250; r > 4; r -= 7 + Math.random() * 9) {
      x.beginPath(); x.ellipse(256 + Math.random() * 4, 256 + Math.random() * 4, r, r * (0.97 + Math.random() * 0.03), 0, 0, 6.3);
      x.strokeStyle = 'rgba(120,80,45,' + (0.08 + Math.random() * 0.14) + ')'; x.lineWidth = 1 + Math.random() * 2.5; x.stroke();
    }
    x.fillStyle = rond(x, 256, 256, 256, [[0, 'rgba(255,230,190,.25)'], [1, 'rgba(90,55,30,.15)']]); x.fillRect(0, 0, 512, 512);
  });
  var ecorce = toileTex(512, 64, function (x) {
    x.fillStyle = '#5B3E2A'; x.fillRect(0, 0, 512, 64);
    for (var i = 0; i < 900; i++) { x.fillStyle = 'rgba(' + (40 + Math.random() * 50) + ',' + (25 + Math.random() * 20) + ',15,' + (0.2 + Math.random() * 0.3) + ')'; x.fillRect(Math.random() * 512, Math.random() * 64, 1 + Math.random() * 2, 4 + Math.random() * 14); }
  });
  ecorce.wrapS = THREE.RepeatWrapping; ecorce.repeat.x = 3;
  var rondelle = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.55, 0.28, 96), [
    new THREE.MeshStandardMaterial({ map: ecorce, roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ map: bois, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: '#6B4A33', roughness: 1 })
  ]);
  rondelle.scale.z = 0.8;
  rondelle.position.y = -0.14;
  monde.add(rondelle);

  /* Ombre douce sous l'ensemble */
  var ombre = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: toileTex(128, 128, function (x) {
    x.fillStyle = rond(x, 64, 64, 62, [[0, 'rgba(60,40,25,.45)'], [0.6, 'rgba(60,40,25,.12)'], [1, 'rgba(60,40,25,0)']]); x.fillRect(0, 0, 128, 128);
  }) }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = -0.29; ombre.scale.y = 0.8;
  monde.add(ombre);

  /* ---------- La bougie ---------- */
  var bougie = new THREE.Group(); bougie.position.set(-0.75, 0, 0.25); monde.add(bougie);
  var verre = new THREE.Mesh(
    new THREE.LatheGeometry(profil([[0, 0], [0.9, 0], [0.99, 0.03], [1.02, 0.12], [1.02, 1.42], [1.0, 1.45], [0.975, 1.42], [0.975, 0.12], [0.9, 0.08], [0, 0.08]]), 96),
    new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false })
  );
  verre.renderOrder = 2;
  var cireMat = new THREE.MeshPhysicalMaterial({ color: '#E7D6F0', roughness: 0.7, envMapIntensity: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#FFF3E0'), emissive: new THREE.Color('#FF9A4A'), emissiveIntensity: 0.02 });
  var cire = new THREE.Mesh(new THREE.LatheGeometry(profil([[0, 0.085], [0.95, 0.085], [0.962, 0.11], [0.962, 1.08], [0.94, 1.105], [0.8, 1.1], [0.3, 1.085], [0, 1.08]]), 96), cireMat);
  var courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.95, 0), new THREE.Vector3(0, 1.15, 0), new THREE.Vector3(0.015, 1.27, 0), new THREE.Vector3(0.04, 1.33, 0)]);
  var meche = new THREE.Mesh(new THREE.TubeGeometry(courbe, 24, 0.017, 8), new THREE.MeshStandardMaterial({ color: '#2B211C', roughness: 0.9 }));
  bougie.add(verre, cire, meche);

  /* Décors posés sur la cire (fleurs et cœurs) */
  var decorMat = new THREE.MeshPhysicalMaterial({ color: '#B49ED6', roughness: 0.55, envMapIntensity: 0.6, sheen: 0.5 });
  var coeurMat = new THREE.MeshPhysicalMaterial({ color: '#F0B7C0', roughness: 0.55, envMapIntensity: 0.6, sheen: 0.5 });
  var coeurForme = new THREE.Shape();
  coeurForme.moveTo(0, -0.1);
  coeurForme.bezierCurveTo(-0.02, -0.07, -0.12, -0.02, -0.1, 0.04);
  coeurForme.bezierCurveTo(-0.08, 0.1, -0.02, 0.1, 0, 0.05);
  coeurForme.bezierCurveTo(0.02, 0.1, 0.08, 0.1, 0.1, 0.04);
  coeurForme.bezierCurveTo(0.12, -0.02, 0.02, -0.07, 0, -0.1);
  var coeurGeo = new THREE.ExtrudeGeometry(coeurForme, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 4, curveSegments: 16 });
  coeurGeo.center();
  var petaleGeo = new THREE.SphereGeometry(0.075, 20, 12); petaleGeo.scale(1, 0.38, 0.7);
  var pistil = new THREE.MeshStandardMaterial({ color: '#F1D98E', roughness: 0.5 });
  function fleur() {
    var g = new THREE.Group();
    for (var i = 0; i < 5; i++) {
      var pe = new THREE.Mesh(petaleGeo, decorMat), a = i / 5 * Math.PI * 2;
      pe.position.set(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07); pe.rotation.y = -a; g.add(pe);
    }
    var m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 10), pistil); m.position.y = 0.02; m.scale.y = 0.7; g.add(m);
    return g;
  }
  [[0.55, 0.2, 'f', 1.1], [0.6, 1.5, 'c', 0.9], [0.5, 2.6, 'f', 0.85], [0.62, 3.7, 'c', 1], [0.45, 4.8, 'f', 1.2]].forEach(function (p) {
    var d;
    if (p[2] === 'f') d = fleur(); else { d = new THREE.Mesh(coeurGeo, coeurMat); d.rotation.x = -Math.PI / 2; }
    d.position.set(Math.cos(p[1]) * p[0], 1.12, Math.sin(p[1]) * p[0]);
    d.rotation.y = p[1] * 1.7; d.scale.setScalar(p[3]);
    bougie.add(d);
  });

  /* ---------- Les flammes ---------- */
  var texFlamme = toileTex(128, 256, function (x) {
    x.fillStyle = rond(x, 64, 165, 110, [[0, 'rgba(255,255,235,1)'], [0.35, 'rgba(255,190,90,.95)'], [1, 'rgba(255,120,30,0)']]);
    x.beginPath(); x.moveTo(64, 8);
    x.bezierCurveTo(98, 90, 112, 150, 106, 190); x.bezierCurveTo(98, 238, 30, 238, 22, 190);
    x.bezierCurveTo(16, 150, 30, 90, 64, 8); x.fill();
  });
  var texHalo = toileTex(256, 256, function (x) {
    x.fillStyle = rond(x, 128, 128, 127, [[0, 'rgba(255,190,110,.6)'], [0.35, 'rgba(255,150,70,.2)'], [1, 'rgba(255,140,60,0)']]); x.fillRect(0, 0, 256, 256);
  });
  function sprite(tex) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.renderOrder = 3; return s; }
  var flamme = sprite(texFlamme), halo = sprite(texHalo);
  bougie.add(flamme, halo);

  /* ---------- Le brûle-parfum et le fondant ---------- */
  var brule = new THREE.Group(); brule.position.set(1.05, 0, -0.35); monde.add(brule);
  var ceramique = new THREE.MeshPhysicalMaterial({ color: '#F4EEE6', roughness: 0.35, clearcoat: 0.6, envMapIntensity: 0.8 });
  var corps = new THREE.Mesh(new THREE.LatheGeometry(profil([[0, 0], [0.6, 0], [0.62, 0.04], [0.56, 0.95], [0.6, 1.0], [0.52, 1.0], [0.5, 0.95], [0.5, 0.1], [0, 0.1]]), 72), ceramique);
  var coupelle = new THREE.Mesh(new THREE.LatheGeometry(profil([[0, 1.04], [0.45, 1.05], [0.66, 1.16], [0.7, 1.24], [0.66, 1.25], [0.6, 1.18], [0.42, 1.1], [0, 1.09]]), 72), ceramique);
  brule.add(corps, coupelle);
  /* L'ouverture en arche, sur le devant, où l'on glisse la bougie chauffe-plat */
  var archeTex = toileTex(128, 160, function (x) {
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(24, 160); x.lineTo(24, 64); x.arc(64, 64, 40, Math.PI, 0); x.lineTo(104, 160); x.fill();
  });
  var archeMat = new THREE.MeshBasicMaterial({ color: '#2A1D16', alphaMap: archeTex, transparent: true, side: THREE.DoubleSide });
  var trou = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.618, 0.5, 24, 1, true, -0.5, 1), archeMat);
  trou.position.y = 0.36; brule.add(trou);
  var petiteFlamme = sprite(texFlamme), petitHalo = sprite(texHalo);
  petiteFlamme.position.set(0, 0.34, 0.62); petitHalo.position.set(0, 0.36, 0.64);
  brule.add(petiteFlamme, petitHalo);
  /* Le fondant en cœur, puis la cire fondue dans la coupelle */
  var fondantMat = new THREE.MeshPhysicalMaterial({ color: '#EFA3B6', roughness: 0.5, sheen: 0.5, envMapIntensity: 0.6, transparent: true });
  var fondant = new THREE.Mesh(coeurGeo, fondantMat);
  fondant.rotation.x = -Math.PI / 2; fondant.scale.setScalar(2.6);
  brule.add(fondant);
  var flaque = new THREE.Mesh(new THREE.CircleGeometry(0.52, 48), new THREE.MeshPhysicalMaterial({ color: '#E98FA6', roughness: 0.15, clearcoat: 1, envMapIntensity: 1 }));
  flaque.rotation.x = -Math.PI / 2; flaque.position.y = 1.16; brule.add(flaque);

  /* ---------- Le parfum : des volutes de couleur qui montent ---------- */
  var texFumee = toileTex(128, 128, function (x) {
    x.fillStyle = rond(x, 64, 64, 63, [[0, 'rgba(255,255,255,.9)'], [0.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(0, 0, 128, 128);
  });
  function volutes(nb) {
    var l = [];
    for (var i = 0; i < nb; i++) {
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFumee, transparent: true, depthWrite: false, opacity: 0 }));
      s.renderOrder = 4;
      s.userData = { d: i / nb, v: 0.16 + Math.random() * 0.1, a: Math.random() * 6.28, r: 0.4 + Math.random() * 0.6, s: 0.32 + Math.random() * 0.34 };
      l.push(s);
    }
    return l;
  }
  var fumee = volutes(36), fumee2 = volutes(22);
  fumee.forEach(function (s) { bougie.add(s); });
  fumee2.forEach(function (s) { brule.add(s); });
  function anime(liste, t, force, coul, depart, monte) {
    liste.forEach(function (s) {
      var u = s.userData;
      var h = (u.d + t * u.v) % 1;
      s.visible = force > 0.01;
      if (!s.visible) return;
      s.position.set(Math.sin(u.a + h * 5) * u.r * h * 1.4, depart + h * monte, Math.cos(u.a + h * 4) * u.r * h * 0.8);
      var k = u.s * (0.4 + h * 2.2);
      s.scale.set(k, k, 1);
      s.material.color.set(coul).offsetHSL(0, 0.12, -0.1);
      s.material.opacity = force * Math.sin(h * Math.PI) * 0.85;
    });
  }

  /* ---------- Cadrage ---------- */
  var large = false;
  function taille() {
    var w = toile.clientWidth, h = toile.clientHeight;
    if (!w || !h) return;
    large = window.innerWidth >= 900;
    rendu.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = large ? 32 : 38;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', taille);
  taille();

  /* ---------- Les gestes du visiteur ---------- */
  var etat = { allume: false, senteur: 0, fondant: false };
  var tFondant = -1, tSenteur = -10;
  function montre(i) {
    etapes.forEach(function (e, k) {
      e.classList.toggle('vu', k === i);
      e.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
  }
  function choisir(k) {
    etat.senteur = k; tSenteur = horloge.getElapsedTime();
    noms.forEach(function (n, j) { n.classList.toggle('vu', j === k); n.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
  }
  section.addEventListener('click', function (e) {
    var g = e.target.closest('[data-geste]'), n = e.target.closest('[data-senteur]');
    if (n) { choisir(noms.indexOf(n)); return; }
    if (!g) return;
    var quoi = g.getAttribute('data-geste');
    var r = scene3.getBoundingClientRect();
    if (window.innerWidth < 900 && (r.top < 0 || r.top > window.innerHeight * 0.25)) window.scrollTo({ top: r.top + window.scrollY - 8, behavior: 'smooth' });
    if (quoi === 'allumer') { etat.allume = true; choisir(0); montre(1); }
    else if (quoi === 'fondant') { etat.fondant = true; tFondant = horloge.getElapsedTime() + 0.8; montre(2); }
    else if (quoi === 'revoir') { etat.allume = false; etat.fondant = false; tFondant = -1; montre(0); }
  });
  noms.forEach(function (n, i) { if (SENTEURS[i]) n.style.setProperty('--c', SENTEURS[i].c); });

  /* Le halo de couleur part de la flamme ou de la coupelle */
  var proj = new THREE.Vector3(), regard = new THREE.Vector3();
  function vagueDepuis(obj, y, coul, rayon) {
    proj.set(0, y, 0); obj.localToWorld(proj); proj.project(camera);
    vague.style.setProperty('--vx', ((proj.x + 1) / 2 * 100).toFixed(1) + '%');
    vague.style.setProperty('--vy', ((1 - proj.y) / 2 * 100).toFixed(1) + '%');
    vague.style.setProperty('--vr', (14 + rayon * 26).toFixed(1) + 'vmax');
    vague.style.setProperty('--vc', coul);
  }

  var horloge = new THREE.Clock();
  var vue = false, avant = 0;
  var f = 0, b = 0, cx = 0.05, dist = 0;
  var coulFumee = new THREE.Color(SENTEURS[0].c), cible = new THREE.Color();
  function vers(v, c, dt, vit) { return v + (c - v) * Math.min(1, dt * vit); }

  function image() {
    var t = horloge.getElapsedTime();
    var dt = Math.min(0.05, t - avant); avant = t;
    var vacille = 1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 23) * 0.02;

    /* La bougie */
    f = vers(f, etat.allume ? 1 : 0, dt, 2.2);
    flamme.visible = halo.visible = f > 0.01;
    flamme.material.opacity = f;
    flamme.scale.set(0.17 * f, 0.42 * f * vacille, 1);
    flamme.position.set(0.04 + Math.sin(t * 5) * 0.006, 1.33 + 0.2 * f * vacille, 0);
    halo.material.opacity = f; halo.scale.set(2 * f, 2 * f, 1); halo.position.set(0.04, 1.5, 0);
    feu.intensity = f * 2.4 * vacille;
    feu.position.set(bougie.position.x, 1.6, bougie.position.z + 0.2);
    cireMat.emissiveIntensity = 0.02 + f * 0.09 * vacille;
    var s = SENTEURS[etat.senteur];
    coulFumee.lerp(cible.set(s.c), Math.min(1, dt * 3));
    cireMat.color.set(couleur('#EDE2D2', s.f, 0.5 * f));
    anime(fumee, t, f, '#' + coulFumee.getHexString(), 1.6, 2.6);

    /* Le brûle-parfum et le fondant */
    b = vers(b, etat.fondant ? 1 : 0, dt, 2.5);
    var k = tFondant > 0 ? (t - tFondant) / 3.4 : -1;
    var chute = doux(rampe(k, 0, 0.28)), fonte = doux(rampe(k, 0.32, 1));
    fondant.visible = etat.fondant && k > 0 && fonte < 0.999;
    fondant.position.set(0, 1.18 + (1 - chute) * 2.6 - fonte * 0.05, 0);
    fondant.rotation.z = (1 - chute) * 2.2;
    fondant.scale.set(2.6 * (1 + fonte * 0.25), 2.6 * (1 + fonte * 0.25), 2.6 * (1 - fonte * 0.85));
    fondantMat.opacity = 1 - doux(rampe(k, 0.8, 1));
    flaque.visible = etat.fondant && fonte > 0.001;
    flaque.scale.setScalar(Math.max(0.001, doux(rampe(k, 0.32, 0.85)) * 1.05));
    petiteFlamme.visible = petitHalo.visible = b > 0.01;
    petiteFlamme.material.opacity = b; petiteFlamme.scale.set(0.09 * b, 0.2 * b * vacille, 1);
    petitHalo.material.opacity = b * 0.9; petitHalo.scale.set(0.9 * b, 0.9 * b, 1);
    archeMat.color.set(couleur('#2A1D16', '#B9651F', b * 0.55 * vacille));
    feu2.intensity = b * 1.2 * vacille;
    feu2.position.set(brule.position.x, 0.5, brule.position.z + 0.8);
    var forceFondant = etat.fondant ? doux(rampe(k, 0.45, 0.9)) : 0;
    anime(fumee2, t, forceFondant, ROSE.c, 1.2, 2.2);

    /* Cadrage : la bougie, puis le brûle-parfum le temps qu'il fonde, puis les deux */
    var surBrule = etat.fondant && k < 1.25;
    cx = vers(cx, surBrule ? brule.position.x * 0.75 : (etat.fondant ? 0.15 : 0.05), dt, 1.4);
    var d = large ? (surBrule ? 8.5 : 10) : (surBrule ? 6.8 : 8.4);
    dist = dist ? vers(dist, d, dt, 1.4) : d;
    camera.position.set(cx + Math.sin(t * 0.25) * 0.15, large ? 3 : 4, dist);
    regard.set(cx, large ? 0.6 : 0.5, 0);
    camera.lookAt(regard);
    monde.rotation.y = -0.1 + Math.sin(t * 0.15) * 0.06;
    monde.position.y = large ? -0.2 : -0.3;

    /* Fond : crème, puis lumière du soir ; halo du parfum choisi */
    scene3.style.setProperty('--f1', couleur(CREME[0], SOIR[0], f));
    scene3.style.setProperty('--f2', couleur(CREME[1], SOIR[1], f));
    if (forceFondant > 0.01) {
      vague.style.opacity = forceFondant * 0.85;
      vagueDepuis(brule, 1.8, ROSE.c, forceFondant);
    } else {
      vague.style.opacity = f * 0.85;
      vagueDepuis(bougie, 2.2, '#' + coulFumee.getHexString(), 0.6 + 0.4 * doux(lim((t - tSenteur) / 1.4)));
    }
    rendu.toneMappingExposure = mix(0.95, 1.05, f);
    cle.intensity = mix(1.1, 0.75, f);
    rendu.render(scene, camera);
  }

  var boucle = null;
  function tourne() { image(); boucle = vue ? requestAnimationFrame(tourne) : null; }
  new IntersectionObserver(function (es) {
    vue = es[0].isIntersecting;
    if (vue) { taille(); if (!boucle) { avant = horloge.getElapsedTime(); tourne(); } }
  }, { rootMargin: '100px 0px' }).observe(scene3);

  montre(0);
  section.classList.add('pret');
  image();
}
