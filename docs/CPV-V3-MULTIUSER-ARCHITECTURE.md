# CPV Management Pro — architecture cible Cloud V3 multi-utilisateur

Date : 2026-12-12  
Statut : décision d'architecture / base de travail, pas encore une implémentation runtime.

## 1. Décision fonctionnelle non négociable

CPV utilise **une licence commerciale unique pour l'organisation / le workspace**, partagée par plusieurs comptes utilisateurs nominatifs. Les utilisateurs ne doivent donc pas acheter une licence individuelle chacun.

La licence contrôle le droit d'utiliser CPV et le nombre de sièges autorisés. Chaque personne possède toutefois son propre compte, ses propres identifiants et un rôle. L'identité d'un utilisateur ne doit jamais être confondue avec l'identité de la licence ou celle d'un appareil.

Les autres applications AppForge restent indépendantes : la collaboration est activée uniquement pour les produits dont la politique produit l'autorise. Les valeurs par défaut V3 existantes restent : Cloud activé, collaboration désactivée, 1 utilisateur, workspace désactivé.

## 2. Constat technique vérifié sur les sources actuelles

### Worker V3 (branche main au 2026-12-12)

- Le jeton Cloud signé identifie actuellement le produit, l'accès de licence, l'installation et le périmètre Cloud.
- Les snapshots D1 sont actuellement indexés par `access_id + product_id + resource`.
- Les fichiers R2 appliquent les contrôles de licence/appareil existants.
- La table `product_cloud_policies` permet de configurer `collaboration_enabled`, `max_users` et `workspace_enabled`, mais ces indicateurs ne créent pas à eux seuls des comptes, invitations, membres, rôles ou mécanismes de synchronisation collaborative.
- Les routes Cloud actuelles ne fournissent pas encore une authentification nominative ni un espace de travail partagé multi-utilisateur.

### CPV actuel (branche main au 2026-12-12)

- Application HTML standalone d'environ 241 Ko, avec persistance locale.
- Le code contient une connexion/profil membre et un mode administrateur fondés sur les données locales.
- Les mots de passe et le rôle administrateur actuels ne constituent pas une authentification serveur multi-utilisateur.
- Aucun flux Cloud V3 n'est encore intégré à l'application.

Ces constats interdisent de présenter l'activation de `collaboration_enabled` comme une fonctionnalité collaborative déjà opérationnelle.

## 3. Modèle logique cible

Séparer strictement les objets suivants :

1. **Licence** : droit commercial CPV, état, échéance et quotas.
2. **Workspace** : espace de données d'une organisation CPV, rattaché à une licence.
3. **Utilisateur** : personne nommément identifiée, avec identifiant de connexion et état propre.
4. **Membership** : lien utilisateur/workspace, rôle et état (invité, actif, suspendu).
5. **Appareil/session** : appareil autorisé et session nominative, distincts du compte utilisateur.
6. **Données métier** : réunions, ordres du jour, événements, projets, tâches, membres, annonces, paramètres.
7. **Journal d'audit** : auteur, action, objet, date et contexte de synchronisation.

Une licence peut avoir plusieurs memberships actifs jusqu'à `max_users`. Un utilisateur peut être membre d'un workspace sans détenir de licence personnelle. Une révocation de licence suspend l'accès Cloud du workspace sans effacer les données.

## 4. Rôles initiaux proposés

- **Propriétaire** : administration du workspace, licence, transfert de propriété, invitations et rôles.
- **Administrateur** : gestion des utilisateurs, référentiels et données métier.
- **Responsable** : gestion des réunions, projets, tâches et annonces selon les permissions attribuées.
- **Éditeur** : création et modification des données autorisées.
- **Lecteur** : consultation seule.

Les permissions doivent être vérifiées côté Worker pour chaque mutation. Masquer un bouton dans le HTML ne constitue jamais un contrôle d'accès.

## 5. Tables D1 à introduire par migrations versionnées

Schéma conceptuel à valider avant implémentation :

- `workspaces`: `id`, `product_id`, `license_id`, `name`, `status`, `created_at`, `updated_at`.
- `workspace_users`: `id`, `workspace_id`, `email_normalized`, `display_name`, `password_hash`, `status`, `created_at`, `last_login_at`.
- `workspace_memberships`: `workspace_id`, `user_id`, `role`, `status`, `invited_by`, `created_at`, `updated_at`, contrainte unique workspace/utilisateur.
- `workspace_invitations`: `id`, `workspace_id`, `email_normalized`, `role`, `token_hash`, `expires_at`, `accepted_at`, `created_by`.
- `workspace_sessions`: `id`, `workspace_id`, `user_id`, `installation_hash`, `token_hash`, `expires_at`, `revoked_at`, `last_seen_at`.
- `workspace_audit_log`: `id`, `workspace_id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `metadata_json`, `created_at`.
- `workspace_snapshots`: `workspace_id`, `resource`, `revision`, `payload`, `updated_by`, `updated_at`, clé primaire workspace/resource.

Toutes les tables doivent utiliser des clés étrangères, index et contraintes adaptés. Les secrets d'invitation et de session ne sont stockés qu'en empreintes. Aucun mot de passe en clair, aucun secret Worker dans le navigateur.

## 6. API Worker — routes réellement ajoutées dans la PR AppForge #60

La PR AppForge #60 ajoute une première version runtime sur une branche dédiée. Elle n'est pas fusionnée ni déployée en production à la date de cette mise à jour.

Routes présentes dans le code de cette PR :

- `POST /v1/workspace/bootstrap` : création initiale contrôlée du workspace à partir d'une licence et d'une installation autorisées.
- `POST /v1/workspace/login` : connexion nominative.
- `POST /v1/workspace/invitations` : création d'une invitation par un propriétaire ou administrateur, avec réservation d'un siège.
- `POST /v1/workspace/invitations/accept` : acceptation d'une invitation à usage unique.
- `GET /v1/workspace/me` : identité, workspace et rôle.
- `POST /v1/workspace/logout` : révocation de la session courante.
- `GET /v1/workspace/users` : liste des utilisateurs pour owner/admin.
- `PATCH /v1/workspace/users/{id}` : modification du rôle ou de l'état ; les sessions de l'utilisateur sont révoquées.
- `GET /v1/workspace/audit` : consultation paginée du journal (limite maximale 100 événements).
- `GET/PUT /v1/workspace/snapshot?resource=...` : lecture/écriture avec révision optimiste.

Sécurité déjà présente dans la PR #60 : PBKDF2-SHA-256 (210 000 itérations) avec sel individuel, empreintes SHA-256 des jetons de session et d'invitation, limitation persistante des tentatives de connexion, contrôle des politiques produit/licence, isolation par workspace et vérification du rôle côté Worker.

Limites restant à traiter avant mise en production :

- route dédiée de révocation d'une session ou de toutes les sessions ;
- transfert contrôlé de propriété ;
- tests d'isolation inter-workspaces, de révocation, d'expiration, de concurrence et de quotas sous charge ;
- intégration et livraison sécurisée des invitations par e-mail ;
- contrôle de taille et stratégie de découpage des données CPV volumineuses ;
- mécanisme client de file offline, reprise et résolution explicite des conflits.

Les chemins d'API ci-dessus remplacent les chemins conceptuels initiaux `/users/invite` et `/users/accept`. Ne pas considérer la PR #60 comme opérationnelle en production tant que revue, fusion, migration distante et déploiement approuvé ne sont pas achevés.

## 7. Synchronisation et conflits

- Une seule source de vérité serveur par workspace.
- Révisions monotones par ressource et écriture conditionnelle (`expectedRevision`).
- Une réponse de conflit retourne la révision serveur et ne doit jamais écraser silencieusement les données distantes.
- File locale des opérations en attente, identifiants d'opération idempotents, reprise après coupure réseau.
- Pour les premières versions, préférer un modèle snapshot par domaine métier avec verrouillage optimiste et résolution explicite des conflits. Ne pas prétendre offrir une fusion CRDT.
- Les changements d'utilisateurs et de permissions sont immédiatement revérifiés côté serveur.

## 8. Migration et compatibilité

1. Sauvegarder l'état local CPV avant toute activation Cloud.
2. Créer ou rattacher le workspace à la licence active.
3. Importer les données locales dans un snapshot initial avec aperçu et confirmation.
4. Ne jamais remplacer silencieusement un workspace distant existant.
5. Conserver un mode local autonome si la collaboration n'est pas activée pour le produit.
6. Prévoir export JSON de secours et restauration contrôlée.

## 9. Sécurité et critères de recette

- Hachage des mots de passe avec un KDF adapté (Argon2id ou PBKDF2 selon les capacités Worker disponibles), sel unique et paramètres versionnés.
- Jetons courts, rotation/révocation, protection contre rejeu des invitations, limitation de débit et messages d'authentification non révélateurs.
- Autorisation serveur sur chaque lecture/écriture ; isolation stricte par workspace.
- Tests négatifs : licence inactive, produit désactivé, collaboration désactivée, quota utilisateurs atteint, invitation expirée/réutilisée, membre suspendu, session révoquée, rôle lecteur en écriture, accès inter-workspace, révision obsolète.
- Tests multi-appareils et multi-utilisateurs : deux comptes différents dans le même workspace, appareils distincts, modifications concurrentes, offline/online, reprise et audit.
- Aucun déploiement Worker en production avant migration testée, suite CI verte, revue sécurité et validation explicite du déploiement.

## 10. Ordre d'exécution

1. Implémenter le schéma D1 et les tests de migration.
2. Implémenter les services d'identité, invitations, sessions et permissions dans le Worker V3.
3. Implémenter le stockage workspace et la concurrence des snapshots.
4. Ajouter les tests d'intégration multi-utilisateurs et les tests d'isolation.
5. Intégrer CPV au Worker V3 sans supprimer les fonctionnalités locales existantes.
6. Ajouter l'interface utilisateurs/rôles/invitations et les indicateurs de synchronisation.
7. Livrer HTML + source + APK API29 Release signé, puis archiver les artefacts dans Dropbox.

**État à ce commit :** documentation de conception uniquement. Aucun compte utilisateur, endpoint collaboratif ou déploiement de production n'est déclaré opérationnel.
