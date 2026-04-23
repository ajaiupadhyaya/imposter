# Imposter Web App

Web version of the Imposter party game built with React + TypeScript + Firebase.

## Fast path (copy/paste)

Run these commands in order:

```bash
# 0) install Firebase CLI once (if needed)
npm install -g firebase-tools
firebase login

# 1) backend deploy (rules + functions)
cd firebase/functions
npm install
npm run build
cd ..
firebase deploy --only firestore:rules,functions

# 2) web app setup
cd ../web
cp .env.example .env
# fill .env with Firebase Web App config values
npm install
npm run preflight
npm run dev
```

Then open the local URL from Vite and test with two browser windows/devices.

## Required Firebase console setup

1. Create/select a Firebase project.
2. Enable **Authentication > Anonymous** sign-in.
3. Create **Firestore** database.
4. Register a **Web app** in project settings and copy config into `web/.env`.
5. (Recommended) Configure Firestore TTL policy using `expiresAt` field.

## Local testing checklist

- Host joins and sees session ID + QR.
- Second player joins by session code.
- Start game requires 3+ players.
- Private word is shown per player.
- Clue turn order progresses.
- Voting resolves to results (with winner reason).
- Play again and end game both work.

## Deploy web to Firebase Hosting

From `web/`:

```bash
npm run deploy:firebase
```

`npm run deploy:firebase` runs:
1) env preflight checks, 2) production build, 3) hosting deploy.

## Important: Firebase plan requirement

- This project uses Cloud Functions for secure role assignment and vote finalization.
- Deploying functions requires Firebase **Blaze** plan (pay-as-you-go).
- If you stay on Spark (free), functions deploy will fail with the exact error you saw.

## Optional: deploy to Vercel/Netlify

- Root directory: `web`
- Build command: `npm run build`
- Output directory: `dist`
- Add all `VITE_FIREBASE_*` vars in project settings
