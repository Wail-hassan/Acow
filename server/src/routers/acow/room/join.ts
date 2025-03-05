import {Request, Response} from "express";
import {MAX_ROOM_PLAYERS} from "../../../logic/acow/roomTypes";
import {isValidUsernameFmt} from "../../../logic/acow/validation";
import {getPlayersFromPeerId, Player, rooms} from "../../../state";

interface JoinRoomRequest {
  roomId: string;
  username: string;
  peerId: string;
}

export default function joinRoom(req: Request, res: Response) {
  const { roomId, username, peerId }: JoinRoomRequest = req.body;
  if (!roomId || !username || !peerId || !isValidUsernameFmt(username)) {
    res.status(400).json({});
    return;
  }

  const room = rooms.get(roomId);
  if (!room) {
    res.status(400).json({});
    return;
  }
  if (room.players.length === MAX_ROOM_PLAYERS) {
    res.status(403).json({});
    return;
  }

  if (peerId === room.host.peerId || username === room.host.username) {
    res.status(403).json({});
    return;
  }

  for (const p of room.players.values()) {
    if (p.username === username) {
      res.status(409).json({ error: "username taken"});
      return;
    }
    if (p.peerId === peerId) {
      res.json(403).json({});
      return;
    }
  }

  const player: Player = {
    peerId,
    username,
    points: 0
  };
  room.players.push(player);
  rooms.set(roomId, room);

  const peers = getPlayersFromPeerId('', room); // '' pour inclure tous les peers
  req.app.get('io').to(roomId).emit('updatePeers', {
    roomId,
    peers: peers.map(p => ({ peerId: p.peerId, username: p.username }))
  });

  res.json({});
}