import RoomPlayersListHorizontal from '@/components/acow/RoomPlayersListHorizontal';
import {setGameStarted, setRoundTurns, updatePeers} from '@/logic/store/acowSlice';
import { AppDispatch, RootState } from '@/logic/store/store';
import {useCallback, useEffect} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StartGameBtn from "@/components/acow/StartGameBtn.tsx";
import {useNavigate} from "react-router-dom";

const RoomPage = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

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

  // connected to the server -> wait for game to start
  useEffect(() => {
    const interval = setInterval(() => {
      if (acow.gameStarted) {
        clearInterval(interval);
        navigate('/game');
      }
      if (acow.roomId && acow.player.peerId) {
        getRoomInfos(acow.roomId, acow.player.peerId);
      }
    }, 1000)
  }, [acow.gameStarted, acow.player.peerId, acow.roomId, getRoomInfos]);
  
  return (
    <div>
      <h1>room</h1>
      <RoomPlayersListHorizontal/>
      {acow.player.isHost && <StartGameBtn/>}
      </div>
  );
};

export default RoomPage;
