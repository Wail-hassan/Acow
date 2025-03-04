import io from "socket.io-client";
import {Middleware, UnknownAction} from "@reduxjs/toolkit";
import {Dispatch} from "redux";
import {
  addEvent,
  addQuestion, deleteEvent, deleteQuestion,
  downvoteQuestion, setCurrentEvent, updateEvent,
  updateQuestionContent,
  upvoteQuestion
} from "@/logic/store/eventsSlice.ts";
import {store} from "@/logic/store/store.ts";
import {SERVER_PATH, SERVER_URL} from "@/env.ts";
import Peer from "peerjs";
import {ACOWState, updatePeers, setPeerId, setGameStarted} from "@/logic/store/acowSlice.ts";

const socket = io(
  SERVER_URL,
  {path: (SERVER_PATH ? SERVER_PATH : "") + "/socket.io/", transports: ["websocket"]}
);

export const propagateSocketMiddleware: Middleware<Dispatch> =
  () => (next) => (act) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    const action: Action = act;
    const socketActions: { [key: string]: string } = {
      [setCurrentEvent.type]: "current-event",
      [upvoteQuestion.type]: "upvote-question",
      [downvoteQuestion.type]: "downvote-question",
      [addEvent.type]: "add-event",
      [updateEvent.type]: "update-event",
      [deleteEvent.type]: "delete-event",
      [addQuestion.type]: "add-question",
      [updateQuestionContent.type]: "update-question",
      [deleteQuestion.type]: "delete-question",
    };
    if (!action.meta.noEmit) {
      if (action.type in socketActions) {
        socket.emit(socketActions[action.type], action.payload)
      } else {
        console.error("unknown action type", action.type)
      }
    }

    next(action);
  };

socket.onAny((action, payload) => {
  const dispatchActions: {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    [key: string]: (payload, noEmit?: boolean | undefined) => UnknownAction
  } = {
    "current-event": setCurrentEvent,
    "upvote-question": upvoteQuestion,
    "downvote-question": downvoteQuestion,
    "add-question": addQuestion,
    "update-question": updateQuestionContent,
    "delete-question": deleteQuestion,
    "add-event": addEvent,
    "update-event": updateEvent,
    "delete-event": deleteEvent,
  };
  if (action in dispatchActions) {
    store.dispatch(dispatchActions[action](payload, true));
  } else {
    console.error("unknown action type received from server", action)
  }
});


/* webrtc */

const peer = new Peer({
  //todo: cch
  //host: window.location.hostname,
  host: 'localhost',
  port: 9000,
  path: '/peerjs',
});

function fetchPeers(roomId: string, peerId: string) {
  fetch('/acow/room/get-infos', {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
      'Accept': "application/json",
    },
    body: JSON.stringify({roomId, peerId}),
  }).then(res => res.json())
    .then(json => {
      if (json.peers && typeof json.gameStarted === "boolean") {
        store.dispatch(updatePeers(json.peers));
        store.dispatch(setGameStarted(json.gameStarted));
      }
    }).catch(err => console.error(err));
}

peer.on('open', (id) => {
  console.log('peer id:', id);
  store.dispatch(setPeerId(id));

  const interval = setInterval(() => {
    const acowState: ACOWState = store.getState().acow;
    if (acowState.gameStarted) {
      console.log("game started")
      for (const p of store.getState().acow.peers) {
        if (p.peerId) {
          setupPeerConnection(p.peerId);
        }
      }
      clearInterval(interval);
    }

    const {roomId, peerId} = {
      roomId: acowState.roomId,
      peerId: acowState.player.peerId,
    };
    if (roomId && peerId) {
      fetchPeers(roomId, peerId);
    }
  }, 1000)
});

function setupPeerConnection(peerId: string) {
  const conn = peer.connect(peerId);

  conn.on('open', () => {
    console.log('Connection opened!');
    conn.send('Hello from peer!');
  });

  conn.on('data', (data) => {
    console.log('Received:', data);
  });

  peer.on('connection', (incomingConn) => { //Handle incoming connections
    incomingConn.on('open', ()=>{
      console.log("Incoming connection opened");
      incomingConn.send("Hello from the other side!");
    });
    incomingConn.on('data', (data)=>{
      console.log("Incoming data: ", data);
    });
  });
}

peer.on('error', (err) => {
  console.error(err);
});