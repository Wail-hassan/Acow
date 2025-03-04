import { useSelector } from 'react-redux';
import {setGameStarted} from "@/logic/store/acowSlice.ts";
import {RootState, store} from "@/logic/store/store.ts";
import RoomMenu from "@/components/acow/RoomMenu.tsx";
import Game from "@/components/acow/Game.tsx";
import {useState} from "react";
import RoomPlayersListHorizontal from "@/components/acow/RoomPlayersListHorizontal.tsx";
import {Button} from "@/components/ui/button.tsx";

const Menu = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [showRoomMenu, setShowRoomMenu] = useState<boolean>(true);
  const [showStartGame, setShowStartGame] = useState<boolean>(false);

  const handleStartGame = () => {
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
          store.dispatch(setGameStarted(true));
          setShowRoomMenu(false);
        }
      }).catch(err => console.error(err));
  }

  return (
    <div className="w-full h-full">
      {acow.roomId && acow.gameStarted ? <Game/> :
        (
          <>
            {acow.peers && <RoomPlayersListHorizontal/>}
            {showRoomMenu && <RoomMenu setShowStartGame={setShowStartGame} setShowRoomMenu={setShowRoomMenu}/>}
            {showStartGame && <Button onClick={handleStartGame}>Start Game</Button>}
          </>
        )
      }
    </div>
  );
};

export default Menu;