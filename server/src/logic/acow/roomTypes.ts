interface RoomRequest {
  peerId: string;
  roomId: string;
}

// not counting the host
const MAX_ROOM_PLAYERS = 9;

export { RoomRequest, MAX_ROOM_PLAYERS };