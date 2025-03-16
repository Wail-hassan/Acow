import {useState, useEffect, useCallback, useRef} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import Chat from "@/components/acow/game/Chat.tsx";
import Guesser from "@/components/acow/game/Guesser.tsx";
import Drafter from "@/components/acow/game/drafter/Drafter.tsx";
import {ChatMsg, GuessedMsg, RoundMessage, WordMsg} from "@/logic/game/peerMessage.ts";
import {addChatMessage, addGuesser, setStartRoundData} from "@/logic/store/acowSlice.ts";
import GamePlayersListVertical from "@/components/acow/game/GamePlayersListVertical.tsx";

const Game = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean | null>(null);
  const [listenersReady, setListenersReady] = useState<boolean>(false);
  const dispatch = useDispatch<AppDispatch>();

  const roundRef = useRef(acow.round);

  const isDrafter = useCallback((username: string) => {
    return username === acow.turnsOrder[acow.turn];
  }, [acow.turn, acow.turnsOrder])

  const broadcastToGuessers = useCallback((msg: RoundMessage) => {
    if (isDrafter(msg.sender)) {
      acow.peers.forEach(guesser => {
        if (!isDrafter(guesser.username!)) {
          guesser.connection.tx!.send(msg);
        }
      })
      return true;
    }
    return false;
  }, [acow.peers, isDrafter])

  const broadcastToPlayers = useCallback((msg: RoundMessage) => {
    acow.peers.forEach(guesser => {
      guesser.connection.tx!.send({...msg});
    })
  }, [acow.peers]);

  const isValidGuess = useCallback((guess: string) => {
    return guess === roundRef.current.word;
  }, []);

  const broadcastValidGuess = useCallback((id: string, guesser: string) => {
    const guessedMsg: RoundMessage = {
      sender: acow.player.username!,
      type: "guessed",
      content: {id, guesser}
    };
    broadcastToGuessers(guessedMsg)
  }, [acow.player.username, broadcastToGuessers]);

  useEffect(() => {
    if (acow.player.username && !listenersReady) {
      if (isDrafter(acow.player.username)) {
        setIsPlayerTurn(true);
      } else {
        setIsPlayerTurn(false);
      }
    }
  }, [acow.player.username, acow.turn, acow.turnsOrder, isDrafter, listenersReady]);

  // rx
  useEffect(() => {
    roundRef.current = acow.round;
    if (!listenersReady) {
      if (acow.host === "0") {
        // host listens for messages coming from every peer
        acow.peers.forEach(p => {
          p.connection.rx?.on('data', (data) => {
            console.log("received from player: ", data);
            const msg: RoundMessage = data as RoundMessage;
            switch (msg.type) {
              case "word": {
                if (broadcastToGuessers(msg)) {
                  const wordMsg: WordMsg = msg.content as WordMsg;
                  dispatch(setStartRoundData({word: wordMsg.word, endTimestamp: wordMsg.endTimestamp}));
                }
                break;
              }
              case "canvas": {
                /*
                if (broadcastToGuessers(msg)) {
                  dispatch(setCanvasState...)
                }
                 */
                break;
              }
              case "chat": {
                const chatMsg: ChatMsg = msg.content as ChatMsg;
                //if (isDrafter(msg.sender)) {
                //todo: check sender is drafter player
                if (msg.guessersOnly) {
                  // invalid guess returned from drafter -> broadcast chat message to guessers
                  broadcastToGuessers(msg);
                  dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, text: chatMsg.text}))
                  break;
                }
                if (msg.drafterOnly) {
                  // guess from guessers
                  if (isDrafter(acow.player.username!)) {
                    // host is drafter
                    if (isValidGuess(chatMsg.text)) {
                      dispatch(addGuesser(msg.sender));
                      dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, guessed: true}))
                      broadcastValidGuess(chatMsg.id, msg.sender);
                    } else {
                      dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, text: chatMsg.text}))
                      broadcastToPlayers(msg);
                    }
                  } else {
                    // host isn't drafter -> forward to drafter
                    const drafterTx = acow.peers.find(p => isDrafter(p.username!));
                    if (!drafterTx) {
                      //todo: show error
                      console.error("couldn't retrieve drafter tx connection");
                      return;
                    }
                    drafterTx.connection.tx?.send({...msg});
                  }
                }
                break;
              }
              case "guessed": {
                const guessedMsg = msg.content as GuessedMsg;
                dispatch(addGuesser(guessedMsg.guesser));
                dispatch(addChatMessage({id: guessedMsg.id, sender: guessedMsg.guesser, guessed: true}))
                broadcastToGuessers(msg);
                break;
              }
              default: console.error("received incorrect msg:", data);
            }
          });
        })
      } else {
        acow.hostConnection.rx?.on('data', (data) => {
          console.log("received from host: ", data);
          const msg: RoundMessage = data as RoundMessage;
          switch (msg.type) {
            case "word": {
              const wordMsg = msg.content as WordMsg;
              dispatch(setStartRoundData({word: wordMsg.word, endTimestamp: wordMsg.endTimestamp}))
              break;
            }
            case "canvas": {
              // append canvas state
              break;
            }
            case "chat": {
              const chatMsg = msg.content as ChatMsg;
              if (isDrafter(acow.player.username!)) {
                // player is the drafter
                if (isValidGuess(chatMsg.text)) {
                  dispatch(addGuesser(msg.sender));
                  dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, guessed: true}))
                  acow.hostConnection.tx?.send({
                    sender: acow.player.username!,
                    type: "guessed",
                    content: {id: chatMsg.id, guesser: msg.sender}
                  });
                } else {
                  dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, text: chatMsg.text}));
                  acow.hostConnection.tx?.send({sender: msg.sender, type: "chat", guessersOnly: true, content: chatMsg});
                }
              } else {
                // player isn't the drafter
                dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, text: chatMsg.text}));
              }
              break;
            }
            case "guessed": {
              if (!isDrafter(acow.player.username!)) {
                // player isn't the drafter
                const guessedMsg = msg.content as GuessedMsg;
                dispatch(addGuesser(guessedMsg.guesser));
                dispatch(addChatMessage({id: guessedMsg.id, sender: guessedMsg.guesser, guessed: true}))
              } else {
                // player is the drafter -> drafter shouldn't received guessed msg
                console.error("guesser received guessed msg", data);
              }
              break;
            }
            default: console.error("received incorrect msg:", data);
          }
        });
      }

      // wait for listeners to listen for data entries
      const timout = setTimeout(()=> {
        setListenersReady(true);
      }, 1000);
      return () => clearTimeout(timout);
    }
  }, [acow.host, acow.hostConnection.rx, acow.hostConnection.tx, acow.peers, acow.player.username, acow.round, acow.round.word, acow.turn, acow.turnsOrder, broadcastToGuessers, broadcastToPlayers, broadcastValidGuess, dispatch, isDrafter, isValidGuess, listenersReady]);

  // tx
  /*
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
   */


  return (
    <div className="flex h-screen bg-gray-50">
      <GamePlayersListVertical/>

      {/* Middle section - Canvas */}
      <div className="flex-1 flex flex-col">
        {listenersReady ?
          (isPlayerTurn ? <Drafter/> : <Guesser/>)
          : null
        }
      </div>

      <Chat sendEnabled={!isPlayerTurn}/>
    </div>
  );
};

export default Game;