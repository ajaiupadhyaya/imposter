# Imposter Web App

Web version of the Imposter party game built with React + TypeScript + Firebase.

## 1) Configure Firebase Web App

Create a Web App in your Firebase project, then copy env values into `web/.env`:

```bash
cp .env.example .env
```

Fill:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## 2) Run locally

```bash
cd web
npm install
npm run dev
```

Open the local URL printed by Vite.

## 3) Build for production

```bash
npm run build
```

Output is in `web/dist`.

## 4) Deploy options (no Apple developer fee)

### Option A: Firebase Hosting (recommended)

```bash
cd web
npm run build
firebase init hosting
# choose your Firebase project
# set public directory: dist
# configure as single-page app: Yes
firebase deploy --only hosting
```

### Option B: Vercel or Netlify

- Import this repo
- Set root directory to `web`
- Set build command: `npm run build`
- Set output directory: `dist`
- Add same `VITE_FIREBASE_*` env vars in project settings

## Notes

- App uses Firestore + Cloud Functions from `../firebase`.
- Anonymous Auth must be enabled in Firebase Auth.
- Session expiry depends on Firestore TTL policy for `expiresAt`.
