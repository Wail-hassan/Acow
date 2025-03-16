import RoomPlayersListHorizontal from '@/components/acow/RoomPlayersListHorizontal';
import {addPeer, addPeerConnection, updateRoomInfos} from '@/logic/store/acowSlice';
import { AppDispatch, RootState } from '@/logic/store/store';
import {useCallback, useEffect} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StartGameBtn from "@/components/acow/StartGameBtn.tsx";
import {useNavigate} from "react-router-dom";
import ShareButton from "@/components/acow/ShareButton.tsx";
import VoiceChat from "@/components/acow/game/VoiceChat.tsx";
import {IS_PROD} from "@/env.ts";

const RoomPage = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  useEffect(() => {
    if (acow.peer) {
      acow.peer.on('connection', (rxConnection) => {
        if (acow.host === "0") {
          dispatch(addPeerConnection({connection: rxConnection, remotePeerId: rxConnection.peer, isHostConn: false, isTx: false}));
        } else {
          dispatch(addPeerConnection({connection: rxConnection, remotePeerId: rxConnection.peer, isHostConn: true, isTx: false}));
        }
      })
    }
  }, [acow.host, acow.peer, acow.player.peerId, dispatch]);

  const getRoomInfos = useCallback((roomId: string, peerId: string) => {
    fetch(IS_PROD ? '/acow/api/room/get-infos' : '/api/room/get-infos', {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        'Accept': "application/json",
      },
      body: JSON.stringify({roomId, peerId}),
    }).then(res => res.json())
      .then(json => {
        if (acow.host === "0" && json.players) {
          // game host -> knows every player's peer id and username
          for (const plyr of json.players) {
            //todo opti: avoid double find (addPeerConnection)
            const p = acow.peers.find(p => p.peerId === plyr.peerId);
            if (!p) {
              dispatch(addPeer({...plyr, connection: {tx: null, rx: null}}));
            } else {
              if (!p.connection.tx) {
                const txConnection = acow.peer!.connect(plyr.peerId, { reliable: true });
                dispatch(addPeerConnection({connection: txConnection, remotePeerId: plyr.peerId, isHostConn: false, isTx: true}));
              }
            }
          }
        } else if (json.hostPeerId && json.playersUsername) {
          // game player -> only knows username of players + peer id / username of host
          for (const username of json.playersUsername) {
            const exists = acow.peers.some(p => p.username === username);
            if (!exists) {
              dispatch(addPeer({username, points: 0, connection: {tx: null, rx: null}, peerId: null}))
            }
          }

          if (!acow.hostConnection.tx) {
            const txConnection = acow.peer!.connect(json.hostPeerId, { reliable: true });
            dispatch(addPeerConnection({connection: txConnection, remotePeerId: json.hostPeerId, isHostConn: true, isTx: true}));
          }
        }
        if (typeof json.gameStarted === "boolean" && json.turnsOrder) {
          dispatch(updateRoomInfos({gameStarted: json.gameStarted, turnsOrder: json.turnsOrder}));
        }
      }).catch(err => console.error(err));
  }, [acow.host, acow.hostConnection.tx, acow.peer, acow.peers, dispatch]);

  // connected to the server -> wait for game to start + retrieve room infos
  useEffect(() => {
    if (!acow.gameStarted) {
      const interval = setInterval(() => {
        if (acow.roomId && acow.player.peerId) {
          getRoomInfos(acow.roomId, acow.player.peerId);
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      navigate('/game');
    }
  }, [acow.gameStarted, acow.player.peerId, acow.roomId, getRoomInfos, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
      <h1 className="text-4xl text-white text-center mt-4">
        room
      </h1>
      <RoomPlayersListHorizontal/>
      <VoiceChat/>
      <div className="flex justify-center items-center gap-4 p-4">
        {acow.host === "0" && <StartGameBtn/>}
        <ShareButton roomId={acow.roomId}/>
      </div>
    </div>
  );
};

export default RoomPage;
