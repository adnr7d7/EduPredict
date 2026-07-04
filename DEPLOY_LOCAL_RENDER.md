# Guide de Déploiement & Lancement Local — EduPredict

Ce document contient les instructions étape par étape pour exécuter l'application en local et la déployer gratuitement sur la plateforme **Render**.

---

## 🚀 1. Lancement en Local (Développement)

Pour faire fonctionner l'application sur votre propre ordinateur, suivez ces étapes simples :

### Prérequis
* **Node.js** (version 18 ou supérieure recommandée)
* **npm** (installé automatiquement avec Node.js)

### Étapes d'installation
1. **Extraire les fichiers** du projet (ou cloner le dépôt git).
2. Ouvrez un terminal dans le dossier racine du projet.
3. Installez l'ensemble des dépendances nécessaires en exécutant :
   ```bash
   npm install
   ```

### Lancement du serveur de développement
Pour lancer le projet en mode développement avec rechargement automatique à chaque modification :
```bash
npm run dev
```
Une fois la commande lancée, l'application sera disponible dans votre navigateur à l'adresse suivante :
* **http://localhost:3000** (ou le port indiqué dans la console)

### Compilation pour la production
Pour générer les fichiers statiques finaux optimisés pour la production (fichiers HTML, CSS et JS minifiés) :
```bash
npm run build
```
Les fichiers générés se trouveront dans le dossier `/dist`.

Pour tester localement la version de production compilée :
```bash
npm run preview
```

---

## ☁️ 2. Déploiement sur Render (Gratuit)

L'application **EduPredict** étant une application monopage (SPA) construite avec React et Vite, elle peut être hébergée gratuitement et de façon permanente sur **Render** en tant que **Static Site**.

### Étape 1 : Publier le code sur GitHub
1. Créez un nouveau dépôt (repository) sur votre compte [GitHub](https://github.com) (ex: `edupredict-app`).
2. Initialisez git dans votre dossier de projet local s'il ne l'est pas déjà :
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
3. Associez votre dépôt GitHub et poussez votre code :
   ```bash
   git remote add origin https://github.com/VOTRE_NOM_UTILISATEUR/VOTRE_DEPOT.git
   git branch -M main
   git push -u origin main
   ```

### Étape 2 : Configurer Render
1. Créez un compte gratuit ou connectez-vous sur [Render.com](https://render.com).
2. Sur votre tableau de bord Render, cliquez sur le bouton **New +** puis sélectionnez **Static Site**.
3. Connectez votre compte GitHub et sélectionnez le dépôt de votre projet (`edupredict-app`).
4. Remplissez les paramètres de configuration comme suit :
   * **Name** : `edupredict` (ou le nom de votre choix)
   * **Region** : Choisissez la région la plus proche de vous (ex: *Frankfurt* ou *Oregon*)
   * **Branch** : `main`
   * **Build Command** : `npm run build`
   * **Publish Directory** : `dist`
5. Cliquez sur le bouton vert **Create Static Site**.

### Étape 3 : Gestion du routage (Redirection SPA)
Pour éviter les erreurs "Page Not Found (404)" lors du rafraîchissement des pages secondaires de votre application sur Render :
1. Dans le menu de gauche de votre site sur Render, allez dans **Redirects/Rewrites**.
2. Cliquez sur **Add Rule**.
3. Remplissez les champs comme suit :
   * **Source** : `/*`
   * **Destination** : `/index.html`
   * **Action** : `Rewrite`
4. Enregistrez les modifications.

Render va compiler automatiquement votre projet et vous attribuer une URL publique gratuite (du type `https://edupredict.onrender.com`). À chaque fois que vous ferez un `git push` sur GitHub, Render mettra automatiquement à jour l'application en ligne !
