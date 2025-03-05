import {createSlice, PayloadAction} from "@reduxjs/toolkit";

interface ACOWState {
  player: Player;
  roomId: string | null;
  peers: Player[];
  gameStarted: boolean;
  roundTurns: string[];
}

interface Player {
  peerId: string | null;
  username: string | null;
  points: number;
  isHost: boolean;
}

interface SetGameActionPayload {
  username: string;
  roomId: string;
}

const initialState: ACOWState = {
  player: { peerId: null, username: null, points: 0, isHost: false},
  roomId: null,
  peers: [],
  gameStarted: false,
  roundTurns: [],
};

const acowSlice = createSlice({
  name: 'acowApp',
  initialState,
  reducers: {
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
    updatePeers: {
      reducer(state, action: PayloadAction<Player[]>) {
        if (action.payload) {
          state.peers = action.payload;
        }
      },
      prepare(payload: Player[], noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setGameCreated: {
      reducer(state, action: PayloadAction<SetGameActionPayload>) {
        if (action.payload.roomId && action.payload.username) {
          state.player.isHost = true;
          state.player.username = action.payload.username;
          state.roomId = action.payload.roomId;
        }
      },
      prepare(payload: SetGameActionPayload, noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
    setGameJoined: {
      reducer(state, action: PayloadAction<SetGameActionPayload>) {
        if (action.payload.roomId && action.payload.username) {
          state.player.isHost = false;
          state.player.username = action.payload.username;
          state.roomId = action.payload.roomId;
        }
      },
      prepare(payload: SetGameActionPayload, noEmit: boolean = true) {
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
    setRoundTurns: {
      reducer(state, action: PayloadAction<string[]>) {
        if (action.payload) {
          state.roundTurns = action.payload;
        }
      },
      prepare(payload: string[], noEmit: boolean = true) {
        return {payload, meta: { noEmit }}
      }
    },
  }
});

export const {
  setPeerId,
  updatePeers,
  setGameCreated,
  setGameJoined,
  setGameStarted,
  setRoundTurns,
} = acowSlice.actions;

export default acowSlice.reducer;
export type {ACOWState, Player};
