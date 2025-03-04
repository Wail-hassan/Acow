interface Room {
  host: Player;
  players: Player[];
  // if -1 -> game hasn't started yet
  turn: number;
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