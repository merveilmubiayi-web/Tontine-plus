# TONTINE+

Plateforme de gestion des tontines et de likelemba en République démocratique du Congo (RDC).

Ce dépôt contient le code source de TONTINE PLUS. **L'architecture cible décrite dans ce document est la référence à respecter pour les prochaines évolutions.** Toute nouvelle fonctionnalité doit être intégrée dans cette structure plutôt que d'ajouter du code désorganisé ou de recréer un fichier monolithique.

## Vision et règles du projet

- Application web **PWA installable** sur les appareils compatibles (Android, iOS et ordinateur).
- Interface en français et en lingala.
- Devise de référence : **CDF uniquement**.
- Interface responsive, pensée en priorité pour les téléphones.
- Navigation fluide côté client avec Next.js/React, sans rechargement complet inutile.
- Backend prévu avec Supabase : authentification, base de données et stockage.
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
- `src/i18n/` : textes et traductions français/lingala.
- `tests/` : tests unitaires, d'intégration et de bout en bout.
- `public/` : ressources statiques, logos, icônes PWA et manifeste.

### Règles d'organisation

1. Une page de `src/app/` assemble les composants et fonctionnalités nécessaires ; elle ne doit pas contenir toute la logique métier.
2. Les composants réutilisables vont dans `src/components/`.
3. La logique métier et les accès aux données propres à un domaine vont dans le dossier correspondant de `src/features/`.
4. Les types partagés vont dans `src/types/`. Éviter les types `any` et typer les réponses des services.
5. Les données de démonstration restent dans `src/mocks/` et doivent être clairement identifiées.
6. Les textes visibles doivent être compatibles avec le français et le lingala ; ne pas disperser les traductions dans les composants.
7. Tous les montants affichés et enregistrés dans le périmètre fonctionnel doivent respecter la devise CDF.
8. Les accès sensibles sont vérifiés côté serveur et protégés par des politiques RLS Supabase. Masquer un bouton dans l'interface ne constitue pas une mesure de sécurité.
9. Ne jamais exposer une clé secrète Supabase dans le navigateur.
10. Toute évolution doit préserver le comportement existant, être testée et être documentée.

## PWA : exigences

La livraison doit rester une PWA. À mettre en place et à maintenir :

- un manifeste web valide avec nom, nom court, couleurs, URL de démarrage et mode d'affichage `standalone` ;
- les vraies icônes de marque en formats 192×192 et 512×512 ;
- un Service Worker avec stratégie de cache prudente ;
- une expérience de repli hors ligne si une page hors ligne dédiée est ajoutée ;
- l'enregistrement du Service Worker côté client ;
- aucune mise en cache des réponses privées ou des données Supabase sensibles ;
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
- [x] Validation CI : ESLint, vérification TypeScript, 4 tests unitaires, build Next.js et 3 tests navigateur Playwright réussis.
- [ ] Migration progressive des écrans Membre, Responsable et Administration vers des vues JSX/React natives.
- [ ] Extension des tests navigateur aux parcours de cotisation, validation, réclamation et administration.

La couche historique reste temporairement active pour préserver les interactions du prototype pendant la migration. Le menu latéral, l'en-tête et la navigation mobile sont maintenant isolés en composants React, mais leur contenu HTML historique sera converti en JSX natif progressivement. Le workflow GitHub Actions valide le lint, les types, les 4 tests unitaires, le build de production et les 3 tests navigateur Playwright (affichage initial, changement d'espace et navigation mobile).

## Feuille de route

1. Réorganiser progressivement le dépôt selon l'architecture cible `src/`, sans perdre les fonctionnalités du prototype.
2. Extraire les vues du prototype en pages et composants React/TypeScript.
3. Migrer les interactions historiques vers l'état React et les composants dédiés.
4. Mettre en place les parcours connexion, inscription et récupération du mot de passe.
5. Implémenter les fonctionnalités Membre, Responsable et Administration selon les dossiers prévus.
6. Connecter Supabase : Auth, tables, Storage et politiques RLS strictes.
7. Remplacer les données fictives par les données réelles ; conserver les mocks uniquement pour les tests et la démonstration.
8. Finaliser les traductions français/lingala et l'affichage CDF uniquement.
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
- [ ] Harmonisation stricte CDF uniquement et français/lingala.
- [ ] Mise en place et vérification de la PWA.

La migration est réalisée par étapes afin de préserver les parcours du prototype. La présence du moteur historique est provisoire ; il sera retiré lorsque toutes ses fonctionnalités auront été reprises et testées dans les composants React.
