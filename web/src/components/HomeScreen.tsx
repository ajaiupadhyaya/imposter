type HomeScreenProps = {
  hostName: string;
  setHostName: (v: string) => void;
  joinName: string;
  setJoinName: (v: string) => void;
  joinSessionId: string;
  setJoinSessionId: (v: string) => void;
  onHost: () => void;
  onJoin: () => void;
  loading: boolean;
};

export default function HomeScreen(props: HomeScreenProps) {
  return (
    <div className="page">
      <div className="card">
        <h1>Imposter</h1>
        <p className="subtle">Realtime party deduction game</p>
      </div>

      <div className="card">
        <h2>Host Game</h2>
        <input
          value={props.hostName}
          maxLength={16}
          onChange={(e) => props.setHostName(e.target.value)}
          placeholder="Your name"
        />
        <button disabled={props.loading || props.hostName.trim().length < 1} onClick={props.onHost}>
          Create Session
        </button>
      </div>

      <div className="card">
        <h2>Join Game</h2>
        <input
          value={props.joinSessionId}
          onChange={(e) => props.setJoinSessionId(e.target.value.toUpperCase())}
          placeholder="Session ID"
          maxLength={8}
        />
        <input
          value={props.joinName}
          maxLength={16}
          onChange={(e) => props.setJoinName(e.target.value)}
          placeholder="Your name"
        />
        <button
          disabled={props.loading || props.joinName.trim().length < 1 || props.joinSessionId.trim().length < 4}
          onClick={props.onJoin}
        >
          Join Session
        </button>
      </div>
    </div>
  );
}
