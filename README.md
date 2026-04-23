# Imposter Game (Code-First Scaffold)

This repository contains:

- iOS SwiftUI scaffold in `ImposterGame/`
- Web app scaffold in `web/`
- Shared backend setup in `firebase/` (Firestore rules + Cloud Functions)

## What Is Included

- SwiftUI app structure under `ImposterGame/`:
  - `App/`, `Models/`, `ViewModels/`, `Views/`, `Services/`, `Resources/`, `Utilities/`
- 10 screen equivalents:
  - Home, host QR/lobby, scanner, name entry, waiting lobby, secret word, clue round, voting, results
- Firestore-backed realtime listeners for sessions, players, and per-player private roles
- Cloud Functions (TypeScript) under `firebase/functions/`:
  - `startGameRound` for secure role + word assignment
  - `finalizeVotes` for secure result reveal
  - `resetRound` for play again flow
  - host auto-promotion triggers on disconnect/delete
- Firestore security rules at `firebase/firestore.rules`
- `wordPairs.json` with 56 pairs across 4 categories

## Web App Setup

Use `web/README.md` for full web setup and deployment instructions.

## Xcode Setup

1. Create a new iOS App project in Xcode (`iOS 16+`, SwiftUI, Swift).
2. Copy the `ImposterGame/` folder contents into your app target.
3. Add `ImposterGame/Resources/wordPairs.json` to the app target's **Copy Bundle Resources**.
4. Add Firebase with Swift Package Manager:
   - `FirebaseAuth`
   - `FirebaseFirestore`
   - `FirebaseFirestoreSwift`
   - `FirebaseFunctions`
   - `FirebaseCore`
5. Add camera usage key in `Info.plist`:
   - `Privacy - Camera Usage Description` with a short reason.
6. Add your `GoogleService-Info.plist` to the app target.

## Firebase Setup

1. Create Firebase project and iOS app registration.
2. Enable Anonymous Auth.
3. Create Firestore database.
4. From `firebase/`:
   - `firebase deploy --only firestore:rules`
5. From `firebase/functions/`:
   - `npm install`
   - `npm run build`
   - `firebase deploy --only functions`

## Notes

- QR payload currently encodes only `sessionId`.
- Session TTL is represented with `expiresAt` field; configure Firestore TTL policy for that field.
- Results view relies on `revealedImposterId` set by `finalizeVotes`.
