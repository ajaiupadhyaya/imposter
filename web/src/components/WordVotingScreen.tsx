import { useMemo, useState } from "react";
import type { Player } from "../types";

type WordVotingScreenProps = {
  players: Player[];
  myPlayerId: string;
  isImposter: boolean;
  onSubmitVote: (word: string) => Promise<void>;
};

export default function WordVotingScreen(props: WordVotingScreenProps) {
  const [choice, setChoice] = useState("");

  const candidates = useMemo(
    () =>
      Array.from(
        new Set(
          props.players
            .map((player) => (player.proposedWord ?? "").trim().toLowerCase())
            .filter((word) => word.length > 0)
        )
      ),
    [props.players]
  );

  if (props.isImposter) {
    return (
      <div className="page">
        <div className="card">
          <h2>Word Voting</h2>
          <p className="subtle">Non-imposters are choosing the round word. Please wait.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Vote On The Word</h2>
        <div className="list">
          {candidates.map((word) => (
            <label className="row selectable" key={word}>
              <span>{word}</span>
              <input type="radio" checked={choice === word} onChange={() => setChoice(word)} />
            </label>
          ))}
        </div>
        <button
          disabled={!choice}
          onClick={async () => {
            await props.onSubmitVote(choice);
          }}
        >
          Submit Vote
        </button>
      </div>

      <div className="card">
        <h3>Voters</h3>
        <div className="list">
          {props.players.map((player) => (
            <div className="row" key={player.id}>
              <span>
                {player.name}
                {player.id === props.myPlayerId ? " (You)" : ""}
              </span>
              <span className="subtle">{player.wordVote ? "Voted" : "Waiting..."}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
