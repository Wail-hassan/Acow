import {Request, Response} from 'express';
import {RoomRequest} from "../../../logic/acow/roomTypes";
import {isValidUuidV4} from "../../../logic/acow/validation";
import {Player, rooms} from "../../../state";
import {shuffleArray} from "../../../logic/acow/utils";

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

  let turns: string[] = [room.host.username];
  room.players.forEach((player: Player) => {
    turns.push(player.username);
  })
  turns = shuffleArray(turns);
  turns.sort(() => Math.random() - 0.5);
  rooms.set(roomId, {...room, turns, gameStarted: true});
  res.json({});
}