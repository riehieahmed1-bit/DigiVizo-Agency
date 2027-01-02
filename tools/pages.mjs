// Crée les pages de services, 404.html et sitemap.xml. Lancer après tout changement de prix ou de style dans index.html :
//   node tools/pages.mjs
// Les prix (liste PK) et le style viennent de index.html ; les textes sont ci-dessous.
import fs from 'fs';
const BASE = 'https://digivizo-agency.netlify.app', ix = fs.readFileSync('index.html', 'utf8');
const css = ix.match(/<style>([\s\S]*?)<\/style>/)[1];
const PK = new Function('return ' + ix.match(/var PK = (\[[\s\S]*?\]);\n  function money/)[1])();
const dt = n => String(n).replace(/(\d)(?=\d{3}$)/, '$1\u00a0') + '\u00a0DT';
const wa = t => 'https://wa.me/21626662150?text=' + encodeURIComponent(t);
const price = (f, i) => dt(PK[f].p[i][2]);

const PAGES = [
{ slug: 'creation-site-web-tunisie', nav: 'Création de site web', family: 2,
  title: `Création de site web en Tunisie, dès ${price(2, 0)} | DigiVizo`,
  desc: `Site vitrine dès ${price(2, 0)}, site business dès ${price(2, 1)}, boutique en ligne dès ${price(2, 2)}. Adapté au mobile, WhatsApp intégré, devis écrit avant de commencer.`,
  h1: 'Création de site web en Tunisie', sub: 'Un site rapide sur téléphone, clair sur ce que vous vendez, avec un bouton WhatsApp toujours à portée de pouce.',
  packs: 'Trois formules, prix de départ affichés',
  blocks: [['Ce que votre site doit faire', [['Dire l’essentiel tout de suite', 'Ce que vous faites, pour qui, où, et comment vous joindre. Un visiteur ne cherche pas longtemps.'], ['Marcher d’abord sur téléphone', 'Nous dessinons la version mobile en premier, puis la tablette et l’ordinateur.'], ['Transformer la visite en message', 'WhatsApp, appel et formulaire court : le client choisit le moyen qui lui convient.'], ['Être compris par Google', 'Titres, descriptions et structure propres. Le SEO de base est compris dans le pack Site business.']]]],
  steps: [['Échange', 'Vous expliquez votre activité et vos objectifs, par téléphone ou WhatsApp.'], ['Devis écrit', 'Pages, fonctions, délai et prix sont fixés avant tout travail.'], ['Maquette', 'Vous voyez le design et vous demandez vos corrections.'], ['Mise en ligne', 'Nous testons sur mobile et ordinateur, puis nous publions.']],
  faq: [['Combien coûte un site web en Tunisie chez DigiVizo ?', `Un site vitrine commence à ${price(2, 0)}, un site business à ${price(2, 1)} et une boutique en ligne à ${price(2, 2)}. Le prix final dépend du nombre de pages et des fonctions.`], ['Le nom de domaine et l’hébergement sont-ils compris ?', 'Cela dépend de votre projet. Le devis écrit indique clairement ce qui est compris et ce qui reste à votre charge.'], ['Que dois-je préparer ?', 'Votre logo si vous en avez un, vos photos, la liste de vos services et vos coordonnées. S’il manque quelque chose, nous vous le disons au premier échange.'], ['J’ai déjà une page Facebook. Pourquoi un site ?', 'Une page sociale aide à être vu. Un site répond aux questions, apparaît dans Google et reste à vous. Les deux se complètent, et nous pouvons aussi commencer par la page.']] },
{ slug: 'publicite-facebook-instagram-tunisie', nav: 'Publicité Facebook et Instagram', need: 'Publicité Facebook et Instagram',
  title: 'Publicité Facebook et Instagram en Tunisie | DigiVizo',
  desc: 'Campagnes Meta Ads pour les entreprises en Tunisie : ciblage par zone, visuels, suivi du coût par message et rapport mensuel. Devis sans engagement.',
  h1: 'Publicité Facebook et Instagram en Tunisie', sub: 'Des campagnes réglées pour recevoir des messages et des appels, pas seulement des likes.',
  blocks: [['Booster une publication ne suffit pas', [['Un objectif clair', 'Messages, appels, ventes ou visites : la campagne est réglée pour ce que vous voulez vraiment obtenir.'], ['La bonne zone', 'Votre quartier, votre ville ou toute la Tunisie, selon là où vous pouvez servir vos clients.'], ['Plusieurs visuels testés', 'Nous comparons deux ou trois annonces, puis nous gardons celle qui rapporte le plus de demandes.'], ['Un chiffre à suivre', 'Le coût par message ou par client, expliqué simplement chaque mois.']]],
    ['Comment fixer votre budget', [['Partez de votre marge', 'Exemple : si un client vous rapporte 100 DT de bénéfice et que vous acceptez de payer 30 DT pour l’obtenir, 10 clients demandent un budget d’environ 300 DT.'], ['Testez petit, puis augmentez', 'Nous commençons avec un budget de test, et nous augmentons seulement ce qui marche.']]]],
  steps: [['Comprendre', 'Votre offre, votre marge, votre zone et vos clients.'], ['Préparer', 'Textes, visuels, audiences et réponses aux messages.'], ['Lancer', 'La campagne démarre avec un budget de test.'], ['Améliorer', 'Nous coupons ce qui coûte trop cher et renforçons le reste.']],
  faq: [['Combien coûte la gestion des publicités ?', 'Nous l’établissons sur devis, selon le nombre de campagnes et de visuels. Le budget publicitaire payé à Meta est toujours séparé.'], ['Garantissez-vous un nombre de clients ?', 'Non. Personne ne peut le garantir honnêtement. Nous mesurons chaque campagne et nous vous montrons les chiffres.'], ['Me faut-il un site web ?', 'Non. Une campagne peut envoyer les clients directement sur WhatsApp ou Messenger.'], ['Travaillez-vous avec toutes les activités ?', 'Presque. Certaines professions, comme les dentistes en Tunisie, n’ont pas le droit de faire de la publicité. Dans ce cas, nous vous le disons.']] },
{ slug: 'gestion-reseaux-sociaux-tunisie', nav: 'Gestion des réseaux sociaux', family: 0,
  title: `Gestion des réseaux sociaux en Tunisie, dès ${price(0, 0)} par mois | DigiVizo`,
  desc: `Publications, visuels, stories et modération pour votre page Facebook et Instagram. Trois packs : ${price(0, 0)}, ${price(0, 1)} et ${price(0, 2)} par mois.`,
  h1: 'Gestion des réseaux sociaux en Tunisie', sub: 'Votre page reste active et soignée pendant que vous vous occupez de vos clients.',
  packs: 'Trois packs mensuels',
  blocks: [['Ce que nous prenons en charge', [['Le calendrier', 'Vous savez à l’avance ce qui sera publié et quand.'], ['Les visuels et les textes', 'Créés à vos couleurs, avec votre logo.'], ['La publication', 'Tout est programmé, sans que vous ayez à y penser.'], ['La modération', 'Les commentaires sont suivis, et les demandes importantes vous sont transmises.']]]],
  steps: [['Échange', 'Votre activité, votre ton, vos clients.'], ['Calendrier', 'Les sujets du mois, à valider ensemble.'], ['Création', 'Visuels, textes et vidéo selon votre pack.'], ['Bilan', 'Ce qui a marché, dans les packs Visibilité et Croissance.']],
  faq: [['Le budget publicitaire est-il compris ?', 'Non. Les packs couvrent la création et la gestion. La publicité payante est séparée.'], ['Quel pack choisir pour commencer ?', `Le pack Départ à ${price(0, 0)} suffit pour garder une page active. Prenez Visibilité si vous voulez aussi des stories et un bilan chaque mois.`], ['Et si je veux seulement des visuels ?', `Prenez des crédits de création : à partir de ${price(1, 0)} pour ${PK[1].p[0][0]}, à utiliser en 6 mois.`]] },
{ slug: 'menu-qr-restaurant-tunisie', nav: 'Menu QR pour restaurant', need: 'Menu QR pour restaurant', demo: true,
  title: 'Menu QR pour restaurant et café en Tunisie | DigiVizo',
  desc: 'Un menu digital que vos clients ouvrent en scannant un code : plats, prix, français et arabe, commande sur WhatsApp. Essayez la démonstration.',
  h1: 'Menu QR pour restaurants et cafés en Tunisie', sub: 'Vos clients scannent le code sur la table, lisent le menu sur leur téléphone et choisissent. Sans application à installer.',
  blocks: [['Ce que le menu change pour vous', [['Un prix change\u00a0? Le menu aussi', 'Plus besoin de réimprimer la carte à chaque modification.'], ['En français et en arabe', 'Le client choisit sa langue d’un geste. L’anglais est possible pour les touristes.'], ['Commande sur WhatsApp, si vous le voulez', 'Le client compose sa commande et vous l’envoie. Vous pouvez aussi garder un menu à lire seulement.'], ['Vos couleurs, votre logo', 'Le menu ressemble à votre restaurant, pas à un modèle de tout le monde.']]]],
  steps: [['Votre carte', 'Vous nous envoyez vos plats, vos prix et vos photos si vous en avez.'], ['Devis écrit', 'Le prix dépend du nombre de plats, des langues et de la commande WhatsApp.'], ['Création', 'Vous essayez le menu sur votre téléphone et demandez vos corrections.'], ['Vos codes QR', 'Vous recevez les codes prêts à imprimer pour les tables.']],
  faq: [['Combien coûte un menu QR ?', 'Nous l’établissons sur devis, selon le nombre de plats, les langues et les fonctions. Le prix est écrit avant de commencer.'], ['Le client doit-il installer une application ?', 'Non. Il scanne le code avec l’appareil photo de son téléphone, et le menu s’ouvre dans le navigateur.'], ['Le restaurant de la démonstration existe-t-il ?', 'Non. C’est un restaurant fictif, créé pour vous montrer le fonctionnement. Les plats et les prix sont des exemples.'], ['Et pour attirer de nouveaux clients ?', 'Nous gérons aussi vos réseaux sociaux et vos publicités Facebook et Instagram. Le menu QR peut servir de page d’arrivée.']] },
{ slug: 'site-web-dentiste-tunisie', nav: 'Site web pour dentiste', family: 2, only: [0, 1],
  title: `Site web pour cabinet dentaire en Tunisie, dès ${price(2, 0)} | DigiVizo`,
  desc: `Site d’information pour cabinet dentaire : soins, horaires, accès et demande de rendez-vous. Sans publicité commerciale. À partir de ${price(2, 0)}.`,
  h1: 'Site web pour cabinet dentaire en Tunisie', sub: 'Un site d’information sobre, où vos patients trouvent vos soins, vos horaires, votre adresse et comment demander un rendez-vous.',
  packs: 'Deux formules pour un cabinet',
  blocks: [['Ce que vos patients cherchent', [['Où et quand', 'Adresse, plan d’accès, jours et heures de consultation, téléphone.'], ['Quels soins', 'Une explication simple de chaque soin, sans promesse de résultat.'], ['Comment prendre rendez-vous', 'Une demande par formulaire, par appel ou par WhatsApp. Votre secrétariat garde la main sur l’agenda.'], ['Dans leur langue', 'Une version en arabe et en français est possible, sur devis.']]],
    ['Informer sans faire de publicité', [['Ce que dit le code', 'En Tunisie, le code de déontologie des médecins dentistes interdit la publicité de caractère commercial (article 10). Nous ne proposons donc pas de publicités Facebook aux cabinets.'], ['Ce que nous faisons', 'Un contenu factuel : pas d’avant/après, pas de promotions, pas d’avis de patients mis en avant. Le code ne parle pas des sites web : faites valider le contenu par votre Conseil de l’Ordre avant la mise en ligne.']]]],
  steps: [['Échange', 'Vos soins, vos horaires et vos habitudes de rendez-vous.'], ['Devis écrit', 'Contenu, délai et prix, avant tout travail.'], ['Maquette', 'Vous relisez chaque texte.'], ['Mise en ligne', 'Après votre accord, et celui de l’Ordre si vous le demandez.']],
  faq: [['Combien coûte un site pour un cabinet dentaire ?', `À partir de ${price(2, 0)} pour un site jusqu’à 4 pages, et ${price(2, 1)} jusqu’à 7 pages.`], ['Le site peut-il gérer les rendez-vous automatiquement ?', 'La demande de rendez-vous est simple à mettre en place. Un agenda en ligne connecté est possible, sur devis.'], ['Qui rédige les textes médicaux ?', 'Nous préparons la structure et une première version simple. Vous corrigez et validez tout ce qui touche aux soins.']] }
];

const head = (t, d, url, extra = '') => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${t}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${d}">
${url ? `<link rel="canonical" href="${BASE}${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="DigiVizo Agency"><meta property="og:url" content="${BASE}${url}">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}">
<meta property="og:image" content="${BASE}/assets/partage-v1.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#0A0F2E">
<link rel="preload" href="/assets/archivo-v1.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/assets/logo-v1.png">
${extra}<style>${css}
.brand{margin-inline-end:auto}.bar .links{margin:0;font-weight:500}
.hero.page{padding-bottom:clamp(64px,8vw,110px)}.hero.page h1{font-size:clamp(33px,4.8vw,66px)}
.steps{grid-template-columns:repeat(4,1fr)}.packs.n2{grid-template-columns:1fr 1fr}
.crumb{margin-bottom:22px;font-size:15px;color:#DCE1F2}
@media(max-width:980px){.steps{grid-template-columns:1fr 1fr}.packs.n2{grid-template-columns:1fr}.bar .links{display:none}}
@media(max-width:420px){.steps{grid-template-columns:1fr}}
@media(max-width:680px){.end{flex-direction:column;align-items:flex-start}.end .acts{justify-content:flex-start}}
</style>
</head>
<body>
<a class="skip" href="#main">Aller au contenu</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="/"><img src="/assets/logo-v1.png" alt="" width="44" height="44"><span>DigiVizo<small>Agency</small></span></a>
  <nav class="links" aria-label="Navigation principale"><a href="/#services">Services</a><a href="/#packs">Packs</a><a href="/#methode">Méthode</a></nav>
  <a class="btn line small" href="/#contact">Nous contacter</a>
</div></header>
<main id="main">
`;
const foot = `</main>
<footer><div class="wrap">
  <div class="foot">
    <div><img src="/assets/logo-v1.png" alt="Logo DigiVizo Agency" width="68" height="68"><p>Publicité, réseaux sociaux, sites web et données, réunis pour vous amener des clients.</p></div>
    <div><b>Agence</b><a href="/">Accueil</a><a href="/#packs">Packs</a><a href="/carrieres">Carrières</a></div>
    <div><b>Nos offres</b>${PAGES.map(p => `<a href="/${p.slug}">${p.nav}</a>`).join('')}</div>
    <div><b>Contact</b><a href="tel:+21626662150">26 662 150</a><a href="https://wa.me/21626662150" target="_blank" rel="noopener" aria-label="WhatsApp : 26 662 150"><svg class="sn wa" aria-hidden="true"><use href="/assets/reseaux-v1.svg#wa"/></svg><bdi dir="ltr">26 662 150</bdi></a><a href="/#contact">Formulaire</a></div>
    <div><b>Réseaux</b><a href="https://www.facebook.com/profile.php?id=61593853583516" target="_blank" rel="noopener" aria-label="Facebook : DigiVizo Agency"><svg class="sn fb" aria-hidden="true"><use href="/assets/reseaux-v1.svg#fb"/></svg><bdi dir="ltr">DigiVizo Agency</bdi></a><a href="https://www.instagram.com/digivizoagency/" target="_blank" rel="noopener" aria-label="Instagram : @digivizoagency"><svg class="sn ig" aria-hidden="true"><use href="/assets/reseaux-v1.svg#ig"/></svg><bdi dir="ltr">@digivizoagency</bdi></a><a href="https://www.tiktok.com/@digivizoagency" target="_blank" rel="noopener" aria-label="TikTok : @digivizoagency"><svg class="sn tk" aria-hidden="true"><use href="/assets/reseaux-v1.svg#tk"/></svg><bdi dir="ltr">@digivizoagency</bdi></a></div>
  </div>
  <div class="legal"><span>© ${new Date().getFullYear()} DigiVizo Agency</span></div>
</div></footer>
</body>
</html>
`;
for (const p of PAGES) {
  const url = '/' + p.slug, hello = wa(`Bonjour DigiVizo, je suis intéressé(e) par : ${p.nav}.`);
  const form = p.family != null ? `/?besoin=${encodeURIComponent(PK[p.family].t)}#contact` : `/?besoin=${encodeURIComponent(p.need)}#contact`;
  const ld = { '@context': 'https://schema.org', '@type': 'Service', name: p.h1, description: p.desc, url: BASE + url, areaServed: { '@type': 'Country', name: 'Tunisie' }, provider: { '@type': 'ProfessionalService', name: 'DigiVizo Agency', url: BASE + '/', telephone: '+21626662150' } };
  const acts = `<div class="acts"><a class="btn" href="${hello}" target="_blank" rel="noopener">Écrire sur WhatsApp</a><a class="btn line" href="${form}">Demander un devis</a></div>`;
  let h = head(p.title, p.desc, url, `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`);
  h += `<div class="hero page"><div class="wrap"><p class="crumb"><a href="/">Accueil</a> / ${p.nav}</p><h1>${p.h1}</h1><p class="sub">${p.sub}</p>${acts}</div></div>\n`;
  p.blocks.forEach((b, i) => { h += `<section${i ? '' : ' class="paper"'}><div class="wrap"><h2>${b[0]}</h2><div class="pairs">${b[1].map(x => `<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div></div></section>\n`; });
  if (p.demo) h += `<section><div class="wrap"><div class="try"><div><h2>Essayez-le maintenant</h2><p>Ajoutez des plats et voyez la commande que recevrait le restaurant. C’est une démonstration : rien n’est envoyé.</p><a class="btn" href="/demo-menu">Essayer le menu</a><div class="qr"><img src="/assets/qr-demo-v1.svg" alt="" width="104" height="104" loading="lazy"><span>Ou scannez ce code avec votre téléphone</span></div></div><img class="shot" src="/assets/demo-menu-v1.webp" alt="" width="390" height="760" loading="lazy"></div></div></section>\n`;
  if (p.packs) {
    const f = PK[p.family], ids = p.only || [0, 1, 2];
    h += `<section><div class="wrap"><h2>${p.packs}</h2><div class="packs${ids.length === 2 ? ' n2' : ''}">${ids.map(i => { const k = f.p[i]; return `<article class="pack${k[4] ? ' top1' : ''}">${k[4] ? '<span class="tag">Notre conseil</span>' : ''}<h3>${k[0]}</h3><p>${k[1]}</p><div class="price">${f.from ? '<i>À partir de</i>' : ''}<b>${dt(k[2])}</b><i>${f.per}</i></div><ul>${k[3].map(l => `<li>${l}</li>`).join('')}</ul><a class="btn" href="/?pack=${p.family}-${i}#contact">Choisir ce pack</a></article>`; }).join('')}</div><p class="packnote">${f.note}</p></div></section>\n`;
  }
  h += `<section class="paper"><div class="wrap"><h2>Comment ça se passe</h2><ol class="steps">${p.steps.map(x => `<li><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol></div></section>\n`;
  h += `<section><div class="wrap two"><h2>Questions fréquentes</h2><div class="acc">${p.faq.map(x => `<details><summary><h3>${x[0]}</h3></summary><p class="txt">${x[1]}</p></details>`).join('')}</div></div></section>\n`;
  h += `<section class="contact"><div class="wrap join end"><div><h2>Parlons de votre projet</h2><div class="who"><img src="/assets/logo-v1.png" alt="" width="52" height="52"><p><span>Votre interlocuteur</span><b>Ahmed, fondateur de DigiVizo</b><span>Ahmed lit votre demande et vous répond.</span></p></div></div>${acts}</div></section>\n` + foot;
  fs.writeFileSync(p.slug + '.html', h);
}
fs.writeFileSync('404.html', head('Page introuvable | DigiVizo Agency', 'Cette page n’existe pas ou a changé d’adresse.', '') + `<div class="hero page"><div class="wrap"><h1>Cette page n’existe pas</h1><p class="sub">Elle a peut-être changé d’adresse. Revenez à l’accueil ou écrivez-nous.</p><div class="acts"><a class="btn" href="/">Retour à l’accueil</a><a class="btn line" href="https://wa.me/21626662150" target="_blank" rel="noopener">WhatsApp</a></div></div></div>\n` + foot);
fs.writeFileSync('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['/', ...PAGES.map(p => '/' + p.slug), '/carrieres'].map(u => `  <url><loc>${BASE}${u}</loc></url>`).join('\n') + '\n</urlset>\n');
