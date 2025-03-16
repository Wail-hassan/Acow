import {Request, Response} from "express";
import {RoomRequest} from "../../../logic/acow/roomTypes";
import {isValidUuidV4} from "../../../logic/acow/validation";
import {rooms} from "../../../state";

export default function getRandomWords(req: Request, res: Response) {
  const { roomId, peerId }: RoomRequest = req.body
  if (!roomId || !peerId || !isValidUuidV4(peerId)) {
    res.status(400).json({});
    return;
  }

  const room = rooms.get(roomId);
  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  //todo: check if it's the player turn


  //todo: get random words from json
  res.json({words: ["cat", "dog", "racoon"]})
}