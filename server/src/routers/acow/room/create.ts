import {Request, Response} from 'express';
import {isValidUsernameFmt} from "../../../logic/acow/validation";
import {Player, Room, rooms} from "../../../state";
import {v4 as uuidv4} from "uuid";

interface CreateRoomRequest {
  username: string;
  peerId: string;
}

export default function createRoom(req: Request, res: Response) {
  const {username, peerId}: CreateRoomRequest = req.body;
  if (!username || !peerId || !isValidUsernameFmt(username)) {
    res.status(400);
    return;
  }

  const host: Player = {
    peerId,
    username,
    points: 0
  };
  const room: Room = {
    host,
    players: [],
    gameStarted: false,
    turns: [],
    round: null,
  };

  const roomId = uuidv4();
  rooms.set(roomId, room);

  res.json({ roomId });
}