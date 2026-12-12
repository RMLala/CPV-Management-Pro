# CPV Management Pro — intégration cliente AppForge V3

## Décision fonctionnelle
Une licence CPV rattache un workspace d’organisation. Plusieurs utilisateurs nominatifs se connectent à ce workspace avec leurs propres identifiants et rôles. Les autres produits AppForge ne deviennent pas collaboratifs automatiquement.

## Implémentation cliente 0.9.0
- Activation de licence via `POST /v1/activate`, puis obtention/renouvellement du jeton Cloud via `POST /v1/cloud/token`.
- Création du workspace propriétaire, connexion nominative et acceptation d’invitation.
- Gestion des utilisateurs et rôles via les routes Workspace.
- Synchronisation manuelle par ressource métier : membres, réunions, événements, projets, annonces et catégories.
- Sauvegarde locale indépendante du compte et des paramètres locaux ; les PIN et paramètres administrateur historiques ne sont pas envoyés dans les snapshots.
- Révision optimiste par ressource ; conflit détecté avant écriture et choix explicite entre version Cloud et version locale.
- Invitations présentées sous forme de jeton à transmettre par canal privé. Pas d’envoi e-mail automatique dans cette version.

## Préconditions d’exploitation
Le produit `CPV-MANAGEMENT-PRO` doit exister dans le Worker et sa politique produit doit être activée explicitement : Cloud, collaboration, workspace et quota utilisateurs supérieur ou égal à 2. Les paramètres par défaut des nouveaux produits restent collaboration désactivée, workspace désactivé et un seul utilisateur.

## Limites à lever avant production
- Le Worker PR #60 doit être fusionné après revue et déployé avec migration D1 distante approuvée.
- Le produit CPV et sa politique doivent être configurés côté administration.
- La synchronisation actuelle est manuelle et basée sur des snapshots par domaine ; elle ne constitue pas une fusion automatique de modifications concurrentes.
- Prévoir une stratégie de récupération de session et d’expiration, une livraison d’invitations par e-mail, et des tests multi-appareils réels.
- Les jetons de session et de licence sont conservés dans le stockage local du navigateur ; un PIN local n’est pas une authentification forte contre un accès physique ou XSS.
- Les snapshots Worker sont limités à 1 Mo par ressource. Contrôler les gros volumes avant activation.
- Le produit doit être validé en tests sur données réelles sauvegardées avant tout import initial ou bascule Cloud.

Aucune migration ni aucun déploiement de production n'est effectué par ce commit.
