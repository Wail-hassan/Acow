import {Request, Response} from 'express';
import {RoomRequest} from "../../../logic/acow/roomTypes";
import {isValidUuidV4} from "../../../logic/acow/validation";
import {rooms} from "../../../state";

export default function startGame(req: Request, res: Response) {
  const { roomId, peerId }: RoomRequest = req.body
  if (!roomId || !peerId || !isValidUuidV4(peerId)) {
    res.status(400).json({});
    return;
  }

  const room = rooms.get(roomId);
  if (!room) {
    res.status(404).json({});
    return;
  }
  if (room.host.peerId !== peerId || room.players.length < 1) {
    res.status(403).json({});
    return;
  }

  rooms.set(roomId, {...room, turn: 0})
  console.log("game start rooms", rooms)
  res.json({});
}