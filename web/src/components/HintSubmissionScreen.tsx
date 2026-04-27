import { useState } from "react";
import type { Player } from "../types";

type HintSubmissionScreenProps = {
  players: Player[];
  isImposter: boolean;
  onSubmitHint: (hint: string) => Promise<void>;
};

export default function HintSubmissionScreen(props: HintSubmissionScreenProps) {
  const [hint, setHint] = useState("");

  return (
    <div className="page">
      <div className="card">
        <h2>Hint Submission</h2>
        {props.isImposter ? (
          <p className="subtle">Non-imposters are submitting hints for you. Please wait.</p>
        ) : (
          <>
            <p className="subtle">Submit a one-word hint to help the imposter.</p>
            <input
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="One word hint"
              maxLength={24}
            />
            <button
              disabled={hint.trim().length < 1 || hint.trim().includes(" ")}
              onClick={async () => {
                await props.onSubmitHint(hint.trim().toLowerCase());
                setHint("");
              }}
            >
              Submit Hint
            </button>
          </>
        )}
      </div>

      <div className="card">
        <h3>Submissions</h3>
        <div className="list">
          {props.players.map((player) => (
            <div className="row" key={player.id}>
              <span>{player.name}</span>
              <span className="subtle">{player.proposedHint ? "Submitted" : "Waiting..."}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
