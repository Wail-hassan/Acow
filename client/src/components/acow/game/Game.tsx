import {useState, useEffect, useCallback, useRef} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import Chat from "@/components/acow/game/Chat.tsx";
import Guesser from "@/components/acow/game/Guesser.tsx";
import Drafter from "@/components/acow/game/drafter/Drafter.tsx";
import {CanvasMsg, ChatMsg, GuessedMsg, RoundMessage, WordMsg} from "@/logic/game/peerMessage.ts";
import {addChatMessage, addGuesser, setStartRoundData} from "@/logic/store/acowSlice.ts";
import GamePlayersListVertical from "@/components/acow/game/GamePlayersListVertical.tsx";
import VoiceChat from "@/components/acow/game/VoiceChat.tsx";

const Game = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean | null>(null);
  const [listenersReady, setListenersReady] = useState<boolean>(false);
  const dispatch = useDispatch<AppDispatch>();
  const roundRef = useRef(acow.round);

  // canvas points
  const [canvasPoints, setCanvasPoints] = useState<Map<number, CanvasMsg>>(new Map());
  const [canvasPointsIndex, setCanvasPointsIndex] = useState(0);

  const addCanvasPoint = useCallback((canvasMsg: CanvasMsg) => {
    const points = new Map(canvasPoints);
    points.set(canvasPointsIndex, canvasMsg);
    setCanvasPointsIndex(canvasPointsIndex + 1);
    setCanvasPoints(points);
  }, [canvasPoints, canvasPointsIndex])

  const isDrafter = useCallback((username: string) => {
    return username === acow.turnsOrder[acow.turn];
  }, [acow.turn, acow.turnsOrder])

  const broadcastToGuessers = useCallback((msg: RoundMessage) => {
    //todo first aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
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

  // rx from host player
  const handleRxDataAsHost = useCallback((data: unknown) => {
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
        const canvasMsg: CanvasMsg = msg.content as CanvasMsg;
        if (broadcastToGuessers(msg)) {
          addCanvasPoint(canvasMsg);
          //dispatch(setCanvasState...)
        }
        break;
      }
      case "chat": {
        const chatMsg: ChatMsg = msg.content as ChatMsg;
        console.log("aaaaaaa", data)
        //if (isDrafter(msg.sender)) {
        //todo: check sender is drafter player
        if (msg.guessersOnly) {
          console.log("bbbbbbbbbbbb", data)
          // invalid guess returned from drafter -> broadcast chat message to guessers
          broadcastToGuessers(msg);
          dispatch(addChatMessage({id: chatMsg.id, sender: msg.sender, text: chatMsg.text}))
          break;
        }
        if (msg.drafterOnly) {
          console.log("ccccc", data)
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
  }, [acow.peers, acow.player.username, addCanvasPoint, broadcastToGuessers, broadcastToPlayers, broadcastValidGuess, dispatch, isDrafter, isValidGuess]);

  // rx from non-host player
  const handleRxDataAsNonHost = useCallback((data: unknown) => {
    const msg: RoundMessage = data as RoundMessage;
    switch (msg.type) {
      case "word": {
        const wordMsg = msg.content as WordMsg;
        dispatch(setStartRoundData({word: wordMsg.word, endTimestamp: wordMsg.endTimestamp}))
        break;
      }
      case "canvas": {
        const canvasMsg: CanvasMsg = msg.content as CanvasMsg;
        addCanvasPoint(canvasMsg);
        //console.log(canvasMsg);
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
  }, [acow.hostConnection.tx, acow.player.username, addCanvasPoint, dispatch, isDrafter, isValidGuess]);

  // rx
  useEffect(() => {
    roundRef.current = acow.round;
    if (!listenersReady) {
      if (acow.host === "0") {
        // host listens for messages coming from every peer
        acow.peers.forEach(p => {
          p.connection.rx?.on('data', (data) => {
            //console.log("received from player: ", data);
            handleRxDataAsHost(data);
          });
        })
      } else {
        acow.hostConnection.rx?.on('data', (data) => {
          //console.log("received from host: ", data);
          handleRxDataAsNonHost(data);
        });
      }

      // wait for listeners to listen for data entries
      const timout = setTimeout(()=> {
        setListenersReady(true);
      }, 2000);
      return () => clearTimeout(timout);
    }
  }, [acow.host, acow.hostConnection.rx, acow.hostConnection.tx, acow.peers, acow.player.username, acow.round, acow.round.word, acow.turn, acow.turnsOrder, broadcastToGuessers, broadcastToPlayers, broadcastValidGuess, dispatch, handleRxDataAsHost, handleRxDataAsNonHost, isDrafter, isValidGuess, listenersReady]);

  return (
    <div className="flex h-vh">
      <GamePlayersListVertical/>
      <VoiceChat />
      <div className="flex-1 flex flex-col">
        {listenersReady &&
          (isPlayerTurn ? <Drafter/> : <Guesser canvasPoints={canvasPoints} setCanvasPoints={setCanvasPoints}/>)
        }
      </div>

      <Chat sendEnabled={!isPlayerTurn}/>
    </div>
  );
};

export default Game;