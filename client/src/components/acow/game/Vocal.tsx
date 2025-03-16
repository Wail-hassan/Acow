import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/logic/store/store';
import { Mic, MicOff } from 'lucide-react';
import {MediaConnection} from "peerjs"; // Optionnel pour les icônes

interface VoiceChatProps {
  className?: string;
}

const VoiceChat: React.FC<VoiceChatProps> = ({ className }) => {
  const acow = useSelector((state: RootState) => state.acow);

  // Références pour gérer l'audio
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioElementsRef = useRef<{[key: string]: HTMLAudioElement}>({});

  // États pour l'UI
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [connectedPeers, setConnectedPeers] = useState<string[]>([]);

  // Initialisation du microphone
  const initializeLocalStream = useCallback(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        .then((stream) => {
          localStreamRef.current = stream;
          console.log('Microphone initialized');
        })
        .catch((err) => {
          console.error('Failed to get local audio stream', err);
          setAudioError('Impossible d\'accéder au microphone. Vérifiez vos permissions.');
        });
    } else {
      setAudioError('Votre navigateur ne supporte pas le partage audio.');
    }
  }, []);

  // Couper/Activer le micro
  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      const newMuteState = !isMuted;

      audioTracks.forEach(track => {
        track.enabled = !newMuteState;
      });

      setIsMuted(newMuteState);
    }
  }, [isMuted]);

  // Établir la connexion audio avec un pair
  const connectToPeer = useCallback((remotePeerId: string) => {
    if (!acow.peer || !localStreamRef.current || !acow.player.peerId || remotePeerId === acow.player.peerId) return;

    // Éviter les connexions multiples au même pair
    if (connectedPeers.includes(remotePeerId)) {
      console.log(`Already connected to ${remotePeerId}`);
      return;
    }

    console.log(`Calling ${remotePeerId} for audio`);

    try {
      const call = acow.peer.call(remotePeerId, localStreamRef.current);

      call.on('stream', (remoteStream) => {
        console.log(`Received audio stream from ${remotePeerId}`);

        // Créer un élément audio pour ce flux
        let audioElement = audioElementsRef.current[remotePeerId];
        if (!audioElement) {
          audioElement = new Audio();
          audioElement.autoplay = true;
          audioElementsRef.current[remotePeerId] = audioElement;
        }

        audioElement.srcObject = remoteStream;
        audioElement.play().catch(err => {
          console.error('Error playing audio:', err);
        });

        // Ajouter à la liste des pairs connectés
        setConnectedPeers(prev => [...prev, remotePeerId]);
      });

      call.on('close', () => {
        console.log(`Audio call with ${remotePeerId} closed`);
        cleanupPeerConnection(remotePeerId);
      });

      call.on('error', (err) => {
        console.error(`Error in audio call with ${remotePeerId}:`, err);
        cleanupPeerConnection(remotePeerId);
      });
    } catch (err) {
      console.error(`Failed to call ${remotePeerId}:`, err);
    }
  }, [acow.peer, acow.player.peerId, connectedPeers]);

  // Nettoyer une connexion audio
  const cleanupPeerConnection = useCallback((peerId: string) => {
    const audioElement = audioElementsRef.current[peerId];
    if (audioElement) {
      audioElement.pause();
      audioElement.srcObject = null;
      delete audioElementsRef.current[peerId];
    }

    setConnectedPeers(prev => prev.filter(id => id !== peerId));
  }, []);

  // Initialiser le microphone et gérer les appels entrants
  useEffect(() => {
    if (acow.peer && acow.player.peerId) {
      initializeLocalStream();

      // Écouter les appels entrants
      const handleIncomingCall = (call: MediaConnection) => {
        console.log(`Receiving audio call from ${call.peer}`);

        if (localStreamRef.current) {
          call.answer(localStreamRef.current);

          call.on('stream', (remoteStream: MediaStream) => {
            console.log(`Received incoming audio stream from ${call.peer}`);

            let audioElement = audioElementsRef.current[call.peer];
            if (!audioElement) {
              audioElement = new Audio();
              audioElement.autoplay = true;
              audioElementsRef.current[call.peer] = audioElement;
            }

            audioElement.srcObject = remoteStream;
            audioElement.play().catch(err => {
              console.error('Error playing incoming audio:', err);
            });

            // Ajouter à la liste des pairs connectés
            setConnectedPeers(prev => [...prev, call.peer]);
          });
        } else {
          console.error('Cannot answer call: no local stream available');
        }
      };

      acow.peer.on('call', handleIncomingCall);

      return () => {
        // Arrêter d'écouter les appels entrants
        acow.peer?.off('call', handleIncomingCall);

        // Nettoyer le flux audio local
        if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach(track => track.stop());
        }

        // Nettoyer tous les éléments audio
        // eslint-disable-next-line react-hooks/exhaustive-deps
        Object.keys(audioElementsRef.current).forEach(peerId => {
          cleanupPeerConnection(peerId);
        });
      };
    }
  }, [acow.peer, acow.player.peerId, initializeLocalStream, cleanupPeerConnection]);

  // Se connecter à tous les pairs disponibles
  useEffect(() => {
    if (acow.peer && localStreamRef.current && acow.peers && acow.peers.length > 0) {
      console.log('Connecting to all peers for audio');

      acow.peers.forEach(p => {
        if (p.peerId && p.peerId !== acow.player.peerId) {
          connectToPeer(p.peerId);
        }
      });
    }
  }, [acow.peer, acow.peers, acow.player.peerId, connectToPeer]);

  return (
    <div className={`voice-chat ${className || ''}`}>
      {audioError && (
        <div className="text-red-500 text-sm mb-2">
          {audioError}
        </div>
      )}

      <button
        onClick={toggleMute}
        className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
        title={isMuted ? 'Activer le micro' : 'Désactiver le micro'}
      >
        {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
      </button>

      <div className="text-xs text-gray-500 mt-1">
        {connectedPeers.length > 0
          ? `Chat vocal actif (${connectedPeers.length} connexions)`
          : 'Chat vocal en attente'}
      </div>
    </div>
  );
};

export default VoiceChat;