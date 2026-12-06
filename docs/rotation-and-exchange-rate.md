# TONTINE PLUS — rotation réelle et taux USD/CDF

## Règles fonctionnelles

- Le taux initial enregistré pour chaque nouvelle tontine est **1 USD = 2 850 CDF**.
- Ce taux est un taux de référence convenu dans Tontine Plus, pas une déclaration du cours officiel BCC.
- Le président peut modifier le taux de sa tontine lorsqu'aucune rotation n'est en cours. Le taux est historisé.
- Chaque déclaration de cotisation conserve le taux et l'équivalent CDF utilisés au moment de sa création. Les anciennes déclarations et écritures comptables ne sont pas recalculées.
- Une rotation est initialisée par le président à partir des adhésions actives, dans l'ordre de leur date d'adhésion. La liste et les conditions financières sont verrouillées pendant le cycle.
- Un membre déclare la cotisation exacte prévue pour le tour courant. Une déclaration reste « déclarée » jusqu'à validation par le président ou le trésorier.
- La confirmation crée automatiquement une écriture comptable.
- Le décaissement est une opération externe : Tontine Plus n'envoie pas l'argent. Un président ou un trésorier enregistre la référence du versement uniquement lorsque toutes les cotisations du tour sont confirmées.
- L'enregistrement du décaissement crée une écriture de sortie et active le tour suivant. Après le dernier bénéficiaire, le cycle est terminé et le président peut démarrer un nouveau cycle.

## Modèle de données ajouté

- `tontines.exchange_rate_cdf_per_usd` : taux convenu pour le groupe.
- `tontine_exchange_rate_history` : historique des changements de taux.
- `tontine_rotations` : cycle de rotation par tontine.
- `tontine_rotation_turns` : ordre, bénéficiaire, échéance et preuve de décaissement.
- `contributions.rotation_turn_id` : rattachement de la cotisation au tour courant.
- `contributions.exchange_rate_cdf_per_usd` et `amount_cdf_equivalent` : photographie financière de la déclaration.
- `transactions.exchange_rate_cdf_per_usd` et `amount_cdf_equivalent` : photographie des écritures de caisse.

Les fonctions SQL contrôlent les rôles, les adhésions actives, l'ordre des tours, les cotisations confirmées et les décaissements. Les tables de rotation sont en lecture seule côté client ; les transitions sensibles passent par des fonctions SQL autorisées.

## Migration et mise en service

Le fichier `supabase/migrations/20261206120000_rotation_and_exchange_rate.sql` est uniquement commité dans cette branche Git. **Il n'a pas été appliqué au projet Supabase de production.** Il faut d'abord l'exécuter sur une base de test/staging, vérifier les politiques RLS et les fonctions, puis seulement planifier son application à la base de production après validation et fusion.

## Vérifications à effectuer sur une base de test

1. Un membre simple ne peut pas démarrer une rotation ni modifier le taux.
2. Un président peut démarrer une rotation uniquement pour une tontine rotative avec au moins deux membres actifs.
3. Une deuxième rotation ne peut pas être démarrée tant que le cycle courant n'est pas terminé.
4. Un membre ne peut déclarer qu'une cotisation correspondant au montant, à la devise et au tour courant.
5. Une cotisation rejetée peut être redéclarée ; une cotisation confirmée ne peut pas être dupliquée.
6. Un président ou un trésorier peut consulter les justificatifs privés et valider/rejeter avec motif.
7. Le décaissement est refusé tant qu'une cotisation du tour n'est pas confirmée.
8. Un décaissement enregistré crée une transaction et active le tour suivant ; le dernier tour termine le cycle.
9. Le taux ne peut pas changer pendant un cycle actif ; les nouvelles opérations après un changement prennent le nouveau taux, les anciennes gardent leur photographie.
10. Les membres d'une autre tontine ne peuvent pas lire les rotations, cotisations ou justificatifs de ce groupe.

## Limites qui restent explicites

- Les transferts M-Pesa, Airtel Money et Orange Money ne sont pas exécutés par l'application : le paiement reste externe et sa référence est enregistrée.
- Le taux BCC n'est pas synchronisé automatiquement. Le taux de 2 850 CDF est le taux de référence initial choisi pour les groupes.
- Les annonces, réclamations et l'administration globale ne sont pas présentées comme actives tant qu'elles ne disposent pas de tables et de rôles serveur sécurisés.
