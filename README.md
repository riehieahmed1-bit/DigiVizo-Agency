# DigiVizo Agency

Site web de DigiVizo Agency : page d'accueil, carrières et administration.

- `index.html` : page d'accueil et assistant DIGIVIZO AI
- `carrieres.html` : offres d'emploi et candidatures
- `admin.html` et `admin-ia.html` : administration, protégée par connexion

Site statique : aucune commande de build. Ne mettez jamais de clé secrète dans ces fichiers, les secrets restent dans Supabase.

## Pages de services et fichiers partagés

- `tools/pages.mjs` crée les 4 pages de services, `404.html` et `sitemap.xml`. Après un changement de prix ou de style dans `index.html`, lancez `node tools/pages.mjs`, puis publiez.
- `assets/` contient la police, le logo, l'image de partage et la 3D. Ces fichiers restent un an dans le navigateur : si l'un d'eux change, changez aussi son nom (v1, v2…).
- Lien direct vers un pack : `/?pack=2-0#contact` (famille 0 à 2, pack 0 à 2). Lien vers un besoin : `/?besoin=Sites%20web#contact`.

## Alertes

À chaque nouvelle demande ou candidature, la base appelle la fonction Supabase `alerte` (`supabase/functions/alerte`), qui envoie une notification aux appareils activés depuis `admin.html` (bouton « Activer les alertes », `sw.js`). Les clés restent dans la table `push_config`, fermée au public.

## Paiement en ligne (Flouci)

- `/payer` : paiement d'un pack à prix fixe (`/payer?pack=0-1`) ou d'un lien créé dans l'administration, onglet « Paiements » (`/payer?id=…`). Page créée par `tools/pages.mjs` à partir de `tools/payer.html`.
- Fonction Supabase `paiement` (`supabase/functions/paiement`, sans vérification JWT), table `payments` (`supabase/migrations/paiements.sql`). Un paiement n'est marqué « Payé » qu'après vérification chez Flouci.
- Secrets à mettre dans Supabase, jamais ici : `FLOUCI_PUBLIC`, `FLOUCI_PRIVATE`. Sans `FLOUCI_ACTIF`, c'est le mode essai : seuls les liens de l'administration marchent. Avec les vraies clés, ajoutez `FLOUCI_ACTIF` = `oui` : les boutons « Payer en ligne » apparaissent sur l'accueil.
- Après un changement de prix : `node tools/pages.mjs`, puis redéployez la fonction `paiement` (ses prix sont dans `tarifs.ts`).
