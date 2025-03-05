import RoomPlayersListHorizontal from '@/components/acow/RoomPlayersListHorizontal';
import { Button } from '@/components/ui/button';
import {setGameStarted, setRoundTurns, updatePeers} from '@/logic/store/acowSlice';
import { AppDispatch, RootState } from '@/logic/store/store';
import {useCallback, useEffect} from 'react';
import { useDispatch, useSelector } from 'react-redux';

const RoomPage = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();

  const handleStartGame = useCallback(() => {
      if (!acow.roomId || !acow.player.peerId) {
          throw new Error('roomId or peerId is null');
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
  
  return (
    <div>
      <h1>room</h1>
      <RoomPlayersListHorizontal/>
      {acow.player.isHost && <Button onClick={handleStartGame}>Start Game</Button>}
      </div>
  );
};

export default RoomPage;
