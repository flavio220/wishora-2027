# Wishora 2027 — plateforme de création de vœux

Prototype initial de l'interface Wishora : page d'accueil premium, sélection de modèles, formulaire de personnalisation et prévisualisation locale.

## Prérequis
- Node.js 20.9 ou supérieur
- npm

## Lancer le projet en local
```powershell
Copy-Item .env.example .env
npm install
npm run db:push
npm run dev
```
Ouvrir http://localhost:3000.

## État de cette première version
- [x] Identité visuelle de départ (noir, champagne, typographie éditoriale)
- [x] Page d'accueil responsive
- [x] Trois modèles de démonstration
- [x] Formulaire de personnalisation
- [x] Prévisualisation interactive
- [x] Catalogue tarifaire indicatif
- [x] Modèles de données et schéma Prisma initiaux
- [x] Frontière d'intégration de paiement isolée
- [ ] Persistance PostgreSQL
- [ ] Authentification et espace d'administration
- [ ] Création de liens publics uniques
- [ ] Intégration réelle d'un agrégateur et webhooks vérifiés
- [ ] Téléversement sécurisé des médias
- [ ] Génération vidéo / audio
- [ ] Tests, conformité, déploiement

## Sécurité paiement
Les prix doivent être calculés côté serveur à partir d'un catalogue de prix contrôlé par l'application. Le client ne doit jamais pouvoir imposer le montant. Une transaction n'accorde les droits premium qu'après vérification serveur-à-serveur ou webhook signé. Les clés secrètes restent dans les variables d'environnement côté serveur.

## Paiement manuel
- Le numéro marchand affiché est configuré par `NEXT_PUBLIC_MANUAL_PAYMENT_NUMBER`.
- Le client choisit MTN MoMo ou Celtiis Cash, effectue le dépôt, puis saisit sa référence.
- Les offres payantes restent en attente; aucun lien public n'est délivré avant décision de l'administration.
- Dans `/administration`, vérifiez le mouvement directement dans le compte marchand avant de confirmer. Une référence saisie ou une capture d'écran n'est pas une preuve suffisante.
- Un refus ne débloque pas le vœu. Cette version ne vérifie pas automatiquement les transactions et ne se connecte pas aux API des opérateurs.

## Déploiement Vercel + Neon
1. Créez une base PostgreSQL Neon et récupérez son URL poolée et son URL directe.
2. Créez un dépôt GitHub privé et poussez-y le projet, sans ajouter `.env`, `.env.local` ni aucun secret.
3. Importez ce dépôt dans Vercel. Le script `vercel-build` génère le client Prisma PostgreSQL avant le build Next.js.
4. Dans Vercel > Settings > Environment Variables, configurez:
	- `DATABASE_URL`: URL Neon poolée, pour les requêtes de l'application.
	- `DIRECT_URL`: URL Neon directe, pour les opérations de schéma Prisma.
	- `NEXT_PUBLIC_APP_URL`: URL HTTPS finale du site, sans barre oblique finale.
	- `NEXT_PUBLIC_MANUAL_PAYMENT_NUMBER`: numéro marchand public.
	- `ADMIN_PASSWORD`: mot de passe administrateur fort et unique.
	- `ADMIN_SESSION_SECRET`: secret aléatoire d'au moins 32 caractères.
5. Avant le premier déploiement, exécutez `npm run db:push:production` avec `DATABASE_URL` et `DIRECT_URL` définies dans le terminal. Cette commande crée les tables Neon.
6. Déployez depuis Vercel, puis ouvrez `https://votre-domaine/administration` et connectez-vous avec `ADMIN_PASSWORD`.

Pour générer `ADMIN_SESSION_SECRET` dans PowerShell: `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Ne placez pas les valeurs réelles dans Git et ne les envoyez pas dans une conversation.

## Décisions à confirmer avant production
1. Prestataire d'agrégation et accès marchand compatibles avec MTN MoMo, Moov Money et Celtiis Cash au Bénin.
2. Tarifs, limites de médias et durée de conservation.
3. Politique de confidentialité, consentement des personnes photographiées et suppression des données.
4. Domaine et hébergement de production.

## Structure
- `app/page.tsx` : interface principale et prototype interactif
- `app/globals.css` : identité visuelle et responsive
- `lib/domain.ts` : types métier
- `lib/payment/provider.ts` : interface isolée du prestataire de paiement
- `prisma/schema.prisma` : première structure de base de données
