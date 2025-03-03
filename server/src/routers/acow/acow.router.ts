import express, {Router} from 'express';
import {getPlayersFromPeerId, Player, Room, rooms} from "../../state";
import {v4 as uuidv4} from "uuid";
import {CreateRoomRequest, JoinRoomRequest, MAX_ROOM_PLAYERS, RoomRequest} from "../../logic/acow/roomTypes";
import {isValidUsernameFmt, isValidUuidV4} from "../../logic/acow/validation";

const acowRouter = Router();

// middlewares
acowRouter.use(express.json());

acowRouter.post('/room/create', (req, res) => {
  const {username, peerId}: CreateRoomRequest = req.body;
  if (!username || !peerId || !isValidUsernameFmt(username)) {
    res.status(400);
    return;
  }

  let host: Player = {
    peerId,
    username,
    points: 0
  };
  let room: Room = {
    host,
    players: [],
    turn: -1,
  };

  const roomId = uuidv4();
  rooms.set(roomId, room);
  res.json({ roomId });
});


acowRouter.post('/room/join', (req, res) => {
  const { roomId, username, peerId }: JoinRoomRequest = req.body;
  if (!roomId || !username || !peerId || !isValidUsernameFmt(username)) {
    res.status(400);
    return;
  }

  let room = rooms.get(roomId);
  if (!room) {
    res.status(400);
    return;
  }
  if (room.players.length === MAX_ROOM_PLAYERS) {
    res.status(403);
    return;
  }

  if (peerId === room.host.peerId || username === room.host.username) {
    res.status(403);
    return;
  }

  for (const p of room.players.values()) {
    if (p.username === username) {
      res.status(409).json({ error: "username taken"});
      return;
    }
    if (p.peerId === peerId) {
      res.json(403);
      return;
    }
  }

  let player: Player = {
    peerId,
    username,
    points: 0
  };
  room.players.push(player);
  rooms.set(roomId, room);

  res.status(200);
});


acowRouter.post('/room/get-peers', (req, res) => {
  const { roomId, peerId }: RoomRequest = req.body
  if (!roomId || !peerId || isValidUuidV4(peerId)) {
    res.status(400);
    return;
  }

  let room = rooms.get(roomId);
  if (!room) {
    res.status(404);
    return;
  }

  if (room.host.peerId !== peerId && !room.players.some((p) => p.peerId === peerId)) {
    res.status(403);
    return;
  }

  res.json({ peers: getPlayersFromPeerId(peerId, room)})
})


acowRouter.post('/game/start', (req, res) => {
  const { roomId, peerId }: RoomRequest = req.body
  if (!roomId || !peerId || !isValidUuidV4(peerId)) {
    res.status(400);
    return;
  }

  let room = rooms.get(roomId);
  if (!room) {
    res.status(404);
    return;
  }
  if (room.host.peerId !== peerId || room.players.length < 2) {
    res.status(403);
    return;
  }

  rooms.set(roomId, {...room, turn: 0})
  res.status(200);
})

export {
  acowRouter
};