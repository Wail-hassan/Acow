import {useDispatch, useSelector} from 'react-redux';
import {setGameStarted, setPeerId, setRoundTurns, updatePeers} from "@/logic/store/acowSlice.ts";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import RoomMenu from "@/components/acow/RoomMenu.tsx";
import Game from "@/components/acow/Game.tsx";
import {useCallback, useEffect, useState, useRef} from "react";
import RoomPlayersListHorizontal from "@/components/acow/RoomPlayersListHorizontal.tsx";
import Peer from "peerjs";
import StartGameBtn from "@/components/acow/StartGameBtn.tsx";
import {IS_PROD} from "@/env.ts";

const Menu = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();

  const [peer, setPeer] = useState<Peer | null>(null);
  const [peersConnected, setPeersConnected] = useState(false);

  const [showRoomMenu, setShowRoomMenu] = useState<boolean>(true);
  const [showStartGame, setShowStartGame] = useState<boolean>(false);

  // Refs for managing audio
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioElementsRef = useRef<{[key: string]: HTMLAudioElement}>({});
  const [audioError, setAudioError] = useState<string | null>(null);

  // Initialize local audio stream
  const initializeLocalStream = useCallback(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true, video: false })
          .then((stream) => {
            localStreamRef.current = stream;
          })
          .catch((err) => {
            console.error('Failed to get local audio stream', err);
            setAudioError('Impossible d\'accéder au microphone. Vérifiez vos permissions.');
          });
    } else {
      setAudioError('Votre navigateur ne supporte pas le partage audio.');
    }
  }, []);

  // Setup room peer connection with audio sharing
  const setupRoomPeerConnection = useCallback((remotePeerId: string) => {
    if (!peer || !localStreamRef.current || !acow.player.peerId) return;

    // Establish data connection
    const conn = peer.connect(remotePeerId);

    // Establish media connection for audio
    const mediaConnection = peer.call(remotePeerId, localStreamRef.current);

    // Data connection handlers
    conn.on('open', () => {
      console.log('Data connection opened with', remotePeerId);
      conn.send('Hello from peer!');
    });

    conn.on('data', (data) => {
      console.log('Received data:', data);
    });

    // Media connection handlers
    mediaConnection.on('stream', (remoteStream) => {
      console.log('Received remote audio stream');

      // Create or update audio element for this peer
      let audioElement = audioElementsRef.current[remotePeerId];
      if (!audioElement) {
        audioElement = new Audio();
        audioElementsRef.current[remotePeerId] = audioElement;
      }

      audioElement.srcObject = remoteStream;
      audioElement.play().catch(err => {
        console.error('Error playing remote audio', err);
      });
    });

    mediaConnection.on('close', () => {
      // Clean up audio element
      const audioElement = audioElementsRef.current[remotePeerId];
      if (audioElement) {
        audioElement.pause();
        audioElement.srcObject = null;
        delete audioElementsRef.current[remotePeerId];
      }
    });

    // Incoming connections handler
    peer.on('call', (incomingCall) => {
      if (localStreamRef.current) {
        // Answer the call with our local stream
        incomingCall.answer(localStreamRef.current);

        incomingCall.on('stream', (remoteStream) => {
          console.log('Received incoming audio stream');

          let audioElement = audioElementsRef.current[incomingCall.peer];
          if (!audioElement) {
            audioElement = new Audio();
            audioElementsRef.current[incomingCall.peer] = audioElement;
          }

          audioElement.srcObject = remoteStream;
          audioElement.play().catch(err => {
            console.error('Error playing incoming audio', err);
          });
        });
      }
    });

  }, [peer, acow.player.peerId]);

  // Get room information from server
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

  // Setup server connection
  const setupServerConnection = useCallback(() => {
    peer!.on('open', (id) => {
      console.log('peer id:', id);
      dispatch(setPeerId(id));

      // Initialize local audio stream
      initializeLocalStream();
    });

    peer!.on('error', (err) => {
      console.error('error connecting to the server', err);
    });
  }, [dispatch, peer, initializeLocalStream]);

  // Connect to server and get peer ID
  useEffect(() => {
    if (!peer) {
      console.log("is prod:", IS_PROD);
      setPeer(new Peer({
        host: '192.168.74.155' /*'localhost'*/,
        port: 80,
        path: IS_PROD ? '/acow/peerjs' : '/peerjs',
        secure: false,
        debug: 3
      }));
    }

    if (peer && !acow.player.peerId) {
      setupServerConnection();
    }
  }, [peer, dispatch, setupServerConnection, acow.player.peerId]);

  // Periodically check room info
  useEffect(() => {
    const interval = setInterval(() => {
      if (acow.gameStarted) {
        clearInterval(interval);
      }
      if (acow.roomId && acow.player.peerId) {
        getRoomInfos(acow.roomId, acow.player.peerId);
      }
    }, 1000)

    return () => clearInterval(interval);
  }, [acow.gameStarted, acow.player.peerId, acow.roomId, getRoomInfos]);

  // Connect to all players in the room when game starts
  useEffect(() => {
    if (peer && acow.gameStarted && !peersConnected && localStreamRef.current) {
      for (const p of acow.peers) {
        if (p.peerId && p.peerId !== acow.player.peerId) {
          setupRoomPeerConnection(p.peerId);
        }
      }
      setPeersConnected(true);
    }
  }, [acow.gameStarted, acow.peers, peer, peersConnected, setupRoomPeerConnection, acow.player.peerId]);

  // Cleanup function
  useEffect(() => {
    return () => {
      // Stop local stream
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }

      // Close audio elements
      Object.values(audioElementsRef.current).forEach(audioElement => {
        audioElement.pause();
        audioElement.srcObject = null;
      });
    };
  }, []);

  return (
      <div className="w-full h-full">
        {audioError && (
            <div className="text-red-500 p-4">
              {audioError}
            </div>
        )}
        {acow.roomId && acow.gameStarted ? <Game/> :
            (
                <>
                  {!showRoomMenu && acow.peers && <RoomPlayersListHorizontal/>}
                  {showRoomMenu && <RoomMenu setShowStartGame={setShowStartGame} setShowRoomMenu={setShowRoomMenu}/>}
                  {showStartGame && <StartGameBtn/>}
                </>
            )
        }
      </div>
  );
};



export default Menu;