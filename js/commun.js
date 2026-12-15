// Partagé par les pages refaites : défilement, pied de page, menu, fiches de projet, messages.
gsap.registerPlugin(ScrollTrigger);
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

let lenis = null;
if (!calme) {
  lenis = new Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Chargeur. Première visite : la photo du ciel se prend en pose longue, de 21:40 à 05:12.
// Sur l'accueil, il se referme ensuite dans les lettres de HUGUES en partant du G, et la photo continue autour, sous un voile.
// Visites suivantes : un simple rideau qui se lève. « entree » se résout quand la page apparaît.
const chargeur = $('#chargeur');

// Point le plus « épais » d'une lettre (centre du plus grand cercle qui tient dedans).
function pointDansLettre(lettre, police) {
  const T = 220, N = T * 2, c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.font = `${T}px ${police}`;
  x.fillStyle = '#000';
  x.fillText(lettre, T * .4, T * 1.5);
  const a = x.getImageData(0, 0, N, N).data, d = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) d[i] = a[i * 4 + 3] > 128 ? 1e6 : 0;
  const D = 1.41;
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; d[k] = Math.min(d[k], d[k - 1] + 1, d[k - N] + 1, d[k - N - 1] + D, d[k - N + 1] + D); }
  let mx = 0, px = 0, py = 0;
  for (let j = N - 2; j > 0; j--) for (let i = N - 2; i > 0; i--) { const k = j * N + i; d[k] = Math.min(d[k], d[k + 1] + 1, d[k + N] + 1, d[k + N + 1] + D, d[k + N - 1] + D); if (d[k] > mx) { mx = d[k]; px = i; py = j; } }
  return { x: (px - T * .4) / T, y: (py - T * 1.5) / T, r: mx / T };
}

// Pose longue : la photo d'accueil se prend sous les yeux du visiteur. Les étoiles partent de simples points,
// puis leurs traînées s'allongent. La photo fait 1920 x 1291, le ciel y tourne autour du point (1166, 593).
const PHOTO_L = 1920, PHOTO_H = 1291;
const FS_POSE = `precision highp float;varying vec2 v;uniform sampler2D f,m;uniform vec2 e,d;uniform float a,o,n,k0;
const vec2 T=vec2(1920.,1291.);const vec2 P=vec2(1166.,593.);
vec2 uv(vec2 q){return vec2((q.x-d.x)/d.y,q.y/T.y);}
void main(){vec2 q=(vec2(v.x,1.-v.y)-.5)*e+T*.5;vec2 r=q-P;vec3 b=texture2D(f,uv(q)).rgb,c=b;
for(int i=0;i<30;i++){float t=a*float(i)/29.;vec2 s=P+mat2(cos(t),sin(t),-sin(t),cos(t))*r,w=uv(s);
float z=max(step(.4,texture2D(m,s/T).r),max(step(w.x,0.),step(1.,w.x)));c=min(c,mix(texture2D(f,w).rgb,vec3(1.),z));}
float z=texture2D(m,q/T).r;
gl_FragColor=vec4(mix(max(min(c,1.)-k0,0.)*n,b*o,smoothstep(.25,.75,z)),1.);}`;

// Chaque point garde la lumière la plus faible trouvée le long de son arc : une traînée redevient une étoile.
// Renvoie null si la carte graphique ne suit pas : la photo s'affiche alors telle quelle.
function poseWebGL(img, masque, L, H) {
  const c = document.createElement('canvas'), q = Math.min(1, 1700 / L);
  c.width = Math.round(L * q); c.height = Math.round(H * q);
  const G = c.getContext('webgl', { preserveDrawingBuffer: true });
  if (!G) return null;
  try {
    const p = G.createProgram();
    [[G.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'], [G.FRAGMENT_SHADER, FS_POSE]].forEach(([type, src]) => { const s = G.createShader(type); G.shaderSource(s, src); G.compileShader(s); G.attachShader(p, s); });
    G.linkProgram(p);
    if (!G.getProgramParameter(p, G.LINK_STATUS)) return null;
    G.useProgram(p);
    G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW);
    const l = G.getAttribLocation(p, 'a'); G.enableVertexAttribArray(l); G.vertexAttribPointer(l, 2, G.FLOAT, false, 0, 0);
    [img, masque].forEach((im, i) => {
      G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, G.createTexture());
      G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, im);
      [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, G.LINEAR]].forEach(([k, v]) => G.texParameteri(G.TEXTURE_2D, k, v));
    });
    const u = {}; ['f', 'm', 'e', 'd', 'a', 'o', 'n', 'k0'].forEach(n => { u[n] = G.getUniformLocation(p, n); });
    G.uniform1i(u.f, 0); G.uniform1i(u.m, 1); G.uniform2f(u.d, (PHOTO_L - img.naturalWidth) / 2, img.naturalWidth);
    return {
      canevas: c,
      // Appareil lent : on calcule moins de points, l'image est un peu plus douce mais reste fluide.
      alleger() { c.width = Math.round(c.width * .6); c.height = Math.round(c.height * .6); },
      dessiner(ech, pose, t) {
        G.viewport(0, 0, c.width, c.height);
        G.uniform2f(u.e, L / ech, H / ech); G.uniform1f(u.a, .17 * (1 - pose)); G.uniform1f(u.o, Math.pow(pose, 1.6));
        G.uniform1f(u.n, (3.4 - 2.4 * Math.pow(pose, .6)) * Math.min(1, t / .35)); G.uniform1f(u.k0, .2 * Math.pow(1 - pose, 1.5));
        G.drawArrays(G.TRIANGLES, 0, 3);
      },
      liberer() { const e = G.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); },
    };
  } catch (e) { return null; }
}

// Dessine l'instant t (en secondes) de la pose longue sur le canevas du chargeur.
function poseLongue(cv, img, masque) {
  const x = cv.getContext('2d'), k = Math.min(devicePixelRatio || 1, 2), L = cv.width = Math.round(cv.clientWidth * k), H = cv.height = Math.round(cv.clientHeight * k);
  const gl = poseWebGL(img, masque, L, H), hero = $('.intro-photo');
  const borne = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const expo = gsap.parseEase('expo.inOut'), cubique = gsap.parseEase('power2.inOut');
  // Place finale de la photo : celle de l'accueil, agrandie de 20 %.
  const r = hero ? hero.getBoundingClientRect() : { left: 0, top: 0, width: L / k, height: H / k };
  const cx = (r.left + r.width / 2) * k, cy = (r.top + r.height / 2) * k;
  const couvre = hero ? Math.max(hero.offsetWidth / PHOTO_L, hero.offsetHeight / PHOTO_H) * k : Math.max(L / PHOTO_L, H / PHOTO_H);
  const avecPhoto = (ech, voile) => {
    x.drawImage(img, cx - img.naturalWidth / 2 * ech, cy - PHOTO_H / 2 * ech, img.naturalWidth * ech, PHOTO_H * ech);
    if (voile > 0) { x.fillStyle = `rgba(5,10,28,${voile})`; x.fillRect(0, 0, L, H); }
  };
  let mot = null;
  return {
    liberer() { if (gl) gl.liberer(); },
    alleger() { if (gl) gl.alleger(); },
    // m : { fs, lettres: [{ c, x, y }], ax, ay, r } en pixels CSS (y = ligne de base).
    masquer(m) {
      const f = m.fs * k, K = 3; x.font = `${f}px Anton`;
      const mes = x.measureText('HUGUES'), A = mes.fontBoundingBoxAscent, ls = m.lettres.map(l => ({ c: l.c, x: l.x * k, y: l.y * k }));
      const bx = ls[0].x - f * .1, by = ls[0].y - A, bw = ls[ls.length - 1].x + f * .8 - bx, bh = A + mes.fontBoundingBoxDescent;
      // Le navigateur refuse le texte géant : on agrandit une image des lettres dessinée une fois.
      const im = document.createElement('canvas'); im.width = Math.ceil(bw * K); im.height = Math.ceil(bh * K);
      const c = im.getContext('2d'); c.scale(K, K); c.translate(-bx, -by); c.font = x.font; ls.forEach(l => c.fillText(l.c, l.x, l.y));
      const ax = m.ax * k, ay = m.ay * k;
      mot = { f, ls, im, bx, by, bw, bh, ax, ay, sMax: Math.max(Math.hypot(ax, ay), Math.hypot(L - ax, ay), Math.hypot(ax, H - ay), Math.hypot(L - ax, H - ay)) / (m.r * k) * 1.15 };
    },
    image(t) {
      const u = borne(t, .1, 2.6), pose = u * u * (3 - 2 * u), ech = couvre * (1 + .2 * cubique(borne(t, 0, 3)));
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      if (gl && pose < 1) {
        gl.dessiner(ech, pose, t);
        x.drawImage(gl.canevas, cx - L / 2, cy - H / 2, L, H);
      } else avecPhoto(ech, gl ? 0 : .85 * (1 - pose));
      const z = borne(t, 2.5, 3.9);
      if (mot && z > 0) {
        const s = 1 + (mot.sMax - 1) * (1 - expo(z)), o = borne(z, .86, 1);
        x.save(); x.globalCompositeOperation = 'destination-in';
        x.translate(mot.ax, mot.ay); x.scale(s, s); x.translate(-mot.ax, -mot.ay);
        x.drawImage(mot.im, mot.bx, mot.by, mot.bw, mot.bh); x.restore();
        if (o > 0) { x.globalAlpha = o; x.font = `${mot.f}px Anton`; x.strokeStyle = '#fff'; x.lineWidth = 1.6 * k; mot.ls.forEach(l => x.strokeText(l.c, l.x, l.y)); x.globalAlpha = 1; }
      }
      return pose;
    },
  };
}

const entree = new Promise(fin => {
  if (!chargeur || calme) { if (chargeur) chargeur.style.display = 'none'; fin(); return; }
  const racine = document.documentElement, premiere = racine.classList.contains('premiere');
  const delai = ms => new Promise(r => setTimeout(r, ms));
  const lever = () => {
    gsap.to(chargeur, { yPercent: -100, duration: premiere ? .9 : .6, ease: 'power4.inOut', onComplete: () => { chargeur.style.visibility = 'hidden'; racine.classList.remove('premiere', 'ferme'); if (lenis) lenis.start(); } });
    setTimeout(fin, premiere ? 380 : 220);
  };
  if (lenis) lenis.stop();
  const heros = $('.intro-photo');
  if (!premiere) { Promise.race([Promise.all([document.fonts.ready, heros ? heros.decode().catch(() => {}) : null]), delai(900)]).then(lever); return; }

  // L'animation a besoin de la photo et du contour des antennes. Hors de l'accueil, la photo est chargée exprès.
  const image = src => { const i = new Image(); i.src = src; return i; };
  const photo = heros || image('../assets/web/hero-etoiles' + (matchMedia('(max-width: 899px) and (orientation: portrait)').matches ? '-mini' : '') + '.webp');
  const masque = image('../assets/web/masque-antennes.png');
  const n = $('#ch-n'), b = $('#ch-b');
  let fini = false, pose = null, boucle = 0;
  // Le chargeur redevient un simple rideau pour les pages suivantes.
  const ranger = () => {
    if (pose) pose.liberer();
    chargeur.style.visibility = 'hidden';
    chargeur.style.background = '';
    gsap.set(chargeur, { opacity: 1 });
    racine.classList.remove('premiere');
    if (lenis) lenis.start();
  };
  // Un clic, une touche ou un défilement suffit pour passer l'animation.
  const gestes = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  const clore = () => { fini = true; cancelAnimationFrame(boucle); gestes.forEach(g => removeEventListener(g, passer)); removeEventListener('resize', tourner); racine.classList.remove('ferme'); };
  const passer = () => {
    if (fini) return;
    clore();
    gsap.to(chargeur, { opacity: 0, duration: .35, ease: 'power2.out', onComplete: ranger });
    fin();
  };
  // Fenêtre redimensionnée ou téléphone tourné : les lettres ont changé de place.
  const largeur = innerWidth, tourner = () => { if (innerWidth !== largeur) passer(); };
  const aide = document.createElement('span');
  aide.className = 'ch-passer';
  aide.textContent = matchMedia('(hover:hover)').matches ? 'Cliquez pour passer' : 'Touchez pour passer';
  chargeur.appendChild(aide);
  gestes.forEach(g => addEventListener(g, passer, { passive: true }));
  addEventListener('resize', tourner);

  const tout = Promise.all([document.fonts.load('100px Anton').then(() => document.fonts.ready), photo.decode(), masque.decode()]).then(() => true, () => false);
  Promise.race([tout, delai(4000).then(() => false)]).then(async ok => {
    if (fini) return;
    // Connexion trop lente : on n'attend pas plus, le rideau se lève.
    if (!ok) { clore(); lever(); return; }
    // Sur l'accueil, la page fournit la place exacte des lettres de HUGUES.
    const mot = typeof window.motAccueil === 'function' ? await Promise.resolve(window.voilePret).then(() => window.motAccueil()).catch(() => null) : null;
    if (fini) return;
    pose = poseLongue($('#ch-ciel'), photo, masque);
    if (mot) { pose.masquer(mot); window.huguesForme = true; racine.classList.add('ferme'); }
    let debut = 0, avant = 0, images = 0, lent = 0, sombre = false, entre = false;
    const pas = h => {
      if (fini) return;
      if (!debut) debut = h;
      const t = (h - debut) / 1000, p = pose.image(t);
      // Les premières images servent à mesurer la vitesse de l'appareil.
      if (avant && ++images <= 14) { if (images > 4 && h - avant > 34) lent++; if (images === 14 && lent >= 6) pose.alleger(); }
      avant = h;
      const min = Math.round(1300 + 452 * p) % 1440; // de 21:40 à 05:12
      n.textContent = String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
      b.style.transform = `scaleX(${p})`;
      if (t > 2.5 && !sombre) { sombre = true; gsap.to(['.ch-haut', '.ch-compte', '.ch-barre', '.ch-passer'], { opacity: 0, duration: .3 }); if (mot) chargeur.style.background = 'transparent'; }
      if (!mot && t > 2.85) { clore(); lever(); pose.liberer(); return; }
      if (t > 3.7 && !entre) { entre = true; fin(); }
      if (t > 3.95) { clore(); gsap.to('#ch-ciel', { opacity: 0, duration: .4, ease: 'none', onComplete: ranger }); return; }
      boucle = requestAnimationFrame(pas);
    };
    boucle = requestAnimationFrame(pas);
  });
});

// Le rideau redescend avant de changer de page (liens internes uniquement).
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || !chargeur || calme || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target && a.target !== '_self') return;
  if (a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname)) return;
  if (u.pathname === location.pathname && u.search === location.search) return;
  e.preventDefault();
  chargeur.style.visibility = 'visible';
  gsap.fromTo(chargeur, { yPercent: 100 }, { yPercent: 0, duration: .5, ease: 'power3.in', onComplete: () => { location.href = u.href; } });
});
// Retour arrière depuis le cache du navigateur : la page doit réapparaître sans rideau.
addEventListener('pageshow', e => { if (e.persisted && chargeur) { gsap.set(chargeur, { yPercent: -100 }); chargeur.style.visibility = 'hidden'; if (lenis) lenis.start(); } });


// Pied de page commun, toujours en français sur ces pages.
fetch('footer.html').then(r => r.text()).then(h => { $('#pied').innerHTML = h; ScrollTrigger.refresh(); }).catch(() => {});

// Menu mobile.
const menu = $('#menu'), bMenu = $('#ouvreMenu');
function basculeMenu(ouvert) {
  menu.classList.toggle('ouvert', ouvert);
  bMenu.setAttribute('aria-expanded', ouvert);
  bMenu.textContent = ouvert ? 'Fermer' : 'Menu';
  if (lenis) ouvert ? lenis.stop() : lenis.start();
  // Le contenu caché derrière le menu n'est plus atteignable.
  ['main', '#pied', '.credit'].forEach(s => { const e = $(s); if (e) e.inert = ouvert; });
}
matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches && menu.classList.contains('ouvert')) basculeMenu(false); });
bMenu.addEventListener('click', () => basculeMenu(!menu.classList.contains('ouvert')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => basculeMenu(false)));

// Le titre de page monte lettre par lettre à l'arrivée.
function leverTitre(sel) {
  const t = $(sel);
  t.setAttribute('aria-label', t.textContent);
  // L'espace devient insécable : sinon il disparaît entre deux lettres animées (« MON CV »).
  t.innerHTML = [...t.textContent].map(l => `<span aria-hidden="true">${l === ' ' ? '&nbsp;' : l}</span>`).join('');
  if (!calme) {
    gsap.set(sel + ' span', { yPercent: 105 });
    entree.then(() => gsap.to(sel + ' span', { yPercent: 0, duration: .95, stagger: .05, ease: 'power4.out' }));
  }
}

// Message lu par les lecteurs d'écran, sans rien afficher.
const vocal = document.createElement('p');
vocal.className = 'sr';
vocal.setAttribute('role', 'status');
document.body.appendChild(vocal);
function direSeulement(t) { vocal.textContent = ''; setTimeout(() => { vocal.textContent = t; }, 60); }

// Message discret à l'écran.
const toast = $('#toast');
function annonce(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(annonce.t); annonce.t = setTimeout(() => toast.classList.remove('on'), 2400); }

// Fiches : le texte vient des fiches de projets.html, pour n'en garder qu'une seule version.
let source = null;
function chargerFiches() {
  if (document.querySelector('.popup')) return Promise.resolve(document);
  if (!source) source = fetch('projets.html').then(r => r.text()).then(h => new DOMParser().parseFromString(h, 'text/html'));
  return source;
}
function remplirFiche(doc, cle, repli) {
  const c = $('#f-c'), racine = doc && doc.getElementById(cle + 'Popup');
  c.innerHTML = '';
  const titre = document.createElement('h2');
  titre.id = 'f-t';
  titre.textContent = racine ? racine.querySelector('.popup-header h2').textContent : repli;
  c.appendChild(titre);
  if (!racine) {
    const p = document.createElement('p');
    p.innerHTML = 'Le détail ne peut pas être affiché ici. <a href="projets.html">Voir la page Projets</a>';
    c.appendChild(p);
    return;
  }
  const g = document.createElement('div'), d = document.createElement('div');
  const h3 = t => { const e = document.createElement('h3'); e.textContent = t; return e; };
  g.appendChild(h3('Objectifs atteints'));
  const ul = document.createElement('ul');
  racine.querySelectorAll('.popup-list li').forEach(li => { const e = document.createElement('li'); e.textContent = li.textContent; ul.appendChild(e); });
  g.appendChild(ul);
  g.appendChild(h3('Compétences utilisées'));
  const tags = document.createElement('div');
  tags.className = 'etiquettes';
  racine.querySelectorAll('.modal-tag').forEach(t => { const e = document.createElement('span'); e.textContent = t.textContent; tags.appendChild(e); });
  g.appendChild(tags);
  const desc = document.createElement('p');
  desc.innerHTML = racine.querySelector('.popup-description').innerHTML;
  d.appendChild(desc);
  const r = racine.querySelector('.popup-reflection');
  if (r) { const e = document.createElement('p'); e.className = 'reflexion'; e.innerHTML = r.innerHTML; d.appendChild(e); }
  const liens = [...racine.querySelectorAll('.popup-document a')].filter(a => a.getAttribute('href') !== '#');
  if (liens.length) {
    d.appendChild(h3('Documents'));
    const box = document.createElement('div');
    box.className = 'docs';
    liens.forEach(a => { const e = document.createElement('a'); e.href = a.href; e.target = '_blank'; e.rel = 'noopener'; e.textContent = a.textContent.trim(); box.appendChild(e); });
    d.appendChild(box);
  }
  c.append(g, d);
}

// La photo cliquée grandit jusqu'au plein écran, puis se referme à sa place.
const fe = $('#feuille'), clore = $('#clore');
let origine = null, ficheOuverte = false;
const plein = 'inset(0px 0px 0px 0px)';
const coupe = r => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
function bloquer(oui) {
  if (lenis) oui ? lenis.stop() : lenis.start();
  if (!matchMedia('(hover:hover)').matches) document.documentElement.style.overflow = oui ? 'hidden' : '';
}
// Fenêtre plein écran : le reste de la page est mis hors d'atteinte (clavier, lecteur d'écran).
function isoler(fenetre, oui) {
  [...document.body.children].forEach(e => { if (e !== fenetre && e.id !== 'toast' && e.tagName !== 'SCRIPT') e.inert = oui; });
}
// Les touches de défilement agissent sur la fenêtre, même quand le focus est sur son bouton Fermer.
function defilerAuClavier(fenetre, bouton) {
  fenetre.tabIndex = -1;
  bouton.addEventListener('keydown', e => {
    const h = fenetre.clientHeight * .85, pas = { ArrowDown: 60, ArrowUp: -60, PageDown: h, PageUp: -h, Home: -1e6, End: 1e6 }[e.key];
    if (pas) { e.preventDefault(); fenetre.scrollBy({ top: pas, behavior: calme ? 'auto' : 'smooth' }); }
  });
}
fe.prepend(clore);
defilerAuClavier(fe, clore);
// Sur la page Projets, l'adresse suit la fiche ouverte ; ailleurs elle ne change pas.
const surProjets = /projets\.html$/.test(location.pathname);
const adresseFiche = cle => surProjets ? '?open=' + cle : location.href;
let parLien = false, retourDemande = false;

// mode : 'lien' (adresse ?open=) ou 'avance' (bouton Suivant du navigateur) n'ajoutent pas d'étape à l'historique.
async function ouvrirFiche(b, mode) {
  if (ficheOuverte) return;
  ficheOuverte = true;
  parLien = mode === 'lien';
  if (parLien) history.replaceState({ fiche: b.dataset.p }, '');
  else if (mode !== 'avance') history.pushState({ fiche: b.dataset.p }, '', adresseFiche(b.dataset.p));
  const photo = b.classList.contains('photo') ? b : b.closest('article').querySelector('.photo');
  // Au retour, le focus va sur « Voir le détail » : la photo n'est pas un arrêt du clavier.
  origine = { photo, bouton: photo.tabIndex < 0 ? b.closest('article').querySelector('.detail') : b };
  let doc = null;
  try { doc = await chargerFiches(); } catch (e) { doc = null; }
  if (!ficheOuverte) return;
  remplirFiche(doc, b.dataset.p, photo.getAttribute('aria-label').replace('Voir le détail : ', ''));
  const img = $('#f-i'), petite = photo.querySelector('img');
  // La miniature déjà chargée sert de fond en attendant la grande photo.
  img.style.background = `url("${petite.currentSrc || petite.src}") center / cover`;
  img.src = b.dataset.img;
  img.alt = petite.alt;
  fe.scrollTop = 0;
  bloquer(true);
  clore.style.display = 'block';
  gsap.killTweensOf(fe);
  gsap.set(fe, { visibility: 'visible' });
  if (calme) { gsap.set(fe, { clipPath: plein }); }
  else {
    gsap.fromTo(fe, { clipPath: coupe(photo.getBoundingClientRect()) }, { clipPath: plein, duration: .75, ease: 'expo.inOut' });
    gsap.fromTo('#f-c > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, delay: .5, duration: .5, ease: 'power3.out' });
    gsap.fromTo(clore, { opacity: 0 }, { opacity: 1, delay: .5, duration: .3 });
  }
  fe.focus({ preventScroll: true });
  isoler(fe, true);
}
function refermerFiche() {
  if (!ficheOuverte) return;
  ficheOuverte = false;
  retourDemande = false;
  clore.style.display = 'none';
  const fin = () => { if (ficheOuverte) return; gsap.set(fe, { visibility: 'hidden' }); isoler(fe, false); bloquer(false); origine.bouton.focus({ preventScroll: true }); };
  if (calme) return fin();
  gsap.to(fe, { clipPath: coupe(origine.photo.getBoundingClientRect()), duration: .6, ease: 'expo.inOut', onComplete: fin });
}
// Fermer et Échap reviennent d'une étape ; pour une fiche ouverte par un lien, on nettoie seulement l'adresse.
function fermerFiche() {
  if (!ficheOuverte || retourDemande) return;
  if (parLien || !history.state || !history.state.fiche) { history.replaceState(null, '', location.pathname); refermerFiche(); }
  else { retourDemande = true; history.back(); }
}
addEventListener('popstate', e => {
  const cle = e.state && e.state.fiche;
  if (!cle) refermerFiche();
  else if (!ficheOuverte) { const b = $(`.photo[data-p="${cle}"]`); if (b) ouvrirFiche(b, 'avance'); }
});
$$('.ouvre').forEach(b => b.addEventListener('click', () => ouvrirFiche(b)));
clore.addEventListener('click', fermerFiche);
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (ficheOuverte) fermerFiche();
  else if (menu.classList.contains('ouvert')) { basculeMenu(false); bMenu.focus(); }
});
const prechargement = () => chargerFiches().catch(() => {});
'requestIdleCallback' in window ? requestIdleCallback(prechargement) : setTimeout(prechargement, 1200);
