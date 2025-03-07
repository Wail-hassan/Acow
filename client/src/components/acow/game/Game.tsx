import Drafter from "@/components/acow/game/Drafter.tsx";
import {useEffect, useState} from "react";
import {useSelector} from "react-redux";
import Guesser from "@/components/acow/game/Guesser.tsx";
import {RootState} from "@/logic/store/store.ts";

const Game = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean | null>(null);
  const [listenersReady, setListenersReady] = useState<boolean>(false);

  useEffect(() => {
    if (acow.player.username === acow.turnsOrder[acow.turn]) {
      setIsPlayerTurn(true);
    } else {
      setIsPlayerTurn(false);
    }
  }, [acow.player.username, acow.turn, acow.turnsOrder]);

  // rx
  useEffect(() => {
    if (!listenersReady) {
      if (acow.host === "0") {
        acow.peers.forEach(p => {
          p.connection.rx?.on('data', (data) => {
            console.log("received from player: ", data);
          });
        })
      } else {
        acow.hostConnection.rx?.on('data', (data) => {
          console.log("received from host: ", data);
        });
      }

      // wait for listeners to listen for data entries
      const timout = setTimeout(()=> {
        setListenersReady(true);
      }, 2000);
      return () => clearTimeout(timout);
    }
  }, [acow.host, acow.hostConnection.rx, acow.peers, listenersReady]);

  // tx
  useEffect(() => {
    if (listenersReady) {
      if (acow.host === "0") {
        acow.peers.forEach(p => {
          p.connection.tx?.send("hi from host");
        })
      } else {
        acow.hostConnection.tx?.send("hi from player");
      }
    }
  }, [acow.host, acow.hostConnection, acow.hostConnection.tx, acow.peers, listenersReady]);

  return (
    <>
      {isPlayerTurn !== null && isPlayerTurn ? <Drafter/> : <Guesser/>}
    </>
  )
}

export default Game;