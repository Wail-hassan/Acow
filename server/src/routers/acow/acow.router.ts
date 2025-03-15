import express, {Router} from 'express';
import createRoom from "./room/create";
import joinRoom from "./room/join";
import getRoomInfos from "./room/get-room-infos";
import startGame from "./room/start-game";

const acowRouter = Router();

// middlewares
acowRouter.use(express.json());

acowRouter.post('/room/create', createRoom);
acowRouter.post('/room/join', joinRoom);
acowRouter.post('/room/get-infos', getRoomInfos);
acowRouter.post('/game/start', startGame);

export {
  acowRouter
};