import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import {QuestionPage} from "@/components/question/QuestionPage.tsx";
import {Event} from "@/components/event/Event.tsx";
import {ReactElement} from "react";
import Events from "@/components/event/Events.tsx";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import Header from "@/components/Header.tsx";
import {IS_PROD, SERVER_PATH} from "@/env.ts";
import Menu from "@/components/acow/Menu.tsx";

const ProtectedRoute = (
  { children, isAdmin } : {children: ReactElement, isAdmin: boolean}
) => {
  const currentEvent = useSelector((state: RootState) => state.events.currentEvent) ?? '';

  //todo: auth

  if (!isAdmin) {
    return <Navigate to={"/event/" + currentEvent}  />;
  }

  return children;
};

const AppRouter = ({isAdmin}: {isAdmin: boolean}) => {

  return (
    <BrowserRouter basename={IS_PROD ? SERVER_PATH : ""}>
      <Header isAdmin={isAdmin}/>
      <Routes>
        <Route path="/" element={<Menu/>}/>

        <Route path="/admin">
          <Route
            path="events"
            element={
              <ProtectedRoute isAdmin={isAdmin}>
                <Events isAdmin={true}/>
              </ProtectedRoute>
            }
          />
          <Route
            path="event/:eventId"
            element={
              <ProtectedRoute isAdmin={isAdmin}>
                <Event isAdmin={true} />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route
          path="/event/:eventId"
          element={<Event isAdmin={isAdmin}/>}
        />

        <Route
          path="/event/:eventId/question/:questionId"
          element={<QuestionPage isAdmin={isAdmin}/>}
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;