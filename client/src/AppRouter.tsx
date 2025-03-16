import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { IS_PROD, SERVER_PATH } from "@/env.ts";
import LoginPage from "@/pages/LoginPage";
import GamePage from "@/pages/GamePage";
import RoomPage from "@/pages/RoomPage";
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "./logic/store/store";
import {useEffect} from "react";
import Peer from "peerjs";
import {setPeer, setPeerId} from "@/logic/store/acowSlice.ts";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = useSelector((state: RootState) => state.acow.roomId !== null);
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

const AppRouter = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const dispatch = useDispatch<AppDispatch>();

  // connect to the server and retrieve peer id
  useEffect(() => {
    if (!acow.peer) {
      dispatch(setPeer(new Peer({
        //todo: cch
        //host: window.location.hostname,
        host: IS_PROD ? '192.168.74.155' : 'localhost',
        port: IS_PROD ? 80 : 9000,
        path: IS_PROD ? '/acow/peerjs/peerjs' : '/peerjs',
      })));
    }

    if (acow.peer && !acow.player.peerId) {
      acow.peer.on('open', (id) => {
        console.log("server connection peerId:", id);
        dispatch(setPeerId(id));
      });

      acow.peer.on('error', (err) => {
        console.error('error connecting to the server', err);
      });
    }
  }, [acow.peer, acow.player.peerId, dispatch]);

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