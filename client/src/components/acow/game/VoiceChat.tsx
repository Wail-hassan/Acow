import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/logic/store/store.ts';
import { MicIcon, MicOffIcon } from 'lucide-react'; // Assuming you're using lucide-react for icons

const VoiceChat: React.FC = () => {
  const acow = useSelector((state: RootState) => state.acow);

  // Refs for managing audio
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioElementsRef = useRef<{[key: string]: HTMLAudioElement}>({});
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Initialize local audio stream
  const initializeLocalStream = useCallback(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        .then((stream) => {
          localStreamRef.current = stream;
          // Set initial mute state
          setMuteState(isMuted);
        })
        .catch((err) => {
          console.error('Failed to get local audio stream', err);
          setAudioError('Impossible d\'accéder au microphone. Vérifiez vos permissions.');
        });
    } else {
      setAudioError('Votre navigateur ne supporte pas le partage audio.');
    }
  }, [isMuted]);

  // Set up connections when peers change
  useEffect(() => {
    // Init local stream if we have a peer ID but no stream yet
    if (acow.player.peerId && !localStreamRef.current) {
      initializeLocalStream();
    }

    // Connect to peers with audio when peers are available and we have our stream
    if (acow.peers.length > 0 && acow.player.peerId && localStreamRef.current && acow.peer) {
      // Setup receiving calls
      acow.peer.on('call', (incomingCall) => {
        if (localStreamRef.current) {
          // Answer the call with our local stream
          incomingCall.answer(localStreamRef.current);

          incomingCall.on('stream', (remoteStream) => {
            console.log('Received incoming audio stream from', incomingCall.peer);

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

      // Connect to each peer
      acow.peers.forEach(peer => {
        if (peer.peerId && peer.peerId !== acow.player.peerId && localStreamRef.current && acow.peer) {
          // Check if we already have an audio element for this peer
          if (!audioElementsRef.current[peer.peerId]) {
            console.log('Establishing media connection with', peer.peerId);

            // Call the peer with our stream
            const mediaConnection = acow.peer.call(peer.peerId, localStreamRef.current);

            mediaConnection.on('stream', (remoteStream) => {
              console.log('Received remote audio stream from', peer.peerId);

              let audioElement = audioElementsRef.current[peer.peerId!];
              if (!audioElement) {
                audioElement = new Audio();
                audioElementsRef.current[peer.peerId!] = audioElement;
              }

              audioElement.srcObject = remoteStream;
              audioElement.play().catch(err => {
                console.error('Error playing remote audio', err);
              });
            });
          }
        }
      });
    }

    // Cleanup function
    return () => {
      // We don't close connections here as they should persist
      // throughout the game session
    };
  }, [acow.peers, acow.player.peerId, acow.peer, initializeLocalStream]);

  // Handle muting/unmuting
  const toggleMute = useCallback(() => {
    setIsMuted(!isMuted);
    setMuteState(!isMuted);
  }, [isMuted]);

  // Update tracks based on mute state
  const setMuteState = useCallback((muted: boolean) => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !muted;
      });
    }
  }, []);

  // Cleanup when component unmounts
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
    <div className="voice-chat">
      {audioError && (
        <div className="text-red-500 text-sm p-2 bg-red-100 rounded">
          {audioError}
        </div>
      )}

      <button
        onClick={toggleMute}
        className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
        title={isMuted ? "Unmute microphone" : "Mute microphone"}
      >
        {isMuted ? <MicOffIcon size={20} /> : <MicIcon size={20} />}
      </button>

      <div className="text-xs mt-1 text-gray-500">
        {acow.peers.length} connected {acow.peers.length === 1 ? 'player' : 'players'}
      </div>
    </div>
  );
};

export default VoiceChat;