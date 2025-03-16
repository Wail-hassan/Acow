import { Request, Response } from "express";
import { MAX_ROOM_PLAYERS } from "../../../logic/acow/roomTypes";
import { isValidUsernameFmt } from "../../../logic/acow/validation";
import { Player, rooms } from "../../../state";

interface JoinRoomRequest {
  roomId: string;
  username: string;
  peerId: string;
}

export default function joinRoom(req: Request, res: Response) {
  const { roomId, username, peerId }: JoinRoomRequest = req.body;
  if (!roomId || !username || !peerId || !isValidUsernameFmt(username)) {
    res.status(400).json({ error: "Invalid request parameters" });
    return;
  }

  const room = rooms.get(roomId);
  if (!room) {
    res.status(400).json({ error: "Room not found" });
    return;
  }
  if (room.players.length === MAX_ROOM_PLAYERS) {
    res.status(403).json({ error: "Room is full" });
    return;
  }

  if (peerId === room.host.peerId || username === room.host.username) {
    res.status(403).json({ error: "Host cannot join as a player" });
    return;
  }

  for (const p of room.players.values()) {
    if (p.username === username) {
      res.status(409).json({ error: "Username is already taken" });
      return;
    }
    if (p.peerId === peerId) {
      res.status(403).json({ error: "Peer ID is already in use" });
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

  res.json({ host: room.host.username });
}