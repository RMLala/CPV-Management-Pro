# CPV Management Pro — intégration cliente AppForge V3

## Décision fonctionnelle
Une licence CPV rattache un workspace d’organisation. Plusieurs utilisateurs nominatifs se connectent à ce workspace avec un nom d’utilisateur et un mot de passe individuels. Les rôles sont strictement limités à Owner (propriétaire et administrateur), Editor (modification métier) et Viewer (lecture seule). Les autres produits AppForge ne deviennent pas collaboratifs automatiquement.

## Implémentation cliente 0.9.0
- Activation de licence via `POST /v1/activate`, puis obtention/renouvellement du jeton Cloud via `POST /v1/cloud/token`.
- Création du workspace propriétaire, connexion nominative et acceptation d’invitation.
- Gestion des utilisateurs et rôles via les routes Workspace.
- Synchronisation manuelle par ressource métier : membres, réunions, événements, projets, annonces et catégories.
- Sauvegarde locale indépendante du compte et des paramètres locaux ; les PIN et paramètres administrateur historiques ne sont pas envoyés dans les snapshots.
- Révision optimiste par ressource ; conflit détecté avant écriture et choix explicite entre version Cloud et version locale.
- Invitation sans adresse e-mail : le propriétaire choisit Editor ou Viewer et génère un code à usage unique transmissible par copie ou QR code. L’utilisateur installe CPV, active la licence de l’organisation, rejoint l’espace avec le code, choisit son nom d’utilisateur et son mot de passe, puis se connecte.

## Préconditions d’exploitation
Le produit `CPV-MANAGEMENT-PRO` doit exister dans le Worker et sa politique produit doit être activée explicitement : Cloud, collaboration, workspace et quota utilisateurs supérieur ou égal à 2. Les paramètres par défaut des nouveaux produits restent collaboration désactivée, workspace désactivé et un seul utilisateur.

## Limites à lever avant production
- Le Worker PR #60 doit être fusionné après revue et déployé avec migration D1 distante approuvée.
- Le produit CPV et sa politique doivent être configurés côté administration.
- La synchronisation actuelle est manuelle et basée sur des snapshots par domaine ; elle ne constitue pas une fusion automatique de modifications concurrentes.
- Les invitations expirent après 7 jours et ne peuvent être acceptées qu’une fois. Le QR code est généré dans le navigateur via une bibliothèque chargée depuis CDN ; le code copiable reste le mécanisme de secours si la bibliothèque n’est pas disponible hors ligne. Les tests multi-appareils réels restent à effectuer.
- Le jeton de session est conservé dans `sessionStorage` (durée serveur : 30 jours) et le jeton Cloud court reste en mémoire. Le jeton de licence est conservé localement pour renouveler le jeton Cloud ; un PIN local n’est pas une authentification forte contre un accès physique ou XSS.
- Les snapshots Worker sont limités à 1 Mo par ressource. Contrôler les gros volumes avant activation.
- Le produit doit être validé en tests sur données réelles sauvegardées avant tout import initial ou bascule Cloud.

Compatibilité sans migration : la colonne D1 historique `email_normalized` est réutilisée pour stocker les noms d’utilisateur normalisés ; les invitations utilisent une valeur de réservation synthétique dans cette colonne. Une migration D1 de renommage pourra être envisagée ultérieurement, mais n’est pas incluse ni exécutée ici.

Aucune migration D1 distante ni aucun déploiement de production n'est effectué par ce commit.
