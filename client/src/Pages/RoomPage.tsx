import RoomPlayersListHorizontal from '@/components/acow/RoomPlayersListHorizontal';
import { Button } from '@/components/ui/button';
import { setGameStarted } from '@/logic/store/acowSlice';
import { AppDispatch, RootState } from '@/logic/store/store';
import { useCallback } from 'react';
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
  
  return (
    <div>
      <h1>room</h1>
      <RoomPlayersListHorizontal/>
      {acow.player.isHost && <Button onClick={handleStartGame}>Start Game</Button>}
      </div>
  );
};

export default RoomPage;
