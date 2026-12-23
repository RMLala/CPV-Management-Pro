---
description: Préférences de communication en français et guide du dépôt CPV-Management-Pro
---

# Instructions pour l’assistant (CPV-Management-Pro)

## Préférences de l’utilisateur (à respecter toujours)

- **Langue** : toujours répondre en **français** (messages, explications, résumés, questions).
- **Accompagnement débutant** : l’utilisateur est débutant. Utiliser un langage simple, clair et sans jargon inutile. Guider **étape par étape** avec des actions concrètes (par exemple : quoi vérifier, quel bouton cliquer sur GitHub, et ce qui va se passer ensuite).
- **Transparence** : ne jamais pousser directement sur `main` ni lancer d’action sensible sur GitHub sans l’accord de l’utilisateur ; passer par une branche et une Pull Request (PR).

## Fonctionnement du projet

- **Source métier unique** : `CPV Management Pro.html` (utilisé à la fois pour la version web et l’enveloppe Android Capacitor 6.2.0).
- **Préparation web** : `npm run prepare:web` (copie vers `www/index.html` et vérifie les marqueurs `CPV-MANAGEMENT-PRO` et `cpvViewerRestoreSharedData`).
- **Tests de validation** : `node --test tests/cpv-validation.mjs` (syntaxe JS embarquée, contrats AppForge V3, protection du rôle `Viewer`, non-persistance des jetons Cloud courts, configuration Capacitor API29).
- **Build Android API29+** (Java 17 requis pour Gradle 8.2.1 ; `minSdkVersion = 29`, `compileSdkVersion = 34`, `targetSdkVersion = 34`) :
  - `npx cap add android` (la première fois) ou `npx cap sync android`
  - `node scripts/prepare-android.mjs`
  - `cd android && ./gradlew --no-daemon assembleDebug` (ou `assembleRelease`, qui sera non signé en local).
- **Signature de production** : les secrets (`KEYSTORE_BASE64`, `KEY_ALIAS`, `KEYSTORE_PASSWORD`, `KEY_PASSWORD`) sont **uniquement dans GitHub Actions**. Ne jamais inventer ni commiter de keystore. L’APK release signé et le test émulateur (`launch-smoke`) dans `.github/workflows/cpv-api29-release.yml` s’exécutent uniquement après fusion/push sur `main`.
- **Fichiers générés** : ce dépôt n’a pas encore de `.gitignore` ; éviter `git add .` afin de ne pas ajouter par erreur `android/`, `node_modules/`, `package-lock.json`, `www/` ou `release-output/`.
