import { useEffect, useState } from "react";

type SecretWordScreenProps = {
  word: string | null;
  onHide: () => void;
};

export default function SecretWordScreen(props: SecretWordScreenProps) {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    const t = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          props.onHide();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [props]);

  return (
    <div className="page">
      <div className="card">
        <h2>Your Secret Word</h2>
        <p className="word">{props.word ?? "Loading..."}</p>
        <p className="subtle">Auto-hide in {seconds}s</p>
        <button onClick={props.onHide}>I've seen my word</button>
      </div>
    </div>
  );
}
