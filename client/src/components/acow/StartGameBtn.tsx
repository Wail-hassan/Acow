import { Button } from "@/components/ui/button.tsx";
import { useCallback } from "react";
import { setGameStarted } from "@/logic/store/acowSlice.ts";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/logic/store/store.ts";
import {IS_PROD} from "@/env.ts";

const StartGameBtn = () => {
  const dispatch = useDispatch<AppDispatch>();
  const acow = useSelector((state: RootState) => state.acow);

  const handleStartGame = useCallback(() => {
    if (!acow.roomId || !acow.player.peerId) {
      console.log("Missing roomId or peerId");
      return;
    }

    fetch(IS_PROD ? '/acow/api/game/start' : '/api/game/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': "application/json",
      },
      body: JSON.stringify({ roomId: acow.roomId, peerId: acow.player.peerId }),
    })
      .then(res => {
         if (res.status === 403) {
            return res.json().then(json => {
              alert(`Error: ${json.error}`);
              throw new Error(`HTTP error! status: ${res.status}`);
            });
          }
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(json => {
        if (json.error) {
          console.error('Error starting game:', json.error);
        } else if (json.roomId) {
          dispatch(setGameStarted(true));
        }
      })
      .catch(err => console.error('Fetch error:', err));
  }, [acow.roomId, acow.player.peerId, dispatch]);

  return (
    <Button onClick={handleStartGame} variant="join">Start Game</Button>
  );
};

export default StartGameBtn;