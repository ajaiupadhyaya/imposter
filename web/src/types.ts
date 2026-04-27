export type SessionStatus =
  | "lobby"
  | "word_submission"
  | "word_voting"
  | "hint_submission"
  | "hint_voting"
  | "playing"
  | "voting"
  | "results";

export type Session = {
  id: string;
  hostId: string;
  status: SessionStatus;
  currentRound: number;
  turnOrder: string[];
  currentTurnIndex: number;
  selectedCategory?: string | null;
  chosenWord?: string | null;
  chosenHint?: string | null;
  revealedImposterId?: string | null;
  revealedImposterWord?: string | null;
  resultWinner?: "players" | "imposter" | null;
  resultReason?: string | null;
  resultImposterVoteCount?: number | null;
  resultTopVoteCount?: number | null;
  resultTotalVotes?: number | null;
  resultTopVotedPlayerIds?: string[] | null;
};

export type Player = {
  id: string;
  name: string;
  isHost: boolean;
  isConnected: boolean;
  clue?: string | null;
  vote?: string | null;
  proposedWord?: string | null;
  wordVote?: string | null;
  proposedHint?: string | null;
  hintVote?: string | null;
  isEliminated: boolean;
};

export type PrivateRole = {
  word?: string | null;
  isImposter?: boolean;
};
