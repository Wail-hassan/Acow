import Canvas from "@/components/acow/game/drafter/Canvas.tsx";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import WordPicker from "@/components/acow/game/drafter/WordPicker.tsx";
import {useEffect, useState} from "react";
import {RoundMessage} from "@/logic/game/peerMessage.ts";


const Drafter = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [roundStarted, setRoundStarted] = useState(false);

  useEffect(() => {
    if (acow.round.word && acow.round.end && !roundStarted) {
      const roundStartMsg: RoundMessage = {
        sender: acow.player.username!,
        type: "word",
        content: {
          word: acow.round.word.split('').map(() => '_').join(''),
          endTimestamp: acow.round.end
        }
      };
      if (acow.host !== "0") {
        // drafter isn't host -> send msg to host who will forward it to other peers
        acow.hostConnection.tx?.send(roundStartMsg);
      } else {
        // drafter is also host -> send msg to peers directly
        acow.peers.forEach(p => {
          p.connection.tx?.send(roundStartMsg);
        })
      }

      // todo: check for ack first
      setRoundStarted(true);
    }
  }, [acow.host, acow.hostConnection.tx, acow.peers, acow.round.word, acow.player.username, roundStarted, acow.round.end]);

  return (
    <>
      {
        acow.round.word ? (
          <>
            <div className="p-3 border-b border-gray-200">
              <h2 className="font-semibold text-lg">Draw: {acow.round.word}</h2>
            </div>
            <Canvas/>
          </>
        ) : <div className={"flex flex-col justify-center items-center h-64"}>
              <WordPicker/>
            </div>
      }

    </>
  )
};

export default Drafter;