# TONTINE+

Application de gestion de tontines et de likelemba en République démocratique du Congo.

## Stack technique

- Next.js App Router
- React 19 + TypeScript
- Tailwind CSS
- Lucide icons

## Démarrage local

```bash
npm install
npm run dev
```

Ouvrir ensuite http://localhost:3000.

## Migration en cours

Le projet démarre désormais avec Next.js et TypeScript. Les espaces Membre, Président & Trésorier et Administrateur général, leurs vues, les modales et les parcours de démonstration du prototype initial ont été conservés dans une couche de compatibilité temporaire.

La navigation inférieure mobile est disponible et s'adapte à l'espace actif.

### Prochaines étapes

1. Extraire chaque vue en composants React typés.
2. Migrer les interactions DOM vers les hooks React.
3. Remplacer les données de démonstration par Supabase avec des politiques RLS strictes.
4. Uniformiser les montants en CDF et finaliser le français/lingala.
5. Ajouter les tests et valider le build de production.

Les données actuelles restent des données de démonstration côté navigateur.