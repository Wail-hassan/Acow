import {Button} from "@/components/ui/button.tsx";
import {useCallback} from "react";
import {setGameStarted} from "@/logic/store/acowSlice.ts";
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "@/logic/store/store.ts";

const StartGameBtn = () => {
  const dispatch = useDispatch<AppDispatch>();
  const acow = useSelector((state: RootState) => state.acow);

  const handleStartGame = useCallback(() => {
    if (!acow.roomId || !acow.player.peerId) {
      // todo cch: display error
      return;
    }

    fetch('/acow/api/game/start', {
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
    <Button onClick={handleStartGame}>Start Game</Button>
  )
}

export default StartGameBtn;