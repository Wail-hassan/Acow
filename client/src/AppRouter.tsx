import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { IS_PROD, SERVER_PATH } from "@/env.ts";
import LoginPage from "@/Pages/LoginPage";
import GamePage from "@/Pages/GamePage";
import RoomPage from "@/Pages/RoomPage";
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "./logic/store/store";
import {useCallback, useEffect, useState} from "react";
import Peer from "peerjs";
import {setPeerId} from "@/logic/store/acowSlice.ts";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = useSelector((state: RootState) => state.acow.roomId !== null);
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

const AppRouter = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [peer, setPeer] = useState<Peer | null>(null);
  const dispatch = useDispatch<AppDispatch>();

  const setupServerConnection = useCallback(() => {
    peer!.on('open', (id) => {
      console.log('peer id:', id);
      dispatch(setPeerId(id));
    });

    peer!.on('error', (err) => {
      console.error('error connecting to the server', err);
    });
  }, [dispatch, peer]);

  useEffect(() => {
    if (!peer) {
      setPeer(new Peer({
        //todo: cch
        //host: window.location.hostname,
        host: 'localhost',
        port: 9000,
        path: '/peerjs',
      }));
    }

    if (peer && !acow.player.peerId) {
      setupServerConnection();
    }
  }, [acow.player.peerId, peer, setupServerConnection]);

  return (
    <BrowserRouter basename={IS_PROD ? SERVER_PATH : ""}>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/room" 
          element={
            <ProtectedRoute>
              <RoomPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/game" 
          element={
            <ProtectedRoute>
              <GamePage />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter;