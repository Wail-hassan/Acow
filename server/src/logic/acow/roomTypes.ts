interface CreateRoomRequest {
  username: string;
  peerId: string;
}

interface JoinRoomRequest {
  roomId: string;
  username: string;
  peerId: string;
}

interface RoomRequest {
  peerId: string;
  roomId: string;
}

// not counting the host
const MAX_ROOM_PLAYERS = 9;

export { CreateRoomRequest, JoinRoomRequest, RoomRequest, MAX_ROOM_PLAYERS };