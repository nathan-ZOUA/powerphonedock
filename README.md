# PowerPhoneDock — Supervision Temps Réel du Projet SolarDock

Application web SaaS 100 % responsive (mobile & PC) destinée à superviser l'équipe de **11 membres** et les **61 tâches** du projet **SolarDock** (borne solaire connectée de 15 casiers, période du `07/11/2026` au `05/02/2027`, semaines `S1` à `S13`, jalons `J1` à `J5`).

---

## Stack technique

- **React 18 + Vite 6**
- **Tailwind CSS 3** (Mode Clair / Mode Sombre persistant sans flash initial, typographie `Inter Variable`)
- **Recharts** (double courbe d'évolution Théorique vs Réelle avec repères de jalons et semaine courante)
- **Lucide React** (icônes vectorielles exclusivement)
- **Firebase 11** (Firestore temps réel + Authentification Anonyme) avec **bascule automatique sans erreur en mode session locale** (`localStorage` synchronisé inter-onglets) si aucune clé Firebase n'est renseignée.

---

## Démarrage rapide en local

```bash
cd powerphonedock
npm install
npm run dev
```

Puis ouvrez l'URL locale affichée par Vite (par défaut `http://localhost:5173`).

Pour compiler la version de production :

```bash
npm run build
npm run preview
```

---

## Accès et sécurité (Codes PIN)

- **Accès Chef de groupe (Admin — Naj)** :
  1. Sur l'écran de connexion, cliquez sur le lien discret **« Compte Admin »** en bas à droite de la carte.
  2. Saisissez le code PIN initial : **`2026`** (modifiable à tout moment dans l'onglet **Sécurité & PIN**).
- **Accès Membres (10 équipiers : Clovis à Henri)** :
  1. Un code PIN unique à 4 chiffres est généré automatiquement pour chaque membre au premier lancement.
  2. Connecté en tant que **Naj**, ouvrez l'onglet **Sécurité & PIN** pour révéler (icône œil) ou réinitialiser en temps réel le code PIN de chaque membre afin de le lui transmettre.

---

## Synchronisation temps réel Firebase (optionnel)

Sans configuration, l'application tourne immédiatement en **Session locale**. Pour activer la synchronisation temps réel multi-utilisateurs :

1. Créez un projet sur la console Firebase.
2. Activez **Authentication > Sign-in method > Anonyme**.
3. Créez une base **Cloud Firestore** et publiez les règles fournies dans `firestore.rules`.
4. Dupliquez `.env.example` en `.env` et renseignez vos clés :

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

---

## Déploiement sur Vercel

### Option 1 — Via GitHub
1. Poussez le dossier sur votre dépôt GitHub (`https://github.com/nathan-ZOUA/powerphonedock.git`).
2. Importez le projet dans Vercel (si le dépôt contient la racine complète, définissez **Root Directory** sur `powerphonedock`).
3. Ajoutez éventuellement les variables `VITE_FIREBASE_*` dans **Settings > Environment Variables**, puis cliquez sur **Deploy**.

### Option 2 — Via Vercel CLI
```bash
cd powerphonedock
npx vercel --prod
```
# powerphonedock
