// Page CV (version française) : entrée animée et agrandissement de l'aperçu en plein écran.
leverTitre('#t-page');
if (!calme) entree.then(() => {
  gsap.from('.feuille-cv', { y: 70, rotation: -2.5, opacity: 0, duration: 1.1, delay: .25, ease: 'power3.out', clearProps: 'transform,opacity' });
  // Les deux boutons entrent ensemble : animés un par un, leur effet de survol les faisait se chevaucher.
  gsap.from('.cote', { y: 26, opacity: 0, duration: .7, delay: .45, ease: 'power3.out', clearProps: 'transform,opacity' });
});

// L'aperçu grandit jusqu'au plein écran, comme les photos de projets, puis se referme à sa place.
const apercu = $('#apercu'), vis = $('#visionneuse'), fermerCv = $('#fermerCv');
let cvOuvert = false, cvRetour = false;
vis.prepend(fermerCv);
defilerAuClavier(vis, fermerCv);
function ouvrirCv(avance) {
  if (cvOuvert) return;
  cvOuvert = true;
  if (avance !== true) history.pushState({ cv: true }, '');
  vis.scrollTo(0, 0);
  bloquer(true);
  fermerCv.style.display = 'block';
  gsap.killTweensOf(vis);
  gsap.set(vis, { visibility: 'visible' });
  if (calme) gsap.set(vis, { clipPath: plein });
  else gsap.fromTo(vis, { clipPath: coupe(apercu.getBoundingClientRect()) }, { clipPath: plein, duration: .7, ease: 'expo.inOut' });
  vis.focus({ preventScroll: true });
  isoler(vis, true);
  if (innerWidth < 900) annonce('Faites glisser pour lire');
}
function cacherCv() {
  if (!cvOuvert) return;
  cvOuvert = cvRetour = false;
  fermerCv.style.display = 'none';
  const fin = () => { if (cvOuvert) return; gsap.set(vis, { visibility: 'hidden' }); isoler(vis, false); bloquer(false); apercu.focus({ preventScroll: true }); };
  if (calme) return fin();
  gsap.to(vis, { clipPath: coupe(apercu.getBoundingClientRect()), duration: .55, ease: 'expo.inOut', onComplete: fin });
}
// Le bouton Retour referme aussi l'aperçu, sans quitter la page.
function refermerCv() { if (cvOuvert && !cvRetour) { cvRetour = true; history.back(); } }
addEventListener('popstate', e => { if (e.state && e.state.cv) ouvrirCv(true); else cacherCv(); });
apercu.addEventListener('click', () => ouvrirCv());
fermerCv.addEventListener('click', refermerCv);
addEventListener('keydown', e => { if (e.key === 'Escape') refermerCv(); });
if (history.state && history.state.cv) history.replaceState(null, '');
