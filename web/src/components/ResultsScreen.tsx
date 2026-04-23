import type { Player, Session } from "../types";

type ResultsScreenProps = {
  session: Session;
  players: Player[];
  onPlayAgain: () => Promise<void>;
  onEndGame: () => Promise<void>;
};

export default function ResultsScreen(props: ResultsScreenProps) {
  const tally: Record<string, number> = {};
  props.players.forEach((p) => {
    if (p.vote) tally[p.vote] = (tally[p.vote] ?? 0) + 1;
  });

  const imposterName =
    props.players.find((p) => p.id === props.session.revealedImposterId)?.name ?? "Unknown player";

  return (
    <div className="page">
      <div className="card">
        <h2>Results</h2>
        <p className="headline">
          {props.session.resultWinner === "players" ? "The group found the imposter." : "The imposter wins."}
        </p>
        <p className="subtle">{props.session.resultReason ?? "Round complete."}</p>
        <p>Imposter: {imposterName}</p>
        {props.session.revealedImposterWord ? <p>Imposter word: {props.session.revealedImposterWord}</p> : null}
      </div>

      <div className="card">
        <h3>Vote Tally</h3>
        {props.players.map((player) => (
          <div key={player.id} className="row">
            <span>{player.name}</span>
            <strong>{tally[player.id] ?? 0}</strong>
          </div>
        ))}
      </div>

      <div className="card">
        <button onClick={props.onPlayAgain}>Play Again</button>
        <button className="danger" onClick={props.onEndGame}>
          End Game
        </button>
      </div>
    </div>
  );
}
