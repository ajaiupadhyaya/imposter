import { useEffect, useState } from "react";
import HomeScreen from "./components/HomeScreen";
import LobbyScreen from "./components/LobbyScreen";
import SecretWordScreen from "./components/SecretWordScreen";
import ClueRoundScreen from "./components/ClueRoundScreen";
import VotingScreen from "./components/VotingScreen";
import ResultsScreen from "./components/ResultsScreen";
import WordSubmissionScreen from "./components/WordSubmissionScreen";
import WordVotingScreen from "./components/WordVotingScreen";
import HintSubmissionScreen from "./components/HintSubmissionScreen";
import HintVotingScreen from "./components/HintVotingScreen";
import { ensureAnonymousAuth } from "./lib/firebase";
import {
  advanceTurn,
  beginHintVoting,
  beginWordVoting,
  createSession,
  endGame,
  finalizeHintVote,
  finalizeVotes,
  finalizeWordVote,
  joinSession,
  kickPlayer,
  makeSessionCode,
  observePlayers,
  observePrivateRole,
  observeSession,
  playAgain,
  setCategory,
  startGame,
  submitClue,
  submitHintVote,
  submitProposedHint,
  submitProposedWord,
  submitVote,
  submitWordVote,
  updateConnection
} from "./services/gameService";
import type { Player, PrivateRole, Session } from "./types";

const categories = ["", "Food", "Places", "Animals", "Pop Culture"];

function App() {
  const [uid, setUid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [hostName, setHostName] = useState("");
  const [joinName, setJoinName] = useState("");
  const [joinSessionId, setJoinSessionId] = useState("");

  const [sessionId, setSessionId] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [session, setSession] = useState<Session | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [privateRole, setPrivateRole] = useState<PrivateRole>({});
  const [wordHidden, setWordHidden] = useState(false);

  useEffect(() => {
    ensureAnonymousAuth()
      .then(setUid)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!sessionId || !uid) return;
    const unsubSession = observeSession(sessionId, setSession);
    const unsubPlayers = observePlayers(sessionId, setPlayers);
    const unsubWord = observePrivateRole(sessionId, uid, setPrivateRole);
    return () => {
      unsubSession();
      unsubPlayers();
      unsubWord();
    };
  }, [sessionId, uid]);

  useEffect(() => {
    if (!sessionId || !uid) return;
    updateConnection(sessionId, uid, true).catch(() => undefined);

    const onHide = () => updateConnection(sessionId, uid, false).catch(() => undefined);
    const onShow = () => updateConnection(sessionId, uid, true).catch(() => undefined);
    window.addEventListener("beforeunload", onHide);
    const visibilityHandler = () => {
      if (document.hidden) onHide();
      else onShow();
    };
    document.addEventListener("visibilitychange", visibilityHandler);
    return () => {
      window.removeEventListener("beforeunload", onHide);
      document.removeEventListener("visibilitychange", visibilityHandler);
    };
  }, [sessionId, uid]);

  useEffect(() => {
    if (!session || session.status === "playing") return;
    setWordHidden(false);
  }, [session]);

  const currentTurnPlayerId = session?.turnOrder[session.currentTurnIndex] ?? "";
  const myTurn = currentTurnPlayerId === uid;
  const privateWord = privateRole.word ?? null;
  const amImposter = privateRole.isImposter === true;

  async function handleHost() {
    if (!uid) return;
    setLoading(true);
    setError("");
    try {
      const id = makeSessionCode();
      await createSession(id, uid);
      await joinSession(id, uid, hostName.trim(), true);
      setPlayerName(hostName.trim());
      setSessionId(id);
      setIsHost(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!uid) return;
    setLoading(true);
    setError("");
    try {
      await joinSession(joinSessionId.trim().toUpperCase(), uid, joinName.trim(), false);
      setPlayerName(joinName.trim());
      setSessionId(joinSessionId.trim().toUpperCase());
      setIsHost(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitClue(clue: string) {
    if (!session) return;
    await submitClue(session.id, uid, clue);
    await advanceTurn(session.id, session.currentTurnIndex, session.turnOrder.length);
  }

  async function handleSubmitVote(targetId: string) {
    if (!session) return;
    const allOthersVoted = players
      .filter((p) => !p.isEliminated && p.id !== uid)
      .every((p) => !!p.vote);
    await submitVote(session.id, uid, targetId);
    if (allOthersVoted) {
      await finalizeVotes(session.id);
    }
  }

  async function handleSubmitProposedWord(word: string) {
    if (!session) return;
    await submitProposedWord(session.id, uid, word);
    await beginWordVoting(session.id).catch(() => undefined);
  }

  async function handleSubmitWordVote(word: string) {
    if (!session || amImposter) return;
    await submitWordVote(session.id, uid, word);
    await finalizeWordVote(session.id).catch(() => undefined);
  }

  async function handleSubmitProposedHint(hint: string) {
    if (!session || amImposter) return;
    await submitProposedHint(session.id, uid, hint);
    await beginHintVoting(session.id).catch(() => undefined);
  }

  async function handleSubmitHintVote(hint: string) {
    if (!session || amImposter) return;
    await submitHintVote(session.id, uid, hint);
    await finalizeHintVote(session.id).catch(() => undefined);
  }

  if (!sessionId) {
    return (
      <>
        <HomeScreen
          hostName={hostName}
          setHostName={setHostName}
          joinName={joinName}
          setJoinName={setJoinName}
          joinSessionId={joinSessionId}
          setJoinSessionId={setJoinSessionId}
          onHost={handleHost}
          onJoin={handleJoin}
          loading={loading}
        />
        {error ? <p className="error">{error}</p> : null}
      </>
    );
  }

  if (!session) return <p className="center">Loading session...</p>;

  return (
    <>
      <header className="topBar">
        <span>{playerName}</span>
        <span>{sessionId}</span>
      </header>

      {session.status === "lobby" ? (
        <LobbyScreen
          sessionId={sessionId}
          players={players}
          isHost={isHost}
          selectedCategory={selectedCategory}
          categories={categories}
          loading={loading}
          onCategoryChange={async (category) => {
            setSelectedCategory(category);
            await setCategory(session.id, category);
          }}
          onStart={async () => startGame(session.id)}
          onKick={async (playerId) => kickPlayer(session.id, playerId)}
        />
      ) : null}

      {session.status === "playing" && !wordHidden ? (
        <SecretWordScreen word={privateWord} onHide={() => setWordHidden(true)} />
      ) : null}

      {session.status === "word_submission" ? (
        <WordSubmissionScreen players={players} onSubmitWord={handleSubmitProposedWord} />
      ) : null}

      {session.status === "word_voting" ? (
        <WordVotingScreen
          players={players}
          myPlayerId={uid}
          isImposter={amImposter}
          onSubmitVote={handleSubmitWordVote}
        />
      ) : null}

      {session.status === "hint_submission" ? (
        <HintSubmissionScreen players={players} isImposter={amImposter} onSubmitHint={handleSubmitProposedHint} />
      ) : null}

      {session.status === "hint_voting" ? (
        <HintVotingScreen
          players={players}
          myPlayerId={uid}
          isImposter={amImposter}
          onSubmitVote={handleSubmitHintVote}
        />
      ) : null}

      {session.status === "playing" && wordHidden ? (
        <ClueRoundScreen session={session} players={players} myPlayerId={uid} onSubmitClue={handleSubmitClue} />
      ) : null}

      {session.status === "voting" ? (
        <VotingScreen players={players} myPlayerId={uid} onSubmitVote={handleSubmitVote} />
      ) : null}

      {session.status === "results" ? (
        <ResultsScreen
          session={session}
          players={players}
          onPlayAgain={async () => {
            setWordHidden(false);
            await playAgain(session.id);
          }}
          onEndGame={async () => {
            await endGame(session.id);
            setSessionId("");
            setSession(null);
            setPlayers([]);
            setPrivateRole({});
            setWordHidden(false);
          }}
        />
      ) : null}

      {session.status === "playing" && !myTurn && wordHidden ? (
        <p className="center subtle">Waiting for your turn...</p>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
    </>
  );
}

export default App;
