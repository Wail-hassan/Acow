import '@/App.css'
import AppRouter from "@/components/AppRouter.tsx";
import {store} from "@/logic/store/store.ts";
import {Provider} from "react-redux";
import {isMobile} from "react-device-detect";

// /admin/event/evt_1
// /event/evt_1/question/q_1_1
// https://aurelient.github.io/tiw8/2024/TP2/

function App() {
  // desktop users are admins
  // mobile users are standard users
  return (
    <Provider store={store}>
      <AppRouter isAdmin={!isMobile}/>
    </Provider>
  )
}

export default App