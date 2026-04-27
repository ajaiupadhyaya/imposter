import { useState } from "react";
import type { Player } from "../types";

type WordSubmissionScreenProps = {
  players: Player[];
  onSubmitWord: (word: string) => Promise<void>;
};

export default function WordSubmissionScreen(props: WordSubmissionScreenProps) {
  const [word, setWord] = useState("");

  return (
    <div className="page">
      <div className="card">
        <h2>Submit A Word</h2>
        <p className="subtle">Each player enters one word. The group will vote on it next.</p>
        <input
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="One word"
          maxLength={24}
        />
        <button
          disabled={word.trim().length < 1 || word.trim().includes(" ")}
          onClick={async () => {
            await props.onSubmitWord(word.trim().toLowerCase());
            setWord("");
          }}
        >
          Submit Word
        </button>
      </div>

      <div className="card">
        <h3>Submissions</h3>
        <div className="list">
          {props.players.map((player) => (
            <div className="row" key={player.id}>
              <span>{player.name}</span>
              <span className="subtle">{player.proposedWord ? "Submitted" : "Waiting..."}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
