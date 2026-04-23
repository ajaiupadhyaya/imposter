import { QRCodeSVG } from "qrcode.react";
import type { Player } from "../types";

type LobbyScreenProps = {
  sessionId: string;
  players: Player[];
  isHost: boolean;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onStart: () => void;
  onKick: (playerId: string) => void;
  categories: string[];
  loading: boolean;
};

export default function LobbyScreen(props: LobbyScreenProps) {
  return (
    <div className="page">
      <div className="card">
        <h2>Lobby</h2>
        <p className="subtle">Session ID: {props.sessionId}</p>
        {props.isHost ? (
          <div className="qrWrap">
            <QRCodeSVG value={props.sessionId} size={220} bgColor="#ffffff" fgColor="#000000" />
          </div>
        ) : (
          <p>Waiting for host to start...</p>
        )}
      </div>

      <div className="card">
        <h3>Players ({props.players.length})</h3>
        <div className="list">
          {props.players.map((player) => (
            <div className="row" key={player.id}>
              <span>
                {player.name} {player.isHost ? " (HOST)" : ""}
              </span>
              {props.isHost && !player.isHost ? (
                <button className="danger" onClick={() => props.onKick(player.id)}>
                  Kick
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {props.isHost ? (
        <div className="card">
          <h3>Round Settings</h3>
          <select value={props.selectedCategory} onChange={(e) => props.onCategoryChange(e.target.value)}>
            {props.categories.map((category) => (
              <option key={category} value={category}>
                {category === "" ? "All Categories" : category}
              </option>
            ))}
          </select>
          <button disabled={props.loading || props.players.length < 3} onClick={props.onStart}>
            Start Game
          </button>
        </div>
      ) : null}
    </div>
  );
}
