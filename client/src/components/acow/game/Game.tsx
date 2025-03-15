import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import Chat from "@/components/acow/game/Chat.tsx";
import Guesser from "@/components/acow/game/Guesser.tsx";
import Drafter from "@/components/acow/game/drafter/Drafter.tsx";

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
    <div className="flex h-screen bg-gray-50">
      {/* Left sidebar - Player list */}
      <div className="w-64 bg-white border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-lg">Players</h2>
          <p className="text-sm text-gray-500">Guess the word!</p>
        </div>
        <ScrollArea className="h-full">
          <div className="p-4 space-y-3">
            {acow.peers.map((player) => (
              <div key={player.username} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div
                    className={`w-2 h-2 rounded-full mr-2 ${player.username === acow.turnsOrder[acow.turn] ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="font-medium">{player.username}</span>
                </div>
                <span className="text-sm text-gray-500">{player.points}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Middle section - Canvas */}
      <div className="flex-1 flex flex-col">

        { listenersReady ?
          (isPlayerTurn ? <Drafter/> : <Guesser/>)
          : null
        }
      </div>

      <Chat sendEnabled={!isPlayerTurn}/>
    </div>
  );
};

export default Game;