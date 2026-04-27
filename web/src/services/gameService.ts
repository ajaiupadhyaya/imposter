import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "../lib/firebase";
import type { Player, PrivateRole, Session } from "../types";

const sessionCollection = collection(db, "sessions");

export function makeSessionCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}

export async function createSession(sessionId: string, hostId: string): Promise<void> {
  const sessionRef = doc(db, "sessions", sessionId);
  await setDoc(sessionRef, {
    hostId,
    status: "lobby",
    currentRound: 1,
    createdAt: serverTimestamp(),
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    turnOrder: [],
    currentTurnIndex: 0,
    selectedCategory: null,
    revealedImposterId: null,
    revealedImposterWord: null,
    resultWinner: null,
    resultReason: null,
    resultImposterVoteCount: null,
    resultTopVoteCount: null,
    resultTotalVotes: null,
    resultTopVotedPlayerIds: []
  });
}

export async function joinSession(sessionId: string, playerId: string, name: string, isHost: boolean): Promise<void> {
  const playersRef = collection(db, "sessions", sessionId, "players");
  const duplicate = await getDocs(query(playersRef, where("name", "==", name), limit(1)));
  if (!duplicate.empty) {
    throw new Error("Name already taken");
  }

  await setDoc(doc(playersRef, playerId), {
    name,
    isHost,
    isConnected: true,
    clue: null,
    vote: null,
    isEliminated: false,
    joinedAt: serverTimestamp()
  });
}

export function observeSession(sessionId: string, cb: (session: Session | null) => void): Unsubscribe {
  return onSnapshot(doc(db, "sessions", sessionId), (snapshot) => {
    if (!snapshot.exists()) {
      cb(null);
      return;
    }
    cb({ id: snapshot.id, ...(snapshot.data() as Omit<Session, "id">) });
  });
}

export function observePlayers(sessionId: string, cb: (players: Player[]) => void): Unsubscribe {
  const q = query(collection(db, "sessions", sessionId, "players"), orderBy("joinedAt"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Player, "id">) })));
  });
}

export function observePrivateRole(
  sessionId: string,
  playerId: string,
  cb: (role: PrivateRole) => void
): Unsubscribe {
  return onSnapshot(doc(db, "sessions", sessionId, "privateRoles", playerId), (snap) => {
    const data = snap.data() as PrivateRole | undefined;
    cb({
      word: data?.word ?? null,
      isImposter: data?.isImposter ?? false
    });
  });
}

export async function setCategory(sessionId: string, category: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId), {
    selectedCategory: category
  });
}

export async function startGame(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "startGameRound");
  await callable({ sessionId });
}

export async function submitProposedWord(sessionId: string, playerId: string, word: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { proposedWord: word });
}

export async function beginWordVoting(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "beginWordVoting");
  await callable({ sessionId });
}

export async function submitWordVote(sessionId: string, playerId: string, word: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { wordVote: word });
}

export async function finalizeWordVote(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "finalizeWordVote");
  await callable({ sessionId });
}

export async function submitProposedHint(sessionId: string, playerId: string, hint: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { proposedHint: hint });
}

export async function beginHintVoting(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "beginHintVoting");
  await callable({ sessionId });
}

export async function submitHintVote(sessionId: string, playerId: string, hint: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { hintVote: hint });
}

export async function finalizeHintVote(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "finalizeHintVote");
  await callable({ sessionId });
}

export async function submitClue(sessionId: string, playerId: string, clue: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { clue });
}

export async function advanceTurn(sessionId: string, currentTurnIndex: number, turnLength: number): Promise<void> {
  const nextTurn = currentTurnIndex + 1;
  if (nextTurn >= turnLength) {
    await updateDoc(doc(db, "sessions", sessionId), { status: "voting" });
    return;
  }
  await updateDoc(doc(db, "sessions", sessionId), { currentTurnIndex: nextTurn });
}

export async function submitVote(sessionId: string, playerId: string, voteTargetId: string): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { vote: voteTargetId });
}

export async function finalizeVotes(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "finalizeVotes");
  await callable({ sessionId });
}

export async function playAgain(sessionId: string): Promise<void> {
  const callable = httpsCallable(functions, "resetRound");
  await callable({ sessionId });
}

export async function kickPlayer(sessionId: string, playerId: string): Promise<void> {
  await deleteDoc(doc(db, "sessions", sessionId, "players", playerId));
}

export async function endGame(sessionId: string): Promise<void> {
  const playersSnap = await getDocs(collection(db, "sessions", sessionId, "players"));
  for (const player of playersSnap.docs) {
    await deleteDoc(player.ref);
  }
  const privateRolesSnap = await getDocs(collection(db, "sessions", sessionId, "privateRoles"));
  for (const role of privateRolesSnap.docs) {
    await deleteDoc(role.ref);
  }
  await deleteDoc(doc(db, "sessions", sessionId));
}

export async function updateConnection(sessionId: string, playerId: string, isConnected: boolean): Promise<void> {
  await updateDoc(doc(db, "sessions", sessionId, "players", playerId), { isConnected });
}

export async function listCategoriesFromWordBank(): Promise<string[]> {
  const words = await getDocs(query(collection(db, "wordPairs"), limit(500)));
  const categories = new Set<string>();
  words.docs.forEach((d) => {
    const category = d.data().category as string | undefined;
    if (category) categories.add(category);
  });
  return Array.from(categories).sort();
}

export async function seedWordBankIfEmpty(wordPairs: Array<{ category: string; word: string; imposterWord: string }>) {
  const existing = await getDocs(query(collection(db, "wordPairs"), limit(1)));
  if (!existing.empty) return;
  for (const pair of wordPairs) {
    await addDoc(collection(db, "wordPairs"), pair);
  }
}
