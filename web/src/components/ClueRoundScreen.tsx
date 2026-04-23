import { useMemo, useState } from "react";
import type { Player, Session } from "../types";

type ClueRoundScreenProps = {
  session: Session;
  players: Player[];
  myPlayerId: string;
  onSubmitClue: (clue: string) => Promise<void>;
};

export default function ClueRoundScreen(props: ClueRoundScreenProps) {
  const [clue, setClue] = useState("");
  const currentTurnPlayerId = props.session.turnOrder[props.session.currentTurnIndex];
  const myTurn = currentTurnPlayerId === props.myPlayerId;

  const currentTurnName = useMemo(
    () => props.players.find((p) => p.id === currentTurnPlayerId)?.name ?? "Unknown",
    [currentTurnPlayerId, props.players]
  );

  return (
    <div className="page">
      <div className="card">
        <h2>Clue Round</h2>
        <p className="subtle">Current turn: {currentTurnName}</p>
      </div>

      <div className="card">
        <div className="list">
          {props.players.map((player) => (
            <div className="row" key={player.id}>
              <span>{player.name}</span>
              <span className="subtle">{player.clue ?? "..."}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        {myTurn ? (
          <>
            <input
              value={clue}
              onChange={(e) => setClue(e.target.value)}
              placeholder="One-word clue"
              maxLength={20}
            />
            <button
              disabled={clue.trim().length < 1 || clue.trim().includes(" ")}
              onClick={async () => {
                await props.onSubmitClue(clue.trim().toLowerCase());
                setClue("");
              }}
            >
              Submit Clue
            </button>
          </>
        ) : (
          <p>Waiting for your turn...</p>
        )}
      </div>
    </div>
  );
}
