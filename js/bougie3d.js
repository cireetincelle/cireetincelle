/* Cire & Étincelle : la bougie en 3D, démontée puis allumée au fil du défilement */
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

export function demarrer(section) {
  var scene3 = section.querySelector('[data-scene]');
  var toile = section.querySelector('[data-toile]');
  var chapitres = Array.prototype.slice.call(section.querySelectorAll('[data-chap]'));
  var points = Array.prototype.slice.call(section.querySelectorAll('[data-point]'));
  var noms = Array.prototype.slice.call(section.querySelectorAll('[data-senteur]'));
  var N = chapitres.length;

  /* Parfums montrés au chapitre du parfum : teinte des décors et de la lumière */
  var SENTEURS = [
    { c: '#B8A6CF', f1: '#EEE6F4', f2: '#D9CDE6' },
    { c: '#EBA7AE', f1: '#F8E7E6', f2: '#EBCACB' },
    { c: '#9FC9CB', f1: '#E6F1F0', f2: '#C9DFDE' },
    { c: '#EDD27A', f1: '#FAF0D2', f2: '#EBDAA6' }
  ];
  var CREME = { f1: '#FBF8F3', f2: '#E9DFD0' };
  var NUIT = { f1: '#5A3A28', f2: '#140D0A' };

  var rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 0.92;

  var scene = new THREE.Scene();
  var pm = new THREE.PMREMGenerator(rendu);
  scene.environment = pm.fromScene(new RoomEnvironment(rendu), 0.04).texture;

  var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 3.2, 7.2);

  /* Lumières : une douce de face, une forte derrière (les bords brillent), la flamme */
  var cle = new THREE.DirectionalLight('#FFF1E0', 1.1); cle.position.set(2.5, 4, 5); scene.add(cle);
  var dos = new THREE.DirectionalLight('#FFFFFF', 3); dos.position.set(-2, 3, -5); scene.add(dos);
  var feu = new THREE.PointLight('#FFB066', 0, 7, 2); scene.add(feu);

  var bougie = new THREE.Group(); scene.add(bougie);

  /* Ombre douce sous la bougie */
  var oc = document.createElement('canvas'); oc.width = oc.height = 128;
  var ox = oc.getContext('2d'); var og = ox.createRadialGradient(64, 64, 4, 64, 64, 62);
  og.addColorStop(0, 'rgba(60,40,30,.55)'); og.addColorStop(0.55, 'rgba(60,40,30,.18)'); og.addColorStop(1, 'rgba(60,40,30,0)');
  ox.fillStyle = og; ox.fillRect(0, 0, 128, 128);
  var ombre = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(oc), transparent: true, depthWrite: false }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = -0.005; ombre.renderOrder = -1;
  bougie.add(ombre);

  /* Le pot en verre (profil qu'on fait tourner) */
  function profil(pts) { return pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }); }
  var verre = new THREE.Mesh(
    new THREE.LatheGeometry(profil([[0, 0], [0.9, 0], [0.99, 0.03], [1.02, 0.12], [1.02, 1.42], [1.0, 1.45], [0.975, 1.42], [0.975, 0.12], [0.9, 0.08], [0, 0.08]]), 96),
    new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.14, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false })
  );
  verre.renderOrder = 2;
  bougie.add(verre);

  /* La cire de soja */
  var cireMat = new THREE.MeshPhysicalMaterial({ color: '#EEDDC4', roughness: 0.7, envMapIntensity: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#FFF3E0'), emissive: new THREE.Color('#FF9A4A'), emissiveIntensity: 0 });
  var cire = new THREE.Mesh(
    new THREE.LatheGeometry(profil([[0, 0.085], [0.95, 0.085], [0.962, 0.11], [0.962, 1.08], [0.94, 1.105], [0.8, 1.1], [0.3, 1.085], [0, 1.08]]), 96),
    cireMat
  );
  bougie.add(cire);

  /* La mèche */
  var meche = new THREE.Group();
  var courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.95, 0), new THREE.Vector3(0, 1.15, 0), new THREE.Vector3(0.015, 1.27, 0), new THREE.Vector3(0.04, 1.33, 0)]);
  var fil = new THREE.Mesh(new THREE.TubeGeometry(courbe, 24, 0.017, 8), new THREE.MeshStandardMaterial({ color: '#2B211C', roughness: 0.9 }));
  var braise = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), new THREE.MeshStandardMaterial({ color: '#1C1410', emissive: new THREE.Color('#FF6A1A'), emissiveIntensity: 0 }));
  braise.position.set(0.04, 1.335, 0);
  meche.add(fil, braise);
  bougie.add(meche);

  /* La flamme : deux images douces, ajoutées à la lumière */
  function tache(interieur, exterieur, forme) {
    var c = document.createElement('canvas'); c.width = forme ? 128 : 256; c.height = 256;
    var x = c.getContext('2d');
    var g = forme ? x.createRadialGradient(64, 170, 2, 64, 150, 110) : x.createRadialGradient(128, 128, 2, 128, 128, 127);
    g.addColorStop(0, interieur); g.addColorStop(0.35, exterieur); g.addColorStop(1, 'rgba(255,120,30,0)');
    x.fillStyle = g;
    if (forme) {
      x.beginPath(); x.moveTo(64, 8);
      x.bezierCurveTo(98, 90, 112, 150, 106, 190); x.bezierCurveTo(98, 238, 30, 238, 22, 190);
      x.bezierCurveTo(16, 150, 30, 90, 64, 8); x.fill();
    } else { x.fillRect(0, 0, 256, 256); }
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function sprite(tex, op) {
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op }));
  }
  var flamme = sprite(tache('rgba(255,255,235,1)', 'rgba(255,190,90,.95)', true), 1);
  var halo = sprite(tache('rgba(255,180,90,.55)', 'rgba(255,140,60,.18)', false), 1);
  flamme.renderOrder = halo.renderOrder = 3;
  bougie.add(halo, flamme);

  /* Le parfum : de petites bulles de couleur qui montent de la cire */
  var NB = 46, bulles = new Float32Array(NB * 3), graines = [];
  for (var b = 0; b < NB; b++) graines.push({ a: Math.random() * 6.28, r: Math.random() * 0.8, v: 0.25 + Math.random() * 0.35, d: Math.random() });
  var bulGeo = new THREE.BufferGeometry(); bulGeo.setAttribute('position', new THREE.BufferAttribute(bulles, 3));
  var rc = document.createElement('canvas'); rc.width = rc.height = 64;
  var rx = rc.getContext('2d'); var rg = rx.createRadialGradient(32, 32, 0, 32, 32, 31);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.5, 'rgba(255,255,255,.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  rx.fillStyle = rg; rx.fillRect(0, 0, 64, 64);
  var bulMat = new THREE.PointsMaterial({ size: 0.17, map: new THREE.CanvasTexture(rc), transparent: true, depthWrite: false, opacity: 0, color: '#B8A6CF' });
  var nuage = new THREE.Points(bulGeo, bulMat); nuage.renderOrder = 4;
  bougie.add(nuage);

  /* Les décors en cire : fleurs et cœurs posés sur le dessus */
  var decorMat = new THREE.MeshPhysicalMaterial({ color: '#C3B2D8', envMapIntensity: 0.6, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#FFFFFF') });
  var coeurMat = decorMat.clone(); coeurMat.color.set('#E9A9B0');
  var coeurForme = new THREE.Shape();
  coeurForme.moveTo(0, -0.1);
  coeurForme.bezierCurveTo(-0.02, -0.07, -0.12, -0.02, -0.1, 0.04);
  coeurForme.bezierCurveTo(-0.08, 0.1, -0.02, 0.1, 0, 0.05);
  coeurForme.bezierCurveTo(0.02, 0.1, 0.08, 0.1, 0.1, 0.04);
  coeurForme.bezierCurveTo(0.12, -0.02, 0.02, -0.07, 0, -0.1);
  var coeurGeo = new THREE.ExtrudeGeometry(coeurForme, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 4, curveSegments: 16 });
  coeurGeo.center();
  var petaleGeo = new THREE.SphereGeometry(0.075, 20, 12); petaleGeo.scale(1, 0.38, 0.7);
  var coeurDeFleur = new THREE.MeshStandardMaterial({ color: '#F1D98E', roughness: 0.5 });
  function fleur() {
    var g = new THREE.Group();
    for (var i = 0; i < 5; i++) {
      var p = new THREE.Mesh(petaleGeo, decorMat);
      var a = i / 5 * Math.PI * 2;
      p.position.set(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07); p.rotation.y = -a;
      g.add(p);
    }
    var m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 10), coeurDeFleur); m.position.y = 0.02; m.scale.y = 0.7;
    g.add(m);
    return g;
  }
  var decors = [];
  var PLACES = [[0.55, 0.2, 'f', 1.1], [0.6, 1.5, 'c', 0.9], [0.5, 2.6, 'f', 0.85], [0.62, 3.6, 'c', 1], [0.42, 4.6, 'f', 1.2], [0.2, 5.6, 'c', 0.8], [0.05, 0.9, 'f', 0.75]];
  PLACES.forEach(function (p, i) {
    var d;
    if (p[2] === 'f') d = fleur();
    else { d = new THREE.Mesh(coeurGeo, coeurMat); d.rotation.x = -Math.PI / 2; }
    var g = new THREE.Group(); g.add(d);
    g.userData = { x: Math.cos(p[1]) * p[0], z: Math.sin(p[1]) * p[0], r: p[1] * 1.7, s: p[3], i: i };
    g.rotation.y = g.userData.r;
    bougie.add(g); decors.push(g);
  });

  /* Mise en page : bougie à droite sur ordinateur, en haut sur téléphone */
  var large = false;
  function taille() {
    var w = scene3.clientWidth, h = scene3.clientHeight;
    large = w >= 900;
    rendu.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = large ? 30 : (w / h < 0.6 ? 52 : 40);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', taille);
  taille();

  /* Petits outils */
  function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function rampe(p, a, b) { return lim((p - a) / (b - a)); }
  function doux(t) { return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  var cA = new THREE.Color(), cB = new THREE.Color();
  function couleur(a, b, t) { cA.set(a); cB.set(b); return '#' + cA.lerp(cB, t).getHexString(); }

  var visee = 0, p = 0, actif = -1, senteur = -1;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function avancement() {
    var r = section.getBoundingClientRect();
    var course = section.offsetHeight - window.innerHeight;
    return course > 0 ? lim(-r.top / course) : 1;
  }

  function chapitre(i) {
    if (i === actif) return;
    var ancien = actif; actif = i;
    chapitres.forEach(function (c, k) {
      c.classList.toggle('vu', k === i);
      c.classList.toggle('parti', k === ancien);
      c.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
    points.forEach(function (d, k) { d.classList.toggle('vu', k === i); });
  }

  var horloge = new THREE.Clock();
  var vue = false;

  function image() {
    var t = horloge.getElapsedTime();
    visee = calme ? 1 : avancement();
    p += (visee - p) * (calme ? 1 : 0.085);

    chapitre(Math.min(N - 1, Math.floor(p * N * 0.9999)));

    /* 1. Démontage (chapitres 2 et 3), remontage avant les décors */
    var e = doux(rampe(p, 0.12, 0.3)) * (1 - doux(rampe(p, 0.56, 0.7)));
    verre.position.y = -e * 0.95;
    ombre.position.y = -e * 0.95 - 0.005;
    cire.position.y = e * 0.55;
    meche.position.y = e * 1.3;
    verre.material.opacity = 0.14 + e * 0.1;

    /* 2. Parfum : la lumière et le fond prennent la couleur de chaque senteur */
    var pp = rampe(p, 0.38, 0.6);
    var enParfum = p > 0.36 && p < 0.62;
    var k = Math.min(SENTEURS.length - 1, Math.floor(pp * SENTEURS.length));
    if (enParfum && k !== senteur) {
      senteur = k;
      noms.forEach(function (n, j) { n.classList.toggle('vu', j === k); });
    }
    var s = SENTEURS[enParfum ? k : 0];
    var parfumFort = doux(rampe(p, 0.36, 0.42)) * (1 - doux(rampe(p, 0.58, 0.64)));
    dos.color.set(couleur('#FFFFFF', s.c, parfumFort));
    cireMat.color.set(couleur('#EEDDC4', s.f2, parfumFort * 0.35));

    bulMat.opacity = parfumFort * 0.85;
    nuage.visible = parfumFort > 0.01;
    if (nuage.visible) {
      bulMat.color.set(s.c).offsetHSL(0, 0.15, -0.08);
      graines.forEach(function (g, i) {
        var h = (g.d + t * g.v * 0.35) % 1;
        bulles[i * 3] = Math.cos(g.a + h * 2) * (g.r * (1 - h * 0.3));
        bulles[i * 3 + 1] = 1.1 + e * 0.55 + h * 1.6;
        bulles[i * 3 + 2] = Math.sin(g.a + h * 2) * (g.r * (1 - h * 0.3));
      });
      bulGeo.attributes.position.needsUpdate = true;
    }

    /* 3. Décors : ils tombent un à un sur la cire */
    decors.forEach(function (d) {
      var u = d.userData;
      var q = doux(rampe(p, 0.6 + u.i * 0.022, 0.68 + u.i * 0.022));
      d.visible = q > 0.001;
      d.position.set(u.x, 1.12 + (1 - q) * 1.6 + e * 0.15, u.z);
      d.scale.setScalar(Math.max(0.001, u.s * (0.6 + 0.4 * q)));
      d.rotation.y = u.r + (1 - q) * 2.5;
    });

    /* 4. L'étincelle : la flamme s'allume, la pièce s'assombrit */
    var f = doux(rampe(p, 0.8, 0.9));
    var vacille = 1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 23) * 0.02;
    flamme.visible = halo.visible = f > 0.01;
    flamme.material.opacity = f;
    flamme.scale.set(0.17 * f, 0.42 * f * vacille, 1);
    flamme.position.set(0.04 + Math.sin(t * 5) * 0.006, 1.33 + 0.2 * f * vacille, 0);
    halo.material.opacity = f * 0.9;
    halo.scale.set(2.2 * f, 2.2 * f, 1);
    halo.position.set(0.04, 1.5, 0);
    feu.intensity = f * 2.6 * vacille;
    feu.position.set(0, 1.55, 0.2);
    cireMat.emissiveIntensity = 0.03 + f * 0.09 * vacille;
    braise.material.emissiveIntensity = f * 2;
    cle.intensity = mix(1.1, 0.18, f);
    cireMat.color.set(couleur(cireMat.color.getHexString ? '#' + cireMat.color.getHexString() : '#EEDDC4', '#D9B48A', f * 0.6));
    dos.intensity = mix(3, 1.2, f);
    rendu.toneMappingExposure = mix(0.92, 1.15, f);

    /* Fond de la scène */
    var fond = enParfum ? s : CREME;
    var f1 = couleur(couleur(CREME.f1, fond.f1, parfumFort), NUIT.f1, f);
    var f2 = couleur(couleur(CREME.f2, fond.f2, parfumFort), NUIT.f2, f);
    scene3.style.setProperty('--f1', f1);
    scene3.style.setProperty('--f2', f2);
    scene3.classList.toggle('nuit', f > 0.5);

    /* Position et rotation */
    bougie.rotation.y = p * Math.PI * 2 + (calme ? 0.5 : Math.sin(t * 0.4) * 0.08);
    bougie.rotation.x = 0.04;
    bougie.position.x = large ? 1.35 : 0;
    bougie.position.y = large ? -0.15 : 0.55;
    camera.position.z = (large ? 8.4 : 7.2) * mix(1, 0.9, f) + e * (large ? 1 : 1.1);
    camera.position.y = large ? 2.6 : 3.2;
    camera.lookAt(0, large ? 0.75 : 0.2, 0);

    rendu.render(scene, camera);
  }

  var boucle = null;
  function tourne() { image(); boucle = vue && !calme ? requestAnimationFrame(tourne) : null; }

  new IntersectionObserver(function (es) {
    vue = es[0].isIntersecting;
    if (vue && !boucle) tourne();
  }, { rootMargin: '100px 0px' }).observe(section);

  /* Toucher un point = aller au chapitre */
  points.forEach(function (d, k) {
    d.addEventListener('click', function () {
      var course = section.offsetHeight - window.innerHeight;
      var y = section.getBoundingClientRect().top + window.scrollY + course * ((k + 0.5) / N);
      window.scrollTo({ top: y, behavior: calme ? 'auto' : 'smooth' });
    });
  });

  if (calme) { window.addEventListener('scroll', function () { if (!boucle) requestAnimationFrame(image); }, { passive: true }); }
  section.classList.add('pret');
  image();
}
