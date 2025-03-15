import {Request, Response} from "express";
import {isValidUuidV4} from "../../../logic/acow/validation";
import {getPlayersFromPeerId, rooms} from "../../../state";
import {RoomRequest} from "../../../logic/acow/roomTypes";

export default function getRoomInfos(req: Request, res: Response) {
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

  if (room.host.peerId !== peerId && !room.players.some((p) => p.peerId === peerId)) {
    res.status(403).json({});
    return;
  }

  res.json({ peers: getPlayersFromPeerId(peerId, room), gameStarted: room.gameStarted, turns: room.turns });
}