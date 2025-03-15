import express, {Router} from 'express';
import createRoom from "./room/create";
import joinRoom from "./room/join";
import getRoomInfos from "./room/get-room-infos";
import startGame from "./room/start-game";
import getRandomWords from "./game-utils/guess";

const acowRouter = Router();

// middlewares
acowRouter.use(express.json());

acowRouter.post('/room/create', createRoom);
acowRouter.post('/room/join', joinRoom);
acowRouter.post('/room/get-infos', getRoomInfos);
acowRouter.post('/game/start', startGame);
acowRouter.post('/game/get-random-words', getRandomWords);

export {
  acowRouter
};