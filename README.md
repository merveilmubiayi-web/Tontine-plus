# TONTINE+

Plateforme de gestion des tontines et de likelemba en République démocratique du Congo (RDC).

Ce dépôt contient le code source de TONTINE PLUS. **L'architecture cible décrite dans ce document est la référence à respecter pour les prochaines évolutions.** Toute nouvelle fonctionnalité doit être intégrée dans cette structure plutôt que d'ajouter du code désorganisé ou de recréer un fichier monolithique.

## Vision et règles du projet

- Application web **PWA installable** sur les appareils compatibles (Android, iOS et ordinateur).
- Interface disponible en français et en lingala, avec traduction de l'ensemble des écrans, formulaires, menus et messages.
- Devises disponibles : **franc congolais (CDF) et dollar américain (USD)**. Chaque cotisation et écriture conserve son montant, sa devise, son taux de conversion et son équivalent CDF. Le taux de référence initial est de **1 USD = 2 850 CDF** par tontine ; le président peut le modifier avant le démarrage d'un cycle, et chaque opération conserve le taux appliqué.
- Interface responsive, pensée en priorité pour les téléphones.
- Navigation fluide côté client avec Next.js/React, sans rechargement complet inutile.
- Backend connecté à Supabase : Auth, PostgreSQL, Storage privé pour les justificatifs, journal comptable et notifications.
- Sécurité obligatoire : contrôle d'accès par rôle, validation des données et politiques Supabase RLS.
- Préserver les fonctionnalités et l'identité visuelle existantes pendant la migration.

> PWA désigne le mode de distribution et les capacités installables de l'application. Cela ne signifie pas qu'il faut construire une application à redirections natives. La navigation et les vues doivent rester gérées par Next.js et React.

## Stack technique

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Lucide React
- Supabase (Auth, Database, Storage)
- PWA : manifeste web, icônes et Service Worker

## Architecture cible officielle

L'organisation attendue du dépôt est la suivante :

```text
tontine-plus/
│
├── public/
│   ├── logo/
│   │   ├── tontine-plus-logo.png
│   │   ├── tontine-plus-logo-transparent.png
│   │   └── favicon.png
│   │
│   ├── icons/
│   │   ├── icon-192.png
│   │   └── icon-512.png
│   │
│   └── manifest.json
│
├── src/
│   │
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   │
│   │   ├── connexion/
│   │   ├── inscription/
│   │   ├── mot-de-passe/
│   │   │
│   │   ├── membre/
│   │   │   ├── accueil/
│   │   │   ├── tontines/
│   │   │   ├── cotisations/
│   │   │   ├── calendrier/
│   │   │   ├── historique/
│   │   │   ├── notifications/
│   │   │   ├── reclamations/
│   │   │   └── profil/
│   │   │
│   │   ├── responsable/
│   │   │   ├── accueil/
│   │   │   ├── groupes/
│   │   │   ├── membres/
│   │   │   ├── cotisations/
│   │   │   ├── validations/
│   │   │   ├── beneficiaires/
│   │   │   ├── retards/
│   │   │   ├── annonces/
│   │   │   └── rapports/
│   │   │
│   │   └── administration/
│   │       ├── accueil/
│   │       ├── utilisateurs/
│   │       ├── groupes/
│   │       ├── reclamations/
│   │       ├── abonnements/
│   │       ├── statistiques/
│   │       ├── audit/
│   │       └── parametres/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── forms/
│   │   ├── cards/
│   │   ├── tables/
│   │   ├── charts/
│   │   ├── modals/
│   │   └── feedback/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── groups/
│   │   ├── memberships/
│   │   ├── contributions/
│   │   ├── payment-proofs/
│   │   ├── payouts/
│   │   ├── transactions/
│   │   ├── notifications/
│   │   ├── disputes/
│   │   ├── subscriptions/
│   │   └── reports/
│   │
│   ├── lib/
│   │   ├── storage/
│   │   ├── formatters/
│   │   ├── validators/
│   │   ├── dates/
│   │   └── constants/
│   │
│   ├── mocks/
│   │   ├── users.ts
│   │   ├── groups.ts
│   │   ├── contributions.ts
│   │   ├── notifications.ts
│   │   └── seed.ts
│   │
│   ├── types/
│   │   ├── user.ts
│   │   ├── group.ts
│   │   ├── contribution.ts
│   │   ├── transaction.ts
│   │   └── index.ts
│   │
│   └── i18n/
│       ├── fr.ts
│       └── ln.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

### Responsabilités des dossiers

- `src/app/` : routes et pages Next.js, organisées par parcours et espace utilisateur.
- `src/components/` : composants d'interface réutilisables, sans logique métier spécifique à un domaine.
- `src/features/` : logique métier organisée par fonctionnalité (authentification, groupes, cotisations, paiements, etc.).
- `src/lib/` : utilitaires partagés, stockage, formatage, validation, dates et constantes.
- `src/mocks/` : données fictives réservées au développement et aux tests. Elles ne doivent pas être confondues avec des données réelles.
- `src/types/` : types TypeScript partagés.
- `src/lib/preferences.ts` et `src/i18n/` : préférences persistées, dictionnaires français/lingala/ et formatage CDF/USD.
- `tests/` : tests unitaires, d'intégration et de bout en bout.
- `public/` : ressources statiques, logos, icônes PWA et manifeste.

### Règles d'organisation

1. Une page de `src/app/` assemble les composants et fonctionnalités nécessaires ; elle ne doit pas contenir toute la logique métier.
2. Les composants réutilisables vont dans `src/components/`.
3. La logique métier et les accès aux données propres à un domaine vont dans le dossier correspondant de `src/features/`.
4. Les types partagés vont dans `src/types/`. Éviter les types `any` et typer les réponses des services.
5. Les données de démonstration restent dans `src/mocks/` et doivent être clairement identifiées.
6. Les textes visibles doivent être compatibles avec le français, le lingala et le  ; ne pas disperser les traductions dans les composants.
7. Les montants sont stockés dans une unité de référence documentée (CDF) et affichés dans la devise choisie (CDF ou USD). La conversion USD de démonstration n'est pas un taux financier garanti.
8. Les accès sensibles sont vérifiés côté serveur et protégés par des politiques RLS Supabase. Masquer un bouton dans l'interface ne constitue pas une mesure de sécurité.
9. Ne jamais exposer une clé secrète Supabase dans le navigateur.
10. Toute évolution doit préserver le comportement existant, être testée et être documentée.

## PWA : exigences

La livraison doit rester une PWA. À mettre en place et à maintenir :

- [x] Manifeste web avec nom, nom court, couleurs, URL de démarrage et mode `standalone` (`public/manifest.json`).
- [x] Icônes SVG 192×192 et 512×512 de démonstration (`public/icons/`). Les fichiers officiels de marque pourront les remplacer lorsqu'ils seront fournis.
- [x] Service Worker avec cache limité aux ressources statiques publiques (`public/sw.js`).
- [x] Page de repli hors ligne (`public/offline.html`).
- [x] Enregistrement du Service Worker côté client (`PwaRegister.tsx`).
- [x] aucune mise en cache des réponses privées ou des données Supabase sensibles ;
- vérification de l'installation et du comportement sur mobile.

Ne pas référencer des fichiers de logo ou d'icônes qui n'existent pas encore. Les ressources graphiques doivent être fournies ou validées avant d'être considérées comme finalisées.

## État actuel de la migration

- [x] Base Next.js déplacée dans `src/app/`.
- [x] Alias TypeScript et analyse Tailwind configurés pour `src/`.
- [x] Dossiers racines de composants, fonctionnalités, bibliothèques, mocks, types, i18n et tests initialisés.
- [x] Configuration commune des espaces, du menu latéral et de la navigation mobile centralisée dans `src/components/navigation/navigation-config.ts`.
- [x] Menus historiques du prototype branchés sur cette configuration partagée.
- [x] Extraction du menu latéral (`Sidebar.tsx`), de l'en-tête (`Header.tsx`) et de la navigation mobile (`BottomNavigation.tsx`) en composants React.
- [x] Assemblage de la page d'accueil à partir des composants React, avec conservation temporaire des vues historiques.
- [x] Ajout de tests unitaires de configuration de navigation et d'un workflow CI.
- [x] Socle de validation configuré : ESLint, vérification TypeScript, 4 tests unitaires, build Next.js et Playwright.
- [ ] Validation E2E finale : les contrôles lint, types, tests unitaires et build ont réussi sur le dernier état vérifié, mais les parcours navigateur doivent encore être stabilisés.
- [x] Tableau de bord Membre et page Mes tontines convertis en composants React natifs.
- [x] Parcours Membre : cotisations, justificatifs, échéances, bénéficiaires, annuaire et réclamations en composants React natifs.
- [x] Espaces Responsable et Administration convertis en composants React natifs avec interactions de démonstration.
- [x] Barre latérale, en-tête et navigation mobile convertis en JSX natif.
- [ ] Retrait complet du moteur HTML historique après validation de tous les parcours.
- [x] Tests navigateur couvrant l'accueil, les groupes, la déclaration de cotisation, l'espace Responsable et l'administration.
- [ ] Faire passer l'ensemble des tests navigateur et compléter les scénarios de réclamation et double validation.

La couche historique reste temporairement présente uniquement pour assurer la compatibilité des anciennes modales et des fonctions non encore retirées. Les écrans Membre, Responsable et Administration, ainsi que la barre latérale, l'en-tête et la navigation mobile, sont maintenant rendus en composants React natifs. Les parcours de création de tontine, invitations, demandes d'adhésion, déclarations de cotisation, validation du bureau, stockage des justificatifs, journal comptable et notifications utilisent Supabase. La rotation réelle et l'historique du taux sont préparés dans la migration de la branche `feature/rotation-reelle-taux-change` ; cette migration doit être exécutée sur une base de développement isolée avant de considérer ces parcours comme actifs. L'administration globale reste désactivée tant qu'un rôle administrateur de plateforme n'existe pas.

## Feuille de route

1. Réorganiser progressivement le dépôt selon l'architecture cible `src/`, sans perdre les fonctionnalités du prototype.
2. Extraire les vues du prototype en pages et composants React/TypeScript.
3. Migrer les interactions historiques vers l'état React et les composants dédiés.
4. Mettre en place les parcours connexion, inscription et récupération du mot de passe.
5. Implémenter les fonctionnalités Membre, Responsable et Administration selon les dossiers prévus.
6. Connecter Supabase : Auth, tables, Storage et politiques RLS strictes.
7. Remplacer les données fictives par les données réelles ; conserver les mocks uniquement pour les tests et la démonstration.
8. Finaliser les traductions complètes français/lingala et l'affichage CDF/USD.
9. Compléter les éléments PWA et tester l'installation, le cache et le mode hors ligne.
10. Ajouter les tests unitaires, d'intégration et E2E, puis vérifier le lint et le build de production.

## Démarrage local

Prérequis : une version de Node.js compatible avec la version de Next.js du projet.

```bash
npm install
npm run dev
```

Ouvrir ensuite http://localhost:3000.

Commandes utiles :

```bash
npm run lint
npm run build
npm run start
```

Exécuter les commandes de validation après chaque étape importante. Ne déclarer un build ou un test réussi qu'après l'avoir réellement exécuté.

## Documentation et décisions

En cas de changement d'architecture, mettre à jour ce README dans le même travail. L'architecture cible ci-dessus reste le point de référence tant qu'une nouvelle décision n'a pas été explicitement validée.


## Avancement de la migration

- [x] Socle Next.js déplacé de `app/` vers `src/app/`.
- [x] Prototype HTML et moteur JavaScript historique conservés temporairement dans `src/app/legacy-markup.ts` et `src/app/legacy-runtime.ts`.
- [x] Configuration TypeScript et Tailwind orientée vers `src/`.
- [ ] Extraction progressive des vues en composants React typés.
- [x] Initialisation des dossiers racine `components/`, `features/`, `lib/`, `mocks/`, `types/`, `i18n/` et `tests/`.
- [ ] Création des sous-dossiers métier et des premières pages de chaque espace.
- [ ] Harmonisation des devises CDF/USD et des langues français/lingala.
- [ ] Mise en place et vérification de la PWA.

La migration est réalisée par étapes afin de préserver les parcours du prototype. La présence du moteur historique est provisoire ; il sera retiré lorsque toutes ses fonctionnalités auront été reprises et testées dans les composants React.


## Journal de conception, réalisation et validation

Ce journal est tenu à jour à chaque étape. Une case n'est cochée que lorsque le travail correspondant est réellement présent dans le dépôt et, lorsqu'un contrôle est prévu, que celui-ci a été exécuté avec succès.

### Étape 0 — Cadrage et conception

**Objectif :** fixer les règles fonctionnelles, l'architecture, les rôles et les contraintes du produit avant d'étendre le développement.

**Décisions de référence :**
- Public cible : utilisateurs de tontines et de likelemba en République démocratique du Congo.
- Espaces : Membre, Responsable (Président/Trésorier) et Administration générale.
- Langues prévues : français et lingala.
- Devises affichées : CDF et USD ; les montants de référence restent en CDF.
- Produit : application web mobile-first, installable en PWA.
- Backend cible : Supabase, avec authentification, autorisations côté serveur et RLS.
- Les opérations financières sont suivies et justifiées dans la plateforme ; la plateforme ne détient pas automatiquement les fonds des membres.

**Résultat attendu :** une architecture lisible, des règles non ambiguës et une feuille de route permettant de livrer progressivement sans perdre les fonctions du prototype.

### Étape 1 — Socle technique et organisation

**Travaux :**
- [x] Base Next.js App Router organisée sous `src/app/`.
- [x] Dossiers de composants, fonctionnalités, utilitaires, données de démonstration, types, traductions et tests initialisés.
- [x] Configuration TypeScript, Tailwind et scripts de validation en place.
- [x] Workflow GitHub Actions créé pour automatiser les contrôles.

**Résultat attendu :** le projet démarre, se compile et possède une structure qui permet d'ajouter des fonctionnalités sans concentrer tout le code dans une seule page.

**Validation enregistrée :** pipeline GitHub Actions réussi sur le commit `61f772aea95cfaf197cf9aac5a7d09e24c0535f5` : ESLint, TypeScript, 4 tests unitaires, build Next.js et 3 tests Playwright.

### Étape 2 — Coquille React et navigation

**Travaux :**
- [x] Menu latéral, en-tête et navigation mobile isolés en composants React.
- [x] Navigation des trois espaces centralisée dans une configuration partagée.
- [x] Identifiants historiques conservés pour la compatibilité pendant la migration.

**Résultat attendu :** les trois espaces restent accessibles, la navigation mobile fonctionne et le changement d'espace ne casse pas les écrans existants.

**Limite connue :** les autres vues utilisent encore temporairement le balisage et le moteur JavaScript historiques ; elles ne sont pas considérées comme migrées en JSX natif.

### Étape 3 — Tableau de bord Membre en React natif

**Travaux réalisés dans cette étape :**
- [x] Tableau de bord converti en composant JSX typé `MemberDashboard`.
- [x] Cartes de cotisations confirmées et en attente conservées avec des identifiants stables.
- [x] Présentation des cinq statuts de cotisation reprise en composants React.
- [x] Actions rapides reliées aux modales et vues historiques existantes.
- [x] Emplacements des tontines et annonces conservés pour l'alimentation par les données de démonstration.
- [x] Sélecteur CDF/USD intégré ; conversion USD de démonstration au taux indicatif de 1 USD = 2 850 CDF.

**Résultat attendu :**
1. Le tableau de bord Membre est rendu par React/JSX, sans injection de son ancienne section HTML.
2. Les totaux restent séparés entre cotisations confirmées et déclarées/en attente.
3. Les montants visibles sont affichés en CDF.
4. Les tontines, annonces et actions rapides continuent de fonctionner.
5. Les autres espaces restent accessibles.

**Contrôles à exécuter après intégration :** ESLint, TypeScript, tests unitaires, build de production et tests Playwright. Les résultats seront inscrits ici après retour du pipeline.

### Étape 4 — Page « Mes tontines » en React natif

**Travaux livrés :**
- [x] Liste des groupes déplacée dans un composant React natif.
- [x] Données fictives isolées dans `src/mocks/groups.ts` et typées.
- [x] Filtres Tous, Likelemba, Organisations et Cagnottes gérés par l’état React.
- [x] Détails du groupe, cycle et ordre des membres présentés dans une modale React.
- [x] Montants des groupes conservés en CDF et affichés en CDF ou USD selon le choix global.

**Résultat attendu :** le membre filtre ses groupes, consulte le montant et la prochaine échéance, puis visualise l’ordre des tours et les statuts des membres.

**Validation :** en attente du pipeline CI après correction du démarrage de l’interface ; ne pas considérer cette étape comme validée tant que les tests navigateur ne passent pas.

### Étape 5 — Parcours Membre natifs

**Travaux livrés :**
- [x] Déclaration de cotisation avec groupe, montant converti à l'affichage selon CDF/USD, opérateur Mobile Money, référence et sélection de justificatif.
- [x] Historique des cotisations et distinction entre confirmée, déclarée, en attente et rejetée.
- [x] Calendrier des échéances et ordre des bénéficiaires par groupe.
- [x] Annuaire des membres et création locale de réclamations.

**Résultat attendu :** le membre peut parcourir ses groupes, déclarer un paiement, suivre son état, consulter les tours et envoyer une réclamation sans que les données en attente soient comptées comme confirmées.

**Validation :** composants ajoutés ; validation E2E finale en cours.

### Étape 6 — Espaces Responsable et Administration natifs

**Travaux livrés :**
- [x] Vue Président avec indicateurs, groupes et membres en retard.
- [x] Volet Trésorier avec confirmation ou rejet simulé des déclarations.
- [x] Double validation des opérations sensibles par le Président et le Trésorier.
- [x] Supervision globale, gestion des utilisateurs, groupes, réclamations, audit et paramètres.

**Résultat attendu :** les responsables disposent des écrans de suivi et de contrôle ; l'administrateur dispose des vues globales de supervision.

**Validation :** composants ajoutés ; validation E2E finale en cours.

### Étape 7 — Navigation native et devises CDF/USD

**Travaux livrés :**
- [x] Barre latérale, en-tête et navigation mobile rendus en JSX.
- [x] Synchronisation des vues par événements React.
- [x] Conservation des montants sources en CDF et affichage dans la devise choisie (CDF ou USD).
- [x] Sélecteur de langue français/lingala avec traduction des écrans, menus, formulaires, attributs accessibles et contenus dynamiques.

**Résultat attendu :** une interface mobile-first cohérente, avec choix CDF/USD et navigation entre les trois espaces.

**Validation :** lint, TypeScript, tests unitaires et build ont passé sur le commit `e1a164e` ; les tests navigateur et la revalidation de la dernière série de changements restent à terminer.

### Étape 8 — Authentification (interface uniquement)

**Travaux livrés :**
- [x] Écran de connexion par numéro de téléphone et mot de passe.
- [x] Écran de création de compte avec téléphone obligatoire et validé, e-mail facultatif, mot de passe et confirmation.
- [x] Écran de récupération du mot de passe.
- [x] Messages explicites indiquant que les opérations restent simulées jusqu'à l'intégration du backend.

**Résultat attendu :** les parcours d'authentification sont présentés et utilisables en démonstration sans créer de faux comptes réels.

**Validation :** tests navigateur ajoutés ; pipeline CI à finaliser.

### Étape 9 — PWA installable

**Travaux livrés :**
- [x] Manifeste et icônes de démonstration.
- [x] Enregistrement du Service Worker.
- [x] Repli hors ligne sans mise en cache des pages privées.
- [ ] Vérification d'installation réelle sur Android et iOS avec les icônes officielles de marque.

**Résultat attendu :** l'application peut être proposée à l'installation sur les navigateurs compatibles et affiche un message clair en cas de perte de connexion.

**Validation :** tests de présence du manifeste ajoutés ; installation réelle à vérifier sur appareils.

### Étapes suivantes — résultats attendus

| Étape | Travaux prévus | Résultat attendu |
|---|---|---|
| 4. Tontines Membre | Liste, filtres, détails, membres et tours en JSX | Un membre peut consulter ses groupes et comprendre l'ordre des bénéficiaires |
| 5. Cotisations Membre | Déclaration, justificatif, historique et reçus | Une déclaration est traçable et reste en attente jusqu'à validation |
| 6. Échéances et réclamations | Calendrier, notifications, réclamations | Le membre voit ses échéances et suit ses demandes |
| 7. Espace Responsable | Gestion des membres, cotisations, validations, retards, annonces et rapports | Le bureau gère son groupe avec séparation des rôles et traçabilité |
| 8. Administration | Utilisateurs, groupes, réclamations, abonnements, statistiques, audit et paramètres | L'administrateur supervise la plateforme sans contourner les autorisations |
| 9. Modèle de données | Types métier, validations, règles de calcul et données CDF | Les données métier sont cohérentes, validées et indépendantes des écrans |
| 10. Supabase | Auth, schéma SQL, Storage, RLS, migrations et gestion des erreurs | Les données sont persistées et chaque rôle n'accède qu'à ce qu'il est autorisé à voir |
| 11. Internationalisation | Dictionnaires français/lingala et vérification des textes | Tous les parcours sont utilisables dans les deux langues |
| 12. PWA | Manifeste, icônes validées, Service Worker, installation et mode dégradé | L'application est installable et n'expose pas de données privées dans le cache |
| 13. Qualité et sécurité | Tests unitaires, intégration, E2E, revue RLS, accessibilité et performance | Les parcours critiques sont testés et les défauts bloquants sont corrigés |
| 14. Préproduction et livraison | Configuration des environnements, sauvegardes, documentation et déploiement | Une version de production vérifiée est disponible avec procédure d'exploitation |

### Règle de suivi des résultats

Pour chaque nouvelle étape, ajouter au journal :
- la date et le périmètre livré ;
- les fichiers et composants concernés ;
- les critères de réussite observables ;
- les tests réellement exécutés et leur statut ;
- les limites connues et les tâches reportées.

Ne jamais présenter une fonction comme terminée sur la seule base de son apparence : son comportement doit aussi être vérifié.

## Supabase Auth — activation requise avant les tests SMS

Le client Supabase est initialisé dans `src/lib/supabase/client.ts`. Les variables publiques sont configurées dans Vercel :

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publishable uniquement)

Pour activer l'inscription par téléphone et la vérification réelle :

1. Ouvrir le projet Supabase correspondant à l'URL configurée dans Vercel.
2. Dans **Authentication → Providers**, activer **Phone**.
3. Dans **Authentication → Settings**, activer la confirmation du numéro de téléphone.
4. Dans **Authentication → SMS Provider**, configurer un fournisseur pris en charge (par exemple Twilio, Vonage ou MessageBird) avec ses identifiants et son modèle de message.
5. Vérifier les limites d'envoi OTP et ajouter CAPTCHA/rate limiting avant une ouverture publique.
6. Vérifier que les URL de redirection autorisées incluent le domaine de production TONTINE PLUS.

Le formulaire d'inscription utilise le téléphone au format international E.164 et un mot de passe. Le code SMS est vérifié par `verifyOtp({ phone, token, type: "sms" })`. La connexion utilise `signInWithPassword({ phone, password })`. La récupération du mot de passe utilise un OTP SMS, puis `updateUser({ password })`.

**Important :** les écrans n'envoient pas de SMS si aucun fournisseur SMS n'est configuré. Aucun code de démonstration n'est accepté. La session Supabase est conservée dans le navigateur. L'accès à la page principale est redirigé vers la connexion lorsqu'aucune session Supabase n'existe. Les politiques RLS et les tables métier doivent encore être mises en place avant d'enregistrer des données financières ou des tontines.

