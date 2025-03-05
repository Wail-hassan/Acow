import {useDispatch, useSelector} from 'react-redux';
import {setGameStarted, setPeerId, setRoundTurns, updatePeers} from "@/logic/store/acowSlice.ts";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import RoomMenu from "@/components/acow/RoomMenu.tsx";
import Game from "@/components/acow/Game.tsx";
import {useCallback, useEffect, useState} from "react";
import RoomPlayersListHorizontal from "@/components/acow/RoomPlayersListHorizontal.tsx";
import Peer from "peerjs";
import StartGameBtn from "@/components/acow/StartGameBtn.tsx";

const Menu = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();

  const [peer, setPeer] = useState<Peer | null>(null);
  const [peersConnected, setPeersConnected] = useState(false);

  const [showRoomMenu, setShowRoomMenu] = useState<boolean>(true);
  const [showStartGame, setShowStartGame] = useState<boolean>(false);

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


  const setupRoomPeerConnection = useCallback((remotePeerId: string) => {
    if (acow.player.peerId) {
      const conn = peer!.connect(remotePeerId);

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
          if (acow.roundTurns[0] === incomingConn.connectionId) {
            console.log("received canvas state", data);
          }
        });
      });
    }
  }, [acow.player.peerId, acow.roundTurns, peer]);


  const setupServerConnection = useCallback(() => {
    peer!.on('open', (id) => {
      console.log('peer id:', id);
      dispatch(setPeerId(id));
    });

    peer!.on('error', (err) => {
      console.error('error connecting to the server', err);
    });
  }, [dispatch, peer]);

  // connect to the server and retrieve peer id
  useEffect(() => {
    if (!peer) {
      setPeer(new Peer({
        //todo: cch
        //host: window.location.hostname,
        host: 'localhost',
        port: 9000,
        path: '/peerjs',
      }));
    }

    if (peer && !acow.player.peerId) {
      setupServerConnection();
    }
  }, [peer, setupRoomPeerConnection, dispatch, getRoomInfos, setupServerConnection, acow.player.peerId]);


  // connected to the server -> wait for game to start
  useEffect(() => {
    const interval = setInterval(() => {
      if (acow.gameStarted) {
        clearInterval(interval);
      }
      if (acow.roomId && acow.player.peerId) {
        getRoomInfos(acow.roomId, acow.player.peerId);
      }
    }, 1000)
  }, [acow.gameStarted, acow.player.peerId, acow.roomId, getRoomInfos]);


  // game has started -> connect to all players in the room
  useEffect(() => {
    if (peer && acow.gameStarted && !peersConnected) {
      for (const p of acow.peers) {
        if (p.peerId) {
          setupRoomPeerConnection(p.peerId);
        }
      }
      setPeersConnected(true);
    }
  }, [acow.gameStarted, acow.peers, peer, peersConnected, setupRoomPeerConnection]);

 return (
    <div className="w-full h-full">
      {acow.roomId && acow.gameStarted ? <Game/> :
        (
          <>
            {!showRoomMenu && acow.peers && <RoomPlayersListHorizontal/>}
            {showRoomMenu && <RoomMenu setShowStartGame={setShowStartGame} setShowRoomMenu={setShowRoomMenu}/>}
            {showStartGame && <StartGameBtn/>}
          </>
        )
      }
    </div>
  );
};

export default Menu;