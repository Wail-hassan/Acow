import express from 'express';
import {Server} from 'socket.io'
import { acowRouter } from './routers/acow/acow.router';

import path from "path";
import * as http from "node:http";
import {PeerServer} from "peer";
import {getPlayersFromPeerId, rooms} from "./state";

const ENV: string = process.env.NODE_ENV || 'dev';

const DIST_DIR = path.join(__dirname, ENV === "dev" ? "../../client/dist" : "../../client");
const HTML_FILE = path.join(DIST_DIR, "index.html");

const app = express();
const port = process.env.PORT || 3003;

app.use(express.static(DIST_DIR));

app.get('/*', (_req, res) => {
  res.sendFile(HTML_FILE);
});

app.use('/acow', acowRouter);

const server = http.createServer(app);

const io = new Server(server);
io.on("connection", (socket) => {
  console.log("client connected")
  socket.onAny((action, payload) => {
    console.log(action)
    socket.broadcast.emit(action, payload);
  })
});

server.listen(port, () => {
  process.stdout.write(`Server started on port: ${port}\n`);
});

const peerServer = PeerServer({port: 9000, path: '/peerjs'})
peerServer.on('connection', (client) => {
  console.log(`Client connected: ${client.getId()}`);
});

peerServer.on('disconnect', (client) => {
  const peerId = client.getId();
  console.log(`Client disconnected: ${client.getId()}`);
  for (const [roomId, room] of rooms) {
    if (room.host.peerId === peerId) {
      rooms.delete(roomId); // Supprime la room si l’hôte se déconnecte
      io.emit('roomDeleted', { roomId });
      break;
    }
    const playerIndex = room.players.findIndex((p) => p.peerId === peerId);
    if (playerIndex !== -1) {
      room.players.splice(playerIndex, 1); // Retire le joueur
      const peers = getPlayersFromPeerId('', room); // Liste mise à jour
      io.to(roomId).emit('updatePeers', {
        roomId,
        peers: peers.map(p => ({ peerId: p.peerId, username: p.username }))
      });
      break;
    }
  }
});


