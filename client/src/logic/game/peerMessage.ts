// message sent from drafter to host (if host != drafter) which will be broadcasted to other peers
interface RoundMessage {
  // username of sender
  sender: string;
  // only forward to drafter -> used when forwarding guess to drafter
  drafterOnly?: boolean;
  // only forward to guessers -> used when sending message from player drafter to host
  guessersOnly?: boolean;
  type: "word" | "canvas" | "chat" | "guessed";
  content: WordMsg | CanvasMsg | ChatMsg | GuessedMsg;
}

interface WordMsg {
  word: string;
  // end of the round
  endTimestamp: string;
}

interface CanvasMsg {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  size: number;
}

interface ChatMsg {
  id: string;
  text: string;
}

interface GuessedMsg {
  // same id as the ChatMsg id sent prior to guess validation
  id: string;
  // username of player who guessed the word
  guesser: string;
  //todo: add timestamp of guess to order guessers in case message do not arrive in sent order?
}

// word: content is the blanks in the word.
// for instance cow will be "___" at the start and a new letter will be sent at regular intervals until
// 2 letters are missing like "__w" or "_o_" or "c__"

// canvas: canvas stokes (sent in batches)
// chat: msg text

export type { RoundMessage, WordMsg, CanvasMsg, ChatMsg, GuessedMsg };