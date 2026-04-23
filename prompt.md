Here's a comprehensive prompt you can give your coding agent:
Build: The Imposter Party Game — iOS App
Overview

Build a real-time multiplayer iOS party game where players join a shared session by scanning a QR code displayed on a TV/screen, submit their name, and play a social deduction word game. Most players receive a secret word; one player (the Imposter) receives a different word or is simply labeled "Imposter." Players give one-word clues, then vote to identify the Imposter.
Tech Stack Requirements

    Frontend: Swift / SwiftUI (iOS 16+)
    Backend/Realtime: Firebase Realtime Database or Firestore + Firebase Auth (anonymous auth)
    QR Code Generation: Native CoreImage CIFilter (CIQRCodeGenerator)
    QR Code Scanning: AVFoundation camera-based scanner
    State Management: Combine or @StateObject / @ObservedObject pattern

Architecture
Session Lifecycle

Host creates session → QR code displayed on TV
→ Players scan & join → Lobby shows live player list
→ Host starts game → Words assigned
→ Clue rounds → Voting phase
→ Results revealed → Play again or end

Firebase Data Model

sessions/
  {sessionId}/
    hostId: String
    status: "lobby" | "playing" | "voting" | "results"
    word: String           // the real word (hidden from imposter)
    imposterWord: String   // what imposter sees (or "Imposter")
    currentRound: Int
    createdAt: Timestamp
    
    players/
      {playerId}/
        name: String
        isHost: Boolean
        role: "player" | "imposter"  // never exposed client-side until reveal
        clue: String | null
        vote: String | null          // playerId they voted for
        isEliminated: Boolean
        joinedAt: Timestamp

Screen-by-Screen Breakdown
1. Home Screen

    Two buttons: "Host Game" and "Join Game"
    Clean, party-friendly UI with bold typography and vibrant colors

2. Host Flow — QR Code Screen

    Generate a unique sessionId (UUID), write it to Firebase
    Display a large QR code (encode the sessionId or a deep link like imposter://join/{sessionId})
    Show a live-updating list of players as they join (Firebase listener)
    Show a "Start Game" button — enabled only when playerCount >= 3
    Host can also tap "Kick Player" by long-pressing a name

3. Join Flow — QR Scanner Screen

    Open camera with AVFoundation, scan QR code
    On successful scan, extract sessionId
    Navigate to Name Entry Screen

4. Name Entry Screen

    Single text field: "What's your name?"
    Validate: non-empty, max 16 characters, no duplicates in session
    On submit, write player record to Firebase under sessions/{sessionId}/players/{deviceId}
    Navigate to Waiting Lobby

5. Waiting Lobby (non-host players)

    Show "Waiting for host to start…" with animated indicator
    Show list of all joined players (live-updating)
    Listen for session.status to change to "playing" → auto-navigate

6. Game Start Logic (Host triggers)

    On "Start Game" tap:
        Fetch a random word pair from a local bundled JSON word bank (e.g. { "word": "Pizza", "imposterWord": "Pasta" } or { "word": "Pizza", "imposterWord": "Imposter" })
        Randomly assign one player as the Imposter
        Write role to each player's record
        Set session.status = "playing"
        Set session.word and session.imposterWord

7. Secret Word Screen (per player)

    Each player sees their own word based on their role:
        Regular players: "Your word is: [WORD]"
        Imposter: "Your word is: [IMPOSTER WORD]" or "You are the Imposter!"
    Large "I've seen my word — hide it" button to dismiss/blur the word
    Countdown timer (e.g. 10 seconds) before word auto-hides
    DO NOT expose role assignments to other players via the client

8. Clue Round Screen

    Display the ordered player list (randomized turn order set at game start)
    Highlight whose turn it is
    When it's your turn: show a text input for your one-word clue, submit button
    When it's not your turn: show submitted clues as a growing list with player names
    All clues visible to everyone once submitted
    Host (or auto-logic) advances turns; after all players submit, move to voting

9. Voting Screen

    Show all players + their submitted clues
    Each player selects one player to vote as the Imposter (cannot vote for yourself)
    Live vote count visible after you vote (or hide until all votes in — configurable)
    Once all players have voted, auto-advance to Results

10. Results Screen

    Reveal who the Imposter was and their word
    Show vote tally
    Win condition logic:
        Imposter wins if they were NOT voted out (did not receive majority votes)
        Players win if Imposter received the most votes
    Show outcome: "The Imposter wins! 🎭" or "The group found the Imposter! 🎉"
    Two buttons: "Play Again" (resets round, keeps players) and "End Game" (clears session)

Word Bank

    Bundle a local wordPairs.json file with at least 50 word pairs, for example:

json

[
  { "word": "Pizza", "imposterWord": "Pasta" },
  { "word": "Beach", "imposterWord": "Pool" },
  { "word": "Dog", "imposterWord": "Cat" },
  { "word": "Superman", "imposterWord": "Batman" },
  { "word": "Guitar", "imposterWord": "Violin" }
]

    Add a category system (Food, Places, Animals, Pop Culture) and allow host to select a category before starting

Security & Edge Cases to Handle

    Player disconnects mid-game: If a player's connection drops, mark them as disconnected and skip their turn; do not crash the session
    Host disconnects: Promote the next player in the list to host automatically
    Duplicate names: Reject on the name entry screen with an inline error
    Session expiry: Auto-delete sessions older than 2 hours using Firebase TTL or a Cloud Function
    Prevent word leaking: Never send session.word or session.imposterWord to clients directly — use a Firebase Cloud Function to privately assign roles and words, writing only each player's own word to a private subcollection: sessions/{sessionId}/privateRoles/{playerId}/word
    Minimum players: Enforce minimum of 3 players before game can start
    Late joiners: Lock session once status = "playing"; show "Game in progress" message

UI/UX Guidelines

    Dark theme with vibrant accent colors (deep purple, electric blue, neon green for accents)
    Use SF Symbols for icons throughout
    Large, thumb-friendly buttons (minimum 44pt tap targets)
    Haptic feedback on key interactions (joining, submitting clue, voting)
    Smooth transitions between game phases using withAnimation and matched geometry effects
    The QR code screen should be designed to be readable from across a room on a TV — oversized QR, large session code shown as text fallback (e.g. "Or enter code: AB12XY")

Project Structure

ImposterGame/
├── App/
│   └── ImposterGameApp.swift
├── Models/
│   ├── Session.swift
│   ├── Player.swift
│   └── WordPair.swift
├── ViewModels/
│   ├── SessionViewModel.swift
│   ├── LobbyViewModel.swift
│   └── GameViewModel.swift
├── Views/
│   ├── HomeView.swift
│   ├── QRCodeView.swift
│   ├── QRScannerView.swift
│   ├── NameEntryView.swift
│   ├── LobbyView.swift
│   ├── SecretWordView.swift
│   ├── ClueRoundView.swift
│   ├── VotingView.swift
│   └── ResultsView.swift
├── Services/
│   ├── FirebaseService.swift
│   └── WordBankService.swift
├── Resources/
│   └── wordPairs.json
└── Utilities/
    └── QRCodeGenerator.swift

Deliverables Checklist

    Firebase project configured with Realtime DB rules that enforce private role access
    Full session lifecycle from creation → QR → lobby → game → results
    Cloud Function for secure role/word assignment
    Word bank JSON with 50+ pairs across 4+ categories
    All 10 screens implemented in SwiftUI
    Disconnect/reconnect handling
    Haptics, animations, and TV-optimized QR display

This should give your coding agent everything it needs to build a complete, production-quality implementation. The key architectural decision to emphasize is the Cloud Function for role assignment — that's what prevents any client from reading other players' words or roles from Firebase directly.