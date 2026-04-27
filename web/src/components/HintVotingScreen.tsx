import { useMemo, useState } from "react";
import type { Player } from "../types";

type HintVotingScreenProps = {
  players: Player[];
  myPlayerId: string;
  isImposter: boolean;
  onSubmitVote: (hint: string) => Promise<void>;
};

export default function HintVotingScreen(props: HintVotingScreenProps) {
  const [choice, setChoice] = useState("");

  const candidates = useMemo(
    () =>
      Array.from(
        new Set(
          props.players
            .map((player) => (player.proposedHint ?? "").trim().toLowerCase())
            .filter((hint) => hint.length > 0)
        )
      ),
    [props.players]
  );

  if (props.isImposter) {
    return (
      <div className="page">
        <div className="card">
          <h2>Hint Voting</h2>
          <p className="subtle">Non-imposters are voting on the best hint. Please wait.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Vote On The Hint</h2>
        <div className="list">
          {candidates.map((hint) => (
            <label className="row selectable" key={hint}>
              <span>{hint}</span>
              <input type="radio" checked={choice === hint} onChange={() => setChoice(hint)} />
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
              <span className="subtle">{player.hintVote ? "Voted" : "Waiting..."}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
