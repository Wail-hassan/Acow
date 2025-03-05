import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import Header from "@/components/Header.tsx";
import {IS_PROD, SERVER_PATH} from "@/env.ts";
import Menu from "@/components/acow/Menu.tsx";

const AppRouter = () => {

  return (
    <BrowserRouter basename={IS_PROD ? SERVER_PATH : ""}>
      <Header/>
      <Routes>
        <Route path="/" element={<Menu/>}/>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;