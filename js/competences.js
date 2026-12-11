// Page Compétences (version française) : moteur de compétences.
// Le recruteur choisit un besoin ou des compétences ; les tâches qui les ont mises en œuvre s'affichent,
// quel que soit le projet. La sélection est gardée dans l'adresse (?c=...), pour la partager ou la mettre dans un QR code.
leverTitre('#t-page');

const COMP = {
  'Systèmes et parc': { linux: 'Linux / Debian', admin: 'Administration système', ad: 'Active Directory', docker: 'Conteneurs Docker', parc: 'Gestion de parc et mobiles' },
  'Réseaux et télécoms': { lan: 'Réseaux et équipements', cablage: 'Câblage et terrain', transmission: 'Fibre et transmission', toip: 'Téléphonie IP', sdr: 'Radio logicielle (SDR)' },
  'Sécurité': { supervision: 'Supervision et journaux', detection: "Détection d'intrusions", audit: 'Audit et conformité', durcissement: 'Durcissement', chiffrement: 'Chiffrement', acces: 'Gestion des accès', continuite: 'Sauvegarde et continuité', risques: 'Analyse de risques et sensibilisation' },
  'Développement': { web: 'Web (HTML, CSS, JS)', node: 'Node.js et temps réel', sql: 'Bases de données SQL', php: 'PHP', python: 'Python', matlab: 'MATLAB et signal' },
  'Savoir-être': { support: 'Support utilisateurs', doc: 'Documentation technique', autonomie: 'Autonomie et résolution de problèmes', equipe: 'Travail en équipe' },
};
const NOM = Object.assign({}, ...Object.values(COMP));
const BESOINS = [
  { t: 'Maintenir et faire évoluer un SI', c: ['admin', 'linux', 'ad', 'docker', 'parc', 'lan', 'supervision', 'support'] },
  { t: 'Sécuriser et superviser', c: ['supervision', 'detection', 'audit', 'durcissement', 'chiffrement', 'acces', 'continuite', 'risques'] },
  { t: 'Réseaux et télécommunications', c: ['lan', 'cablage', 'transmission', 'toip', 'sdr'] },
  { t: 'Développer des outils', c: ['web', 'node', 'sql', 'php', 'python'] },
];
const STAGE = 'Stage · service informatique d’une collectivité territoriale';
const T = [
  // Stage de BUT2
  { pro: 1, ctx: STAGE, t: 'Déployer un MDM (Ivanti) pour gérer à distance les smartphones Android des agents', r: 'Appareils enrôlés, applications métier déployées, politiques de sécurité appliquées, effacement à distance en cas de perte.', c: ['parc', 'admin', 'acces', 'autonomie'] },
  { pro: 1, ctx: STAGE, t: 'Contourner un antivirus incompatible avec le déploiement silencieux', r: 'Installation manuelle de l’antivirus sur chaque appareil, et configuration de la messagerie avec l’administrateur réseau.', c: ['parc', 'support', 'autonomie', 'equipe'] },
  { pro: 1, ctx: STAGE, t: 'Mettre en place la supervision de sécurité avec le SIEM Wazuh', r: 'Collecte et analyse en temps réel des événements ; les alertes des postes de travail remontent en direct.', c: ['supervision', 'detection', 'linux', 'admin'] },
  { pro: 1, ctx: STAGE, t: 'Écrire des règles de détection : brute force SSH, scans Nmap et Nikto', r: 'Règles personnalisées dans Wazuh, là où aucune détection native n’existait.', c: ['detection', 'supervision', 'autonomie'] },
  { pro: 1, ctx: STAGE, t: 'Centraliser les journaux des switches Cisco et des bornes Wi-Fi Ubiquiti dans Graylog', r: 'Entrée Syslog UDP 514 et réglage de chaque équipement : traçabilité complète de l’activité réseau.', c: ['supervision', 'lan', 'admin'] },
  { pro: 1, ctx: STAGE, t: 'Identifier un câble parmi 12 non repérés et raccorder une badgeuse réseau', r: 'Recherche au testeur Fluke Networks, puis raccordement.', c: ['cablage', 'lan', 'support'] },
  { pro: 1, ctx: STAGE, t: 'Rétablir l’accès lors d’une panne fibre avec un FortiExtender 4G', r: 'Solution de secours déployée sur site pour maintenir le service.', c: ['lan', 'continuite', 'support', 'transmission'] },
  { pro: 1, ctx: STAGE, t: 'Remplacer un téléphone analogique par un poste IP Mitel', r: 'Rétablissement du réseau et mise en service de la téléphonie IP.', c: ['toip', 'lan', 'support'] },
  { pro: 1, ctx: STAGE, t: 'Traiter les demandes du support : ticket, diagnostic à distance, déplacement si nécessaire', r: 'Interventions sur le réseau multi-sites de la collectivité (bâtiments administratifs et écoles).', c: ['support', 'autonomie', 'lan', 'equipe'] },
  // Projets
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Déployer l\'infrastructure de supervision d\'une base sur plusieurs VM Linux', r: 'Tableaux de bord Grafana construits sur les données métier, journaux centralisés dans Loki.', c: ['supervision', 'linux', 'docker', 'admin'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Mettre en place une authentification unique (SSO) en LDAPS sur l\'Active Directory', r: 'Connexion des outils du SOC avec les comptes du domaine, sur un canal chiffré.', c: ['ad', 'acces', 'chiffrement'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Écrire des règles de détection Sigma et envoyer les alertes sur Discord', r: 'Alertes en temps réel ; le webhook reste hors du dépôt de code.', c: ['detection', 'supervision'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Cartographier la couverture de détection sur MITRE ATT&CK et corréler les alertes selon la Kill Chain', r: 'ATT&CK Navigator conteneurisé, relais Vector qui renvoie les détections vers Loki.', c: ['detection', 'risques', 'docker'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Auditer la conformité des serveurs Ubuntu avec OpenSCAP, puis les durcir', r: 'SSH restreint, déconnexion automatique, fail2ban, contrôle d’intégrité AIDE, réglages du noyau.', c: ['audit', 'durcissement', 'linux'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Lancer des scans de vulnérabilités et vérifier ce que le SOC en détecte', r: 'Constats documentés : un seul scanner repéré, un relais de journaux sans authentification exposé à l’injection.', c: ['audit', 'detection', 'autonomie'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Auditer l\'Active Directory avec PingCastle et corriger les points critiques', r: 'Score de risque ramené de 55 à 20/100, compte d’administration dédié et protégé.', c: ['ad', 'audit', 'acces', 'durcissement'] },
  { ctx: 'Projet · SOC et audit de sécurité (fil rouge TAAF)', t: 'Rédiger un rapport d\'audit assisté par une IA locale (Ollama)', r: 'Modèle exécuté dans une VM du lab : aucune donnée envoyée à l’extérieur.', c: ['audit', 'doc', 'linux'] },
  { p: 'chat', ctx: 'Projet · Chat d’entreprise souverain', t: 'Concevoir un accès protégé en profondeur : mot de passe fort, A2F, biométrie, clé physique', r: 'Révocation immédiate des accès, journal d’audit et droits par rôle.', c: ['acces', 'risques'] },
  { p: 'chat', ctx: 'Projet · Chat d’entreprise souverain', t: 'Protéger messages et fichiers par chiffrement, avec un « mode confidentiel »', r: 'Messagerie hébergée localement, sous le contrôle de l’entreprise, accessible par VPN.', c: ['chiffrement', 'acces'] },
  { p: 'chat', ctx: 'Projet · Chat d’entreprise souverain', t: 'Prévoir des sauvegardes multi-couches et des plans PRA / PCA', r: 'Continuité du service en cas d’incident.', c: ['continuite', 'risques'] },
  { p: 'cybersecurity', ctx: 'Projet · Hygiène informatique', t: 'Analyser les vulnérabilités humaines, matérielles et réseau', r: 'Étude du phishing, des malwares et des ransomwares, et de leurs conséquences.', c: ['risques'] },
  { p: 'cybersecurity', ctx: 'Projet · Hygiène informatique', t: 'Proposer des contre-mesures et des bonnes pratiques', r: 'Sensibilisation des utilisateurs aux menaces courantes.', c: ['risques', 'support'] },
  { p: 'linux', ctx: 'Projet · Sécurisation de données', t: 'Gérer les comptes utilisateurs et imposer des mots de passe robustes sous Debian', r: 'Administration des droits sur un système Debian.', c: ['linux', 'admin', 'acces'] },
  { p: 'linux', ctx: 'Projet · Sécurisation de données', t: 'Chiffrer des données avec LUKS', r: 'Données protégées même en cas d’accès physique à la machine.', c: ['chiffrement', 'linux'] },
  { p: 'raspberrypi', ctx: 'Projet · Initiation aux réseaux', t: 'Administrer un Raspberry Pi à distance via SSH', r: 'Ouverture et gestion des ports, utilisation avancée du terminal Linux.', c: ['linux', 'lan', 'admin'] },
  { p: 'raspberrypi', ctx: 'Projet · Initiation aux réseaux', t: 'Collecter et transmettre les données de capteurs en Python', r: 'Contrôle d’une LED et envoi des mesures sur le réseau.', c: ['python', 'lan'] },
  { p: 'fibreoptique', ctx: 'Projet · Transmission de données', t: 'Analyser des documents techniques sur les câbles et fibres optiques', r: 'Interprétation de mesures et de schémas de transmission.', c: ['transmission', 'doc'] },
  { p: 'sdr', ctx: 'Projet · Transmission SDR', t: 'Concevoir un émetteur DQPSK avec trame structurée et filtrage RRC', r: 'Message textuel émis en radio entre deux modules ADALM-PLUTO.', c: ['sdr', 'matlab', 'transmission'] },
  { p: 'sdr', ctx: 'Projet · Transmission SDR', t: 'Réaliser la chaîne de réception : AGC, correction de fréquence, synchronisation', r: 'Validation : constellation nette, aucune erreur binaire, CRC valide.', c: ['sdr', 'matlab', 'autonomie'] },
  { p: 'chess', ctx: 'Projet · Échecs multijoueur', t: 'Synchroniser des parties en temps réel entre joueurs avec Socket.IO', r: 'Coups validés côté serveur, chronomètres, reconnexion à une partie en cours.', c: ['node', 'web'] },
  { p: 'chess', ctx: 'Projet · Échecs multijoueur', t: 'Construire une API REST et un proxy qui garde la clé API côté serveur', r: 'Chat avec GIFs sans exposer la clé, export des parties en PGN.', c: ['node', 'web', 'acces'] },
  { p: 'csgd', ctx: 'Projet · Gestion administrative SI', t: 'Importer employés et matériel depuis des CSV vers une base MySQL', r: 'Tableaux filtrables par période, export CSV.', c: ['sql', 'php', 'parc'] },
  { p: 'csgd', ctx: 'Projet · Gestion administrative SI', t: 'Sécuriser la connexion par session PHP et mots de passe hachés', r: 'Accès réservé aux comptes autorisés.', c: ['php', 'acces', 'web'] },
  { p: 'csgd', ctx: 'Projet · Gestion administrative SI', t: 'Générer les fiches PDF de bienvenue et de remise de matériel', r: 'Documents prêts à signer pour le suivi du parc.', c: ['php', 'parc', 'doc'] },
];

const choisies = new Set();
$('#besoins').innerHTML = BESOINS.map((b, i) => `<button class="besoin" data-b="${i}" aria-pressed="false"><span>${b.t}</span><i aria-hidden="true">→</i></button>`).join('');
$('#groupes').innerHTML = Object.entries(COMP).map(([g, l]) => `<h3>${g}</h3><div class="pastilles">${Object.entries(l).map(([k, v]) => `<button class="pastille" data-c="${k}" aria-pressed="false">${v}</button>`).join('')}</div>`).join('');

function lireAdresse() { (new URLSearchParams(location.search).get('c') || '').split(',').filter(k => NOM[k]).forEach(k => choisies.add(k)); }
function ecrireAdresse() {
  const u = new URL(location.href);
  u.search = choisies.size ? '?c=' + [...choisies].join(',') : '';
  history.replaceState(null, '', u);
}

function etatBoutons() {
  $$('.pastille').forEach(b => b.setAttribute('aria-pressed', choisies.has(b.dataset.c)));
  $$('.besoin').forEach(b => { const c = BESOINS[b.dataset.b].c; b.setAttribute('aria-pressed', c.every(k => choisies.has(k)) && choisies.size === c.length); });
  $('#effacer').hidden = !choisies.size;
}

// Vignette de chaque tâche : la photo du projet, ou une icône pour le stage et le fil rouge TAAF.
const PHOTO = { chat: 'projet-chat.jpg', cybersecurity: 'projet-cybersecurite.jpg', linux: 'projet-linux.jpg', raspberrypi: 'projet-raspberry.jpg', fibreoptique: 'projet-fibre.jpg', sdr: 'sdr-cover.jpg', chess: 'projet-chess.jpg', csgd: 'projet-csgd.jpg' };
function vignette(x) {
  // Photos d'illustration en attendant de vraies captures : baie de brassage pour le stage, centre de supervision pour TAAF.
  if (x.pro) return `<span class="vignette"><img src="../assets/stage-brassage.jpg" alt="" loading="lazy"></span>`;
  if (/TAAF/.test(x.ctx)) return `<span class="vignette"><img src="../assets/projet-taaf.jpg" alt="" loading="lazy"></span>`;
  if (x.p && PHOTO[x.p]) return `<span class="vignette"><img src="../assets/${PHOTO[x.p]}" alt="" loading="lazy"></span>`;
  const ic = x.pro ? 'fa-briefcase' : 'fa-shield-halved';
  return `<span class="vignette icone"><i class="fas ${ic}" aria-hidden="true"></i></span>`;
}

function carte(x) {
  const mots = [...x.c].sort((a, b) => choisies.has(b) - choisies.has(a)).map(k => `<span class="${choisies.has(k) ? 'vu' : ''}">${NOM[k]}</span>`).join('');
  // Toute la ligne mène à la fiche du projet quand il y en a une.
  const lien = x.p ? `<a class="lien" href="projets.html?open=${x.p}"><span class="sr">Voir le projet</span></a><span class="va" aria-hidden="true">→</span>` : '';
  return `<article class="tache${x.p ? ' cliquable' : ''}" data-k="${T.indexOf(x)}">
    ${vignette(x)}
    <div class="corps">
      <p class="contexte">${x.ctx}</p>
      <h3>${x.t}</h3>
      <p class="resultat">${x.r}</p>
      <div class="mots">${mots}</div>
    </div>${lien}</article>`;
}

// Compétences recherchées, rappelées au-dessus des résultats ; un clic en retire une.
function montrerSelection() {
  const s = $('#selection');
  s.hidden = !choisies.size;
  s.innerHTML = choisies.size ? '<span class="lib">Votre recherche</span>' + [...choisies].map(k => `<button class="puce" data-c="${k}" aria-label="Retirer ${NOM[k]}">${NOM[k]}<i aria-hidden="true">×</i></button>`).join('') : '';
}

function afficher() {
  const liste = $('#liste');
  const avant = new Map([...liste.children].map(e => [e.dataset.k, e.getBoundingClientRect()]));
  // Une tâche apparaît si elle utilise au moins une compétence choisie ; les plus pertinentes d'abord, le stage en tête à égalité.
  const score = x => x.c.filter(k => choisies.has(k)).length;
  const res = choisies.size ? T.filter(x => score(x)).sort((a, b) => (score(b) - score(a)) || ((b.pro || 0) - (a.pro || 0))) : [];
  $('#vide').style.display = res.length ? 'none' : '';
  montrerSelection();
  liste.innerHTML = res.map(carte).join('');
  ScrollTrigger.refresh();
  if (calme) return;
  [...liste.children].forEach((e, i) => {
    const a = avant.get(e.dataset.k), n = e.getBoundingClientRect();
    if (a) gsap.from(e, { x: a.left - n.left, y: a.top - n.top, duration: .55, ease: 'power3.out', clearProps: 'transform' });
    else {
      gsap.from(e, { y: 30, opacity: 0, duration: .55, delay: Math.min(i, 10) * .05, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.from(e.querySelector('.vignette'), { clipPath: 'inset(0 100% 0 0)', duration: .7, delay: .1 + Math.min(i, 10) * .05, ease: 'power3.inOut', clearProps: 'clipPath' });
    }
    gsap.from(e.querySelectorAll('.mots .vu'), { scale: .6, opacity: 0, duration: .4, delay: .15 + Math.min(i, 10) * .045, stagger: .05, ease: 'back.out(2)', clearProps: 'transform,opacity' });
  });
}

// Sur téléphone, un bandeau signale que des résultats sont arrivés plus bas.
const bandeau = $('#bandeau');
function annoncer() { bandeau.classList.add('on'); clearTimeout(annoncer.t); annoncer.t = setTimeout(() => bandeau.classList.remove('on'), 2600); }
function allerAuxTaches() { const l = $('#liste'); if (lenis) lenis.scrollTo(l, { offset: -80 }); else l.scrollIntoView({ block: 'start' }); }
bandeau.addEventListener('click', () => { bandeau.classList.remove('on'); allerAuxTaches(); });
function maj() { etatBoutons(); ecrireAdresse(); afficher(); }

$('.moteur').addEventListener('click', e => {
  const p = e.target.closest('.pastille, .puce'), b = e.target.closest('.besoin');
  if (p) { const k = p.dataset.c; choisies.has(k) ? choisies.delete(k) : choisies.add(k); maj(); if (innerWidth < 900 && choisies.has(k)) annoncer(); }
  else if (b) { const c = BESOINS[b.dataset.b].c, actif = b.getAttribute('aria-pressed') === 'true'; choisies.clear(); if (!actif) c.forEach(k => choisies.add(k)); maj(); if (!actif && innerWidth < 900) allerAuxTaches(); }
  else if (e.target.closest('#effacer')) { choisies.clear(); maj(); }
});

lireAdresse(); etatBoutons();
// Sur téléphone, les compétences précises sont repliées pour que les résultats restent proches.
if (innerWidth < 900 && !choisies.size) $('#precis').open = false;
entree.then(() => {
  afficher();
  if (calme) return;
  gsap.from('.intro', { y: 20, opacity: 0, duration: .7, delay: .2, ease: 'power3.out', clearProps: 'transform,opacity' });
  gsap.from('.besoin', { x: -24, opacity: 0, duration: .5, stagger: .06, delay: .3, ease: 'power3.out', clearProps: 'transform,opacity' });
  gsap.from('.pastille', { y: 10, opacity: 0, duration: .35, stagger: .012, delay: .5, ease: 'power2.out', clearProps: 'transform,opacity' });
  $$('.certif').forEach(s => gsap.from(s, { y: 30, opacity: 0, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: s, start: 'top 94%', once: true } }));
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
