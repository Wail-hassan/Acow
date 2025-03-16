import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import Peer, {DataConnection} from "peerjs";

interface ACOWState {
  peer: Peer | null;
  player: Player;
  roomId: string | null;
  // host player username ("0" if current player is hosting)
  host: string | null;
  //isHosting: boolean;
  hostConnection: Connection;
  peers: Player[];
  gameStarted: boolean;
  turnsOrder: string[];
  // index in turnsOrder array
  turn: number;
  round: Round;
}

interface Player {
  // non-host players do not know the peerId of other players
  peerId: string | null;
  username: string | null;
  points: number;
  connection: Connection;
}

interface Connection {
  rx: DataConnection | null;
  tx: DataConnection | null;
}

interface Round {
  // round number
  number: number;
  // timestamp of end of round
  end: string | null;
  // username of player drawing
  drafter: string | null;
  // word to guess
  word: string | null;
  // username of players who guessed the word
  // ordered in guessing order
  guessers: string[];
  messages: ChatMessage[];
}

interface ChatMessage {
  id: string;
  sender: string;
  text?: string;
  // true if the message sent was the correct word
  guessed?: boolean;
}

interface SetGameCreatedPayload {
  username: string;
  roomId: string;
}

interface SetGameJoinedPayload extends SetGameCreatedPayload {
  host: string;
}

interface UpdateRoomInfosPayload {
  gameStarted: boolean;
  turnsOrder: string[];
}

interface SetStartRoundDataPayload {
  word: string;
  endTimestamp: string;
}

interface AddPeerConnectionPayload {
  connection: DataConnection;
  remotePeerId: string;
  // connection is either Tx or Rx
  isTx: boolean;
  isHostConn: boolean;
}

const initialState: ACOWState = {
  peer: null,
  player: { peerId: null, username: null, points: 0, connection: {tx: null, rx: null} },
  host: null,
  //isHosting: false,
  hostConnection: {tx: null, rx: null},
  roomId: null,
  peers: [],
  gameStarted: false,
  turn: 0,
  turnsOrder: [],
  round: { number: -1, end: null, drafter: null, word: null, guessers: [], messages: [] },
};

const acowSlice = createSlice({
  name: 'acowApp',
  initialState,
  reducers: {
    setPeer: {
      reducer(state, action: PayloadAction<Peer>) {
        if (action.payload) {
          state.peer = action.payload;
        }
      },
      prepare(payload: Peer, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setPeerId: {
      reducer(state, action: PayloadAction<string>) {
        if (action.payload) {
          state.player.peerId = action.payload;
        }
      },
      prepare(payload: string, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    updateRoomInfos: {
      reducer(state, action: PayloadAction<UpdateRoomInfosPayload>) {
        state.gameStarted = action.payload.gameStarted;
        state.turnsOrder = action.payload.turnsOrder;
      },
      prepare(payload: UpdateRoomInfosPayload, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setGameCreated: {
      reducer(state, action: PayloadAction<SetGameCreatedPayload>) {
        if (action.payload.roomId && action.payload.username) {
          state.player.username = action.payload.username;
          state.roomId = action.payload.roomId;
          state.host = "0";
        }
      },
      prepare(payload: SetGameCreatedPayload, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setGameJoined: {
      reducer(state, action: PayloadAction<SetGameJoinedPayload>) {
        if (action.payload.roomId && action.payload.username && action.payload.host) {
          state.player.username = action.payload.username;
          state.roomId = action.payload.roomId;
          state.host = action.payload.host;
        }
      },
      prepare(payload: SetGameJoinedPayload, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setGameStarted: {
      reducer(state, action: PayloadAction<boolean>) {
        if (action.payload) {
          state.gameStarted = action.payload
        }
      },
      prepare(payload: boolean, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    addPeer: {
      reducer(state, action: PayloadAction<Player>) {
        state.peers.push(action.payload)
      },
      prepare(payload: Player, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    addPeerConnection: {
      reducer(state, action: PayloadAction<AddPeerConnectionPayload>) {
        if (action.payload.isHostConn) {
          // player -> host connection
          if (action.payload.isTx) {
            state.hostConnection.tx = action.payload.connection;
          } else {
            state.hostConnection.rx = action.payload.connection;
          }
        } else {
          // host -> player
          const p = state.peers.find(p => p.peerId === action.payload.remotePeerId);
          if (p) {
            if (!p.connection.tx && action.payload.isTx) {
              p.connection.tx = action.payload.connection;
            } else if (!p.connection.rx && !action.payload.isTx) {
              p.connection.rx = action.payload.connection;
            }
          } else {
            console.error("remote player without peerId = ", action.payload.remotePeerId, "not found");
          }
        }
      },
      prepare(payload: AddPeerConnectionPayload, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setStartRoundData: {
      reducer(state, action: PayloadAction<SetStartRoundDataPayload>) {
        if (action.payload) {

          state.round.end = action.payload.endTimestamp;
          state.round.word = action.payload.word;
        }
      },
      prepare(payload: SetStartRoundDataPayload, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    addGuesser: {
      reducer(state, action: PayloadAction<string>) {
        if (action.payload) {
          state.round.guessers.push(action.payload);
        }
      },
      prepare(payload: string, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    addChatMessage: {
      reducer(state, action: PayloadAction<ChatMessage>) {
        if (action.payload) {
          if (action.payload.guessed) {
            state.round.messages.push({...action.payload, text: "GUESSED THE WORD!"});
          } else {
            state.round.messages.push(action.payload);
          }
        }
      },
      prepare(payload: ChatMessage, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    }
  }
});

export const {
  setPeer,
  setPeerId,
  updateRoomInfos,
  setGameCreated,
  setGameJoined,
  setGameStarted,
  addPeerConnection,
  addPeer,
  setStartRoundData,
  addGuesser,
  addChatMessage,
} = acowSlice.actions;

export default acowSlice.reducer;
export type {ACOWState, Player, Round};
