# CPV-Management-Pro

Application de gestion pour le Centre Parole Vivante : réunions des responsables (samedi et dimanche), ordre du jour, événements, projets avec sous-projets, activités et tâches, membres, annonces de fin de culte, calendrier et tableaux.

## Version actuelle : 1.0.1

Fichiers prévus dans ce dépôt :

- `CPV Management Pro.html` : l'application complète (un seul fichier, à ouvrir dans un navigateur ou à publier).
- `icones/icone-B-monogramme-or.png` : icône retenue (monogramme CPV, or sur bordeaux).
- `icones/icone-A-logo-sur-creme.png` et `icones/icone-C-medaillon-sombre.png` : autres variantes d'icône.

## Ajouter les fichiers

Dans GitHub : bouton **Add file** > **Upload files**, puis déposer `cpv-management-pro.html` et le dossier `icones`, et valider le commit.

## Publier une release

Dans GitHub : **Releases** > **Draft a new release**, créer un tag (par exemple `v0.8.0`), donner un titre et joindre `cpv-management-pro.html`.

## Android API29 (1.0.1)

- Wrapper Android basé sur Capacitor 6.2.0 ; le HTML reste la source métier unique.
- `minSdkVersion` 29, `compileSdkVersion` 34, Java 17.
- La release signée est construite par GitHub Actions avec les secrets de signature ; aucun keystore n'est versionné.
- Le workflow vérifie la signature APK et tente un lancement sur émulateur API29.

## Collaboration Cloud V3 (1.0.1)

- Une licence CPV pour un workspace d’organisation et plusieurs comptes nominatifs.
- Activation par le Worker AppForge V3, création initiale du workspace, connexion, acceptation d’invitation, gestion des rôles et synchronisation manuelle par domaine métier.
- Les données métier restent locales hors connexion. Les conflits de révision ne sont pas écrasés silencieusement ; l’utilisateur choisit explicitement la version à conserver.
- Le produit `CPV-MANAGEMENT-PRO` doit être enregistré et sa politique `cloud_enabled`, `collaboration_enabled`, `workspace_enabled` activée côté administration V3. La collaboration reste désactivée par défaut pour les autres applications.
- Les invitations retournent un jeton à usage unique à transmettre par un canal privé ; l’envoi e-mail automatique n’est pas encore intégré.
- Le rôle Viewer est appliqué côté client à toutes les écritures métier locales : les changements partagés non autorisés sont annulés, et l'import/restauration locale ainsi que le mode admin sont bloqués.
- Les préférences locales de l'utilisateur (ex. thème et PIN) restent distinctes des données métier partagées.
- La validation CI couvre le HTML et les contrats de rôle ; elle ne remplace pas le test réel sur deux appareils.

## Historique

- 0.8.0 : annonces (mise en forme, jours libres, liens multiples), réunions (ordre du jour simple, kanban, regroupement), projets (planning, suivi), profils (connexion, droits), graphiques modifiables.
- 0.7.0 : annonces avec période, lecture en culte, réunions avec projets à traiter.
- 0.6.0 : projets en arbre (sous-projets, activités, tâches), navigation, réglages repliables.
- 0.5.0 : photos de couverture, rappels, recherche globale, import et export Excel.
- 0.1.0 à 0.4.0 : structure initiale, mode chaire, calendrier, thèmes.
