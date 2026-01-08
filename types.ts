
export enum GameStatus {
  START = 'START',
  SETUP = 'SETUP',
  PLAYING = 'PLAYING',
  SUMMARY = 'SUMMARY',
  GAME_OVER = 'GAME_OVER'
}

export interface Team {
  name: string;
  players: string[];
  currentPlayerIndex: number;
}

export interface GameState {
  status: GameStatus;
  teams: [Team, Team];
  currentTeamIndex: number;
  scores: [number, number];
  currentWords: { text: string; guessed: boolean }[];
  timeLeft: number;
  gameStartTime: number | null;
  totalGameDurationMinutes: number;
  roundCount: number;
}
