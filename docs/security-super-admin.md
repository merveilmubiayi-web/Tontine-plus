# Sécurité du Super Administrateur — TONTINE PLUS

## État

Cette fondation est préparée dans la branche `security/super-admin-foundation`.
La migration n'est pas appliquée à la base de production et aucun compte n'est encore autorisé.
L'espace d'administration générale doit rester désactivé tant que les tests de sécurité ne sont pas validés.

## Règles non négociables

- Le rôle plateforme est stocké dans `private.platform_super_admins`, jamais dans `user_metadata`, un formulaire public ou une valeur React.
- La seule identité reconnue est `auth.uid()`.
- L'accès exige une entrée active dans l'allowlist ET un JWT Supabase avec `aal = aal2`.
- Les rôles président, trésorier et membre appartiennent uniquement à une tontine. Ils ne confèrent aucun droit global.
- Aucun utilisateur connecté ne peut s'ajouter, modifier ou supprimer une entrée de l'allowlist.
- Le navigateur utilise uniquement la clé publique/anon. La route de vérification utilise cette même clé publique avec le bearer token du demandeur.
- Aucun secret `service_role` n'est requis par cette fondation. Si un futur traitement serveur en a besoin, il devra rester dans un module serveur et dans une variable sans préfixe `NEXT_PUBLIC_`.
- L'interface ne constitue jamais une frontière de sécurité : chaque future route d'action administrative devra refaire la vérification côté serveur et chaque opération SQL devra être protégée par RLS ou une fonction contrôlée.

## MFA recommandé

Utiliser un facteur TOTP (application d'authentification) pour obtenir AAL2. L'accès est refusé à AAL1, même si le compte figure dans l'allowlist. La route vérifie l'AAL à partir du JWT auprès de Supabase Auth et PostgreSQL le revérifie dans la fonction d'autorisation.

## Provisionnement initial

Après revue et application de la migration dans une base de staging, un propriétaire de base de données doit vérifier l'identité du compte cible et l'ajouter manuellement dans le SQL Editor. Exemple de forme, à adapter avec l'UUID réellement vérifié :

```sql
insert into private.platform_super_admins (user_id, granted_by, note)
values ('UUID_DU_COMPTE_VERIFIE', null, 'Compte plateforme initial — autorisé par le propriétaire de la base');
```

Ne jamais remplacer l'UUID par une donnée de formulaire, une valeur localStorage ou un champ `user_metadata`. La révocation consiste à mettre `is_active = false` et `revoked_at = now()` via le SQL Editor.

## Matrice de tests obligatoire

| Compte | AAL | Résultat attendu |
| --- | --- | --- |
| Membre normal | AAL1 | Refus 403 |
| Président d'une tontine | AAL1 ou AAL2 | Refus 403 |
| Utilisateur connecté non autorisé | AAL1 ou AAL2 | Refus 403 |
| Super Administrateur autorisé | AAL1 | Refus 403 — MFA requis |
| Super Administrateur autorisé | AAL2 | Autorisé |
| Super Administrateur révoqué | AAL2 | Refus 403 |

Le test du président avec AAL2 est important : il prouve qu'un MFA valide ne remplace pas l'autorisation explicite. Le test du Super Administrateur avec AAL1 prouve que l'allowlist seule ne suffit pas.

## Endpoint de contrôle

`GET /api/platform-admin/access` attend `Authorization: Bearer <access_token>`.
Il ne renvoie que `authorized: true` après validation de l'identité, de l'AAL2 et de la fonction SQL. Il ne fournit aucune donnée administrative et n'active aucune action.

## Avant activation

1. Examiner la migration et les politiques RLS.
2. Appliquer uniquement sur une base de staging isolée.
3. Enrôler TOTP sur le compte Super Administrateur.
4. Tester toute la matrice ci-dessus, y compris les appels directs à l'API et à la fonction RPC.
5. Vérifier les journaux et les Supabase Security Advisors.
6. Seulement après réussite, préparer les routes d'actions et l'interface d'administration.


## Observations du pré-audit Supabase existant

Le Security Advisor de la base active a aussi signalé des points antérieurs à cette migration :

- Quatre RPC publiques en `SECURITY DEFINER` sont signalées parce que les utilisateurs authentifiés peuvent les exécuter. Leur code a été relu : les fonctions de rotation et de décaissement vérifient l'identité et le rôle président/trésorier requis; la lecture de progression vérifie l'appartenance active; la recherche par code d'invitation exige un compte non anonyme. Ces RPC doivent rester dans une revue dédiée et être couvertes par des tests d'autorisation.
- Plusieurs politiques RLS sont signalées comme potentiellement accessibles aux utilisateurs anonymes. Les prédicats existants appellent `private.is_non_anonymous_user()`, qui rejette les sessions portant `is_anonymous = true`. Cette protection doit être confirmée par des tests avec une vraie session anonyme; l'avertissement ne doit pas être ignoré sans ce test.
- La protection Supabase contre les mots de passe compromis est désactivée dans les paramètres Auth. Il faudra l'activer avant l'ouverture publique, après vérification de son impact sur l'inscription et la connexion.

Ces constats sont distincts du rôle Super Administrateur. Ils ne sont pas modifiés automatiquement dans cette branche afin d'éviter de casser les opérations normales des tontines.
