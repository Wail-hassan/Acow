interface Room {
  host: Player;
  players: Player[];
  gameStarted: boolean;
  // username of drawing players ordered by turn
  // if [] -> game hasn't started yet
  turnsOrder: string[];
  // current round
  round: Round | null;
}

interface Player {
  username: string;
  peerId: string;
  points: number;
}

interface Round {
  // timestamp of end of round
  end: string;
  // username of player drawing
  drafter: string;
  // word to guess
  word: string;
  // username of players who guessed the word
  // ordered in guessing order
  guessers: string[];
}

// room id -> Room
const rooms = new Map<string, Room>();

export { Room, Player, rooms };