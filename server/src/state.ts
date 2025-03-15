interface Room {
  host: Player;
  players: Player[];
  gameStarted: boolean;
  // username of drawing players ordered by turn
  // if [] -> game hasn't started yet
  turns: string[];
  // current round
  round: Round | null;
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

interface Player {
  username: string;
  peerId: string;
  points: number;
}

interface PlayerWithHost extends Player {
  isHost: boolean;
}

// room id -> Room
const rooms = new Map<string, Room>();

function getPlayersFromPeerId(peerId: string, room: Room): PlayerWithHost[] {
  const peers: PlayerWithHost[] = [];
  if (peerId !== room.host.peerId) {
    peers.push({
      username: room.host.username,
      peerId: room.host.peerId,
      points: room.host.points,
      isHost: true
    });
  }
  room.players.forEach(p => {
    if (peerId !== p.peerId) {
      peers.push({
        username: p.username,
        peerId: p.peerId,
        points: p.points,
        isHost: false
      });
    }
  })
  return peers;
}

export { Room, Player, rooms, getPlayersFromPeerId };