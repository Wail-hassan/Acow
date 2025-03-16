import {Request, Response} from "express";
import {isValidUuidV4} from "../../../logic/acow/validation";
import {rooms} from "../../../state";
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

  if (room.host.peerId === peerId) {
    // game host -> knows every player's peer id and username
    res.json({players: room.players, gameStarted: room.gameStarted, turnsOrder: room.turnsOrder});
  } else if (room.players.some((p) => p.peerId === peerId)) {
    // game player -> only knows username of players + peer id / username of host
    const playersUsername: string[] = [];
    room.players.forEach(player => {
      if (player.peerId !== peerId) {
        playersUsername.push(player.username);
      }
    })
    playersUsername.push(room.host.username);
    res.json({hostPeerId: room.host.peerId, playersUsername, gameStarted: room.gameStarted, turnsOrder: room.turnsOrder});
    return;
  } else {
    res.status(403).json({});
    return;
  }
}