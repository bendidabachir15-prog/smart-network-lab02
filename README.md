# SMART NETWORK LAB — Laboratoire Intelligent des Réseaux Informatiques

Plateforme éducative **bilingue (français LTR / arabe RTL)** pour les modules réseau :

| Module | Contenu |
|---|---|
| **8.3** Modèles et protocoles | OSI interactif (7 couches), TCP/IP et comparaison, 10 leçons de protocoles (HTTP, HTTPS, DNS, DHCP, TCP, UDP, IP, ICMP, ARP, Ethernet), **simulateur de transmission de paquets** (encapsulation / décapsulation, en-têtes, pause/reprise/redémarrage) |
| **8.4** Adressage IP | 11 leçons, **calculateur IPv4/CIDR**, découpage en sous-réseaux, exercices générés avec correction |
| **8.5** Sécurité réseau | Triade CIA, pare-feu **interactif**, VPN, chiffrement, Wi-Fi, malware, phishing, testeur de mot de passe (100 % local) |
| **Projet 1** | Concepteur de topologie (ajout, déplacement, liaison), analyse automatique, inventaire, plan d'adressage, plan de connexion, recommandations, réseau d'exemple |
| **Projet 2** | 4 incidents de dépannage avec terminal simulé (`ipconfig`, `ping`, `tracert`, `nslookup`, `arp`), vérifications physiques, diagnostic validé, rapport imprimable |
| **Évaluation** | QCM (12), vrai/faux (10), associations (2), exercices pratiques 8.4/8.5, **examen final de 20 questions noté sur 20**, correction automatique avec explications |
| **Ressources** | Glossaire de 50+ termes (FR/AR), fiches de révision, rapports imprimables / PDF, **mode présentation** plein écran |

Toutes les simulations sont pédagogiques : aucun trafic réel n'est généré, aucune donnée n'est envoyée. La progression, la langue et le design du concepteur sont enregistrés dans le `localStorage` du navigateur. Aucun service externe, aucune variable d'environnement.

## Installation

Prérequis : Node.js ≥ 20.

```bash
npm install
npm run dev        # build en mode observation (dist/)
npm run build      # build de production → dist/
npm run preview    # sert dist/ sur http://localhost:4173
```

## Tests

```bash
npm test           # tests unitaires (calculateur IP, quiz, glossaire, données FR/AR)
npm run typecheck  # TypeScript strict
npm run test:e2e   # tests navigateur Playwright (voir ci-dessous)
```

Les tests de bout en bout pilotent un vrai Chromium sur le build de production (toutes les pages en FR/AR, bureau et mobile, OSI, simulateur, calculateur, concepteur, dépannage, quiz, progression, impression/PDF, mode présentation).

```bash
npx playwright install chromium
npm run build && npm run preview &     # terminal 1
npm run test:e2e                       # terminal 2 (BASE=http://localhost:4173 par défaut)
```

## Architecture

```
src/
  main.tsx, App.tsx        point d'entrée, coque (barre de navigation du haut, sélecteur de langue)
  pages/                   une page par module (Dashboard, Models, Protocols, Simulator, IpLab,
                           Security, Designer, Troubleshoot, Quiz, Glossary, Revision, Reports, Present)
  components/ui.tsx        composants réutilisables (icônes, onglets, en-têtes, barres de progression…)
  lib/                     logique pure et testée : ip.ts (calculs IPv4), topology.ts, terminal.ts,
                           progress.ts (localStorage), i18n.tsx (FR/AR + RTL), router.tsx
  data/                    contenu bilingue : osi, protocols, lessons, quiz, glossary, revision, scenarios, ui…
scripts/build.mjs          build : esbuild (TS/React) + Tailwind CSS v4
scripts/serve.mjs          serveur statique de prévisualisation (avec repli SPA)
tests/                     ip.test.ts, content.test.ts (unitaires), e2e.mjs (Playwright)
```

Choix techniques : React 19 + TypeScript + Tailwind CSS 4, bundle esbuild. Le routage utilise un petit routeur à base de **hash** (`/#/osi`) : il fonctionne sur n'importe quel hébergement statique sans configuration serveur. Les icônes sont celles de la collection **Lucide** (via `react-icons/lu`). Le schéma réseau et les animations sont en SVG/CSS natifs (aucune bibliothèque de graphes).

## Déploiement sur Vercel

`vercel.json` est déjà configuré (commande de build, dossier `dist`, repli vers `index.html`, cache long pour `/assets`).

1. Créer un dépôt GitHub et y pousser le projet :
   ```bash
   git init && git add -A && git commit -m "SMART NETWORK LAB"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/smart-network-lab.git
   git push -u origin main
   ```
2. Sur https://vercel.com/new : **Import Git Repository** → choisir le dépôt. Les réglages sont lus depuis `vercel.json` (framework « Other », build `npm run build`, sortie `dist`). Cliquer **Deploy**.
3. Vercel fournit l'URL publique (`https://<projet>.vercel.app`). Chaque `git push` sur `main` redéploie automatiquement.

Alternative en ligne de commande : `npm i -g vercel && vercel --prod`.

Aucune variable d'environnement n'est requise. Un workflow GitHub Actions (`.github/workflows/ci.yml`) exécute typecheck, tests, build et tests e2e à chaque push.

## Impression et PDF

Page **Rapports** → bouton *Imprimer / PDF* → choisir « Enregistrer au format PDF ». La mise en page d'impression masque la navigation et utilise un fond blanc. Le concepteur (livrables), le dépannage (rapport de diagnostic) et les quiz (bulletin) ont aussi leur bouton d'impression.

## Interface

Design sombre noir inspiré d'un tableau de bord moderne : **barre de navigation horizontale** en haut (logo, pages principales, menu « Plus », recherche rapide `Ctrl + K`, langue, puce utilisateur « Bendida Bachir »), **barre basse + feuille « Plus »** sur téléphone, tableau de bord avec en-tête, bannière « Conseil », cartes de chiffres, graphique de progression par module, tableau des modules et raccourcis. Le tout fonctionne en RTL pour l'arabe.

## Mode présentation

Tableau de bord → *Ouvrir le mode présentation* (ou `/#/present`) : 14 diapositives plein écran avec les laboratoires en direct (OSI, simulateur, calculateur, pare-feu, réseau d'entreprise, dépannage). Flèches ← → (inversées en arabe), `Échap` pour quitter, bouton *Plein écran*.
