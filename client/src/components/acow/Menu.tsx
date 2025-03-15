import {useDispatch, useSelector} from 'react-redux';
import {ACOWState, setGameStarted, setPeerId, setRoundTurns, updatePeers} from "@/logic/store/acowSlice.ts";
import {AppDispatch, RootState, store} from "@/logic/store/store.ts";
import RoomMenu from "@/components/acow/RoomMenu.tsx";
import Game from "@/components/acow/Game.tsx";
import {useCallback, useEffect, useState} from "react";
import RoomPlayersListHorizontal from "@/components/acow/RoomPlayersListHorizontal.tsx";
import {Button} from "@/components/ui/button.tsx";
import Peer from "peerjs";

const Menu = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();

  const [peer, setPeer] = useState<Peer | null>(null);
  const [serverConnected, setServerConnected] = useState(false);

  const [showRoomMenu, setShowRoomMenu] = useState<boolean>(true);
  const [showStartGame, setShowStartGame] = useState<boolean>(false);

  const handleStartGame = useCallback(() => {
    if (!acow.roomId || !acow.player.peerId) {
      // todo cch: display error
      return;
    }

    fetch('/acow/game/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': "application/json",
      },
      body: JSON.stringify({roomId: acow.roomId, peerId: acow.player.peerId}),
    }).then(res => res.json())
      .then(json => {
        if (json.roomId) {
          dispatch(setGameStarted(true));
          setShowRoomMenu(false);
        }
      }).catch(err => console.error(err));
  }, [dispatch, acow.roomId, acow.player.peerId]);

  const getRoomInfos = useCallback((roomId: string, peerId: string) => {
    fetch('/acow/room/get-infos', {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        'Accept': "application/json",
      },
      body: JSON.stringify({roomId, peerId}),
    }).then(res => res.json())
      .then(json => {
        if (json.peers && typeof json.gameStarted === "boolean" && json.turns) {
          dispatch(updatePeers(json.peers));
          dispatch(setGameStarted(json.gameStarted));

          dispatch(setRoundTurns(json.turns));
        }
      }).catch(err => console.error(err));
  }, [dispatch]);

  const setupPeerConnection = useCallback((peerId: string) => {
    if (serverConnected) {
      const conn = peer!.connect(peerId);

      // ongoing connection to a player in the room
      conn.on('open', () => {
        console.log('Connection opened!');
        conn.send('Hello from peer!');
      });
      conn.on('data', (data) => {
        console.log('Received:', data);
      });

      // incoming connection to a player in the room
      peer!.on('connection', (incomingConn) => {
        incomingConn.on('open', () => {
          incomingConn.send("Hello from the other side!");
        });
        incomingConn.on('data', (data) => {
          const acowState: ACOWState = store.getState().acow;
          if (acowState.roundTurns[0] === incomingConn.connectionId) {
            console.log("received canvas state", data);
          }
        });
      });
    }
  }, [peer, serverConnected]);

  const setupServerConnection = useCallback(() => {
    peer!.on('open', (id) => {
      setServerConnected(true);
      console.log('peer id:', id);
      dispatch(setPeerId(id));

      const interval = setInterval(() => {
        const acowState: ACOWState = store.getState().acow;
        if (acowState.gameStarted) {
          console.log("game started")
          for (const p of store.getState().acow.peers) {
            if (p.peerId) {
              //setupPeerConnection(p.peerId);
            }
          }
          clearInterval(interval);
        }

        const {roomId, peerId} = {
          roomId: acowState.roomId,
          peerId: acowState.player.peerId,
        };
        if (roomId && peerId) {
          getRoomInfos(roomId, peerId);
        }
      }, 1000)
    });

    peer!.on('error', (err) => {
      console.error('error connecting to the server', err);
    });
  }, [dispatch, getRoomInfos, peer]);

  useEffect(() => {
    if (!peer || peer.disconnected) {
      setPeer(new Peer({
        //todo: cch
        //host: window.location.hostname,
        host: 'localhost',
        port: 9000,
        path: '/peerjs',
      }));
    }

    if (peer && (!serverConnected || peer.disconnected)) {
      setupServerConnection();
    }
  }, [peer, setupPeerConnection, dispatch, getRoomInfos, serverConnected, setupServerConnection]);

  return (
    <div className="w-full h-full">
      {acow.roomId && acow.gameStarted ? <Game/> :
        (
          <>
            {!showRoomMenu && acow.peers && <RoomPlayersListHorizontal/>}
            {showRoomMenu && <RoomMenu setShowStartGame={setShowStartGame} setShowRoomMenu={setShowRoomMenu}/>}
            {showStartGame && <Button onClick={handleStartGame}>Start Game</Button>}
          </>
        )
      }
    </div>
  );
};

export default Menu;