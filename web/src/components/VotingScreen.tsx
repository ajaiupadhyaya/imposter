import { useState } from "react";
import type { Player } from "../types";

type VotingScreenProps = {
  players: Player[];
  myPlayerId: string;
  onSubmitVote: (targetId: string) => Promise<void>;
};

export default function VotingScreen(props: VotingScreenProps) {
  const [targetId, setTargetId] = useState<string>("");

  return (
    <div className="page">
      <div className="card">
        <h2>Vote for the Imposter</h2>
        <div className="list">
          {props.players.map((player) => (
            <label key={player.id} className="row selectable">
              <span>
                {player.name} {player.clue ? `- clue: ${player.clue}` : ""}
              </span>
              <input
                type="radio"
                disabled={player.id === props.myPlayerId}
                checked={targetId === player.id}
                onChange={() => setTargetId(player.id)}
              />
            </label>
          ))}
        </div>
        <button disabled={!targetId} onClick={() => props.onSubmitVote(targetId)}>
          Submit Vote
        </button>
      </div>
    </div>
  );
}
