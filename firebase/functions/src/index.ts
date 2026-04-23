import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onDocumentDeleted, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

initializeApp();
const db = getFirestore();

type WordPair = {
  category: string;
  word: string;
  imposterWord: string;
};

const wordPairs: WordPair[] = [
  { category: "Food", word: "Pizza", imposterWord: "Pasta" },
  { category: "Food", word: "Burger", imposterWord: "Sandwich" },
  { category: "Food", word: "Sushi", imposterWord: "Ramen" },
  { category: "Food", word: "Taco", imposterWord: "Burrito" },
  { category: "Food", word: "Pancake", imposterWord: "Waffle" },
  { category: "Food", word: "Coffee", imposterWord: "Tea" },
  { category: "Food", word: "Cupcake", imposterWord: "Muffin" },
  { category: "Food", word: "Fries", imposterWord: "Onion Rings" },
  { category: "Food", word: "Ice Cream", imposterWord: "Frozen Yogurt" },
  { category: "Food", word: "Donut", imposterWord: "Bagel" },
  { category: "Places", word: "Beach", imposterWord: "Pool" },
  { category: "Places", word: "Airport", imposterWord: "Train Station" },
  { category: "Places", word: "Library", imposterWord: "Bookstore" },
  { category: "Places", word: "Museum", imposterWord: "Gallery" },
  { category: "Places", word: "Hospital", imposterWord: "Clinic" },
  { category: "Places", word: "Park", imposterWord: "Playground" },
  { category: "Places", word: "Cinema", imposterWord: "Theater" },
  { category: "Places", word: "Gym", imposterWord: "Stadium" },
  { category: "Places", word: "Hotel", imposterWord: "Hostel" },
  { category: "Places", word: "School", imposterWord: "University" },
  { category: "Animals", word: "Dog", imposterWord: "Cat" },
  { category: "Animals", word: "Lion", imposterWord: "Tiger" },
  { category: "Animals", word: "Shark", imposterWord: "Dolphin" },
  { category: "Animals", word: "Rabbit", imposterWord: "Hare" },
  { category: "Animals", word: "Horse", imposterWord: "Donkey" },
  { category: "Animals", word: "Eagle", imposterWord: "Hawk" },
  { category: "Animals", word: "Frog", imposterWord: "Toad" },
  { category: "Animals", word: "Whale", imposterWord: "Seal" },
  { category: "Animals", word: "Snake", imposterWord: "Lizard" },
  { category: "Animals", word: "Penguin", imposterWord: "Puffin" },
  { category: "Pop Culture", word: "Superman", imposterWord: "Batman" },
  { category: "Pop Culture", word: "Mario", imposterWord: "Luigi" },
  { category: "Pop Culture", word: "Spotify", imposterWord: "Apple Music" },
  { category: "Pop Culture", word: "Netflix", imposterWord: "Disney Plus" },
  { category: "Pop Culture", word: "iPhone", imposterWord: "Android" },
  { category: "Pop Culture", word: "TikTok", imposterWord: "Instagram" },
  { category: "Pop Culture", word: "YouTube", imposterWord: "Twitch" },
  { category: "Pop Culture", word: "Pokemon", imposterWord: "Digimon" },
  { category: "Pop Culture", word: "Star Wars", imposterWord: "Star Trek" },
  { category: "Pop Culture", word: "Guitar", imposterWord: "Violin" }
];

function random<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffled<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

export const startGameRound = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be signed in.");
  }
  const sessionId = request.data?.sessionId as string | undefined;
  if (!sessionId) {
    throw new HttpsError("invalid-argument", "Missing sessionId.");
  }

  const sessionRef = db.collection("sessions").doc(sessionId);
  const playerSnap = await sessionRef.collection("players").get();
  const players = playerSnap.docs;
  if (players.length < 3) {
    throw new HttpsError("failed-precondition", "Need at least 3 players.");
  }

  const sessionDoc = await sessionRef.get();
  const sessionData = sessionDoc.data();
  if (!sessionData) {
    throw new HttpsError("not-found", "Session not found.");
  }
  if (sessionData.hostId !== request.auth.uid) {
    throw new HttpsError("permission-denied", "Only host can start.");
  }

  const category = (sessionData.selectedCategory as string | undefined) ?? "";
  const pool = category.length > 0 ? wordPairs.filter((w) => w.category === category) : wordPairs;
  if (pool.length === 0) {
    throw new HttpsError("failed-precondition", "No words in selected category.");
  }

  const pair = random(pool);
  const imposterPlayer = random(players);
  const turnOrder = shuffled(players.map((p) => p.id));

  const batch = db.batch();
  for (const player of players) {
    batch.update(player.ref, { clue: null, vote: null, isEliminated: false });
    const isImposter = player.id === imposterPlayer.id;
    const privateRoleRef = sessionRef.collection("privateRoles").doc(player.id);
    batch.set(privateRoleRef, {
      word: isImposter ? pair.imposterWord : pair.word,
      isImposter,
      updatedAt: Timestamp.now()
    });
  }

  batch.update(sessionRef, {
    status: "playing",
    turnOrder,
    currentTurnIndex: 0,
    revealedImposterId: null,
    revealedImposterWord: null,
    resultWinner: null,
    resultReason: null,
    resultImposterVoteCount: null,
    resultTopVoteCount: null,
    resultTotalVotes: null,
    resultTopVotedPlayerIds: []
  });
  await batch.commit();
  return { ok: true };
});

export const resetRound = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be signed in.");
  }
  const sessionId = request.data?.sessionId as string | undefined;
  if (!sessionId) {
    throw new HttpsError("invalid-argument", "Missing sessionId.");
  }

  const sessionRef = db.collection("sessions").doc(sessionId);
  const sessionDoc = await sessionRef.get();
  const sessionData = sessionDoc.data();
  if (!sessionData) {
    throw new HttpsError("not-found", "Session not found.");
  }
  if (sessionData.hostId !== request.auth.uid) {
    throw new HttpsError("permission-denied", "Only host can reset.");
  }

  await sessionRef.update({
    status: "lobby",
    currentRound: (sessionData.currentRound ?? 1) + 1,
    currentTurnIndex: 0,
    turnOrder: [],
    revealedImposterId: null,
    revealedImposterWord: null,
    resultWinner: null,
    resultReason: null,
    resultImposterVoteCount: null,
    resultTopVoteCount: null,
    resultTotalVotes: null,
    resultTopVotedPlayerIds: []
  });
  return { ok: true };
});

export const finalizeVotes = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be signed in.");
  }
  const sessionId = request.data?.sessionId as string | undefined;
  if (!sessionId) {
    throw new HttpsError("invalid-argument", "Missing sessionId.");
  }

  const sessionRef = db.collection("sessions").doc(sessionId);
  const playerSnap = await sessionRef.collection("players").get();
  const players = playerSnap.docs;
  const activePlayers = players.filter((p) => !p.data().isEliminated);
  const everyoneVoted = activePlayers.every((p) => typeof p.data().vote === "string" && p.data().vote.length > 0);
  if (!everyoneVoted) {
    throw new HttpsError("failed-precondition", "Not all players have voted.");
  }

  const roleSnap = await sessionRef.collection("privateRoles").where("isImposter", "==", true).limit(1).get();
  const imposter = roleSnap.docs[0];
  if (!imposter) {
    throw new HttpsError("failed-precondition", "Imposter role missing.");
  }

  const voteTally: Record<string, number> = {};
  for (const player of activePlayers) {
    const target = player.data().vote as string;
    voteTally[target] = (voteTally[target] ?? 0) + 1;
  }

  const tallyEntries = Object.entries(voteTally);
  if (tallyEntries.length === 0) {
    throw new HttpsError("failed-precondition", "No votes submitted.");
  }

  const topVoteCount = Math.max(...tallyEntries.map(([, count]) => count));
  const topVotedPlayerIds = tallyEntries
    .filter(([, count]) => count === topVoteCount)
    .map(([playerId]) => playerId);
  const isTieForTop = topVotedPlayerIds.length > 1;

  const imposterVoteCount = voteTally[imposter.id] ?? 0;
  const totalVotes = activePlayers.length;
  const imposterHasMostVotes = !isTieForTop && topVotedPlayerIds[0] === imposter.id;
  const imposterHasMajority = imposterVoteCount > totalVotes / 2;
  const playersWin = imposterHasMostVotes;

  let resultReason: string;
  if (playersWin) {
    resultReason = imposterHasMajority
      ? "Imposter received a strict majority of votes."
      : "Imposter received the most votes."
  } else if (isTieForTop && topVotedPlayerIds.includes(imposter.id)) {
    resultReason = "Imposter tied for most votes and survives."
  } else if (isTieForTop) {
    resultReason = "Tie for most votes did not include the imposter."
  } else {
    resultReason = "Imposter did not receive the most votes."
  }

  await sessionRef.update({
    status: "results",
    revealedImposterId: imposter.id,
    revealedImposterWord: imposter.data().word,
    resultWinner: playersWin ? "players" : "imposter",
    resultReason,
    resultImposterVoteCount: imposterVoteCount,
    resultTopVoteCount: topVoteCount,
    resultTotalVotes: totalVotes,
    resultTopVotedPlayerIds: topVotedPlayerIds
  });

  return {
    ok: true,
    imposterId: imposter.id,
    winner: playersWin ? "players" : "imposter",
    reason: resultReason,
    imposterVoteCount,
    topVoteCount,
    totalVotes,
    topVotedPlayerIds
  };
});

export const maybePromoteHostOnDisconnect = onDocumentUpdated(
  "sessions/{sessionId}/players/{playerId}",
  async (event) => {
    const after = event.data?.after.data();
    const before = event.data?.before.data();
    if (!after || !before) return;
    if (before.isConnected === after.isConnected) return;

    const sessionRef = db.collection("sessions").doc(event.params.sessionId);
    const sessionDoc = await sessionRef.get();
    const session = sessionDoc.data();
    if (!session) return;

    if (session.hostId !== event.params.playerId || after.isConnected) return;

    const playersSnap = await sessionRef.collection("players").orderBy("joinedAt").get();
    const nextHost = playersSnap.docs.find((p) => p.id !== event.params.playerId && p.data().isConnected);
    if (!nextHost) return;

    const batch = db.batch();
    batch.update(sessionRef, { hostId: nextHost.id });
    batch.update(nextHost.ref, { isHost: true });
    batch.update(sessionRef.collection("players").doc(event.params.playerId), { isHost: false });
    await batch.commit();
  }
);

export const maybePromoteHostOnDelete = onDocumentDeleted(
  "sessions/{sessionId}/players/{playerId}",
  async (event) => {
    const sessionRef = db.collection("sessions").doc(event.params.sessionId);
    const sessionDoc = await sessionRef.get();
    const session = sessionDoc.data();
    if (!session) return;
    if (session.hostId !== event.params.playerId) return;

    const playersSnap = await sessionRef.collection("players").orderBy("joinedAt").get();
    const nextHost = playersSnap.docs[0];
    if (!nextHost) return;

    const batch = db.batch();
    batch.update(sessionRef, { hostId: nextHost.id });
    batch.update(nextHost.ref, { isHost: true });
    await batch.commit();
  }
);

