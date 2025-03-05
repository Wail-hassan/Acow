import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { IS_PROD, SERVER_PATH } from "@/env.ts";
import LoginPage from "@/Pages/LoginPage";
import GamePage from "@/Pages/GamePage";
import RoomPage from "@/Pages/RoomPage";
import { useSelector } from "react-redux";
import { RootState } from "./logic/store/store";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = useSelector((state: RootState) => state.acow.roomId !== null);
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

const AppRouter = () => {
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