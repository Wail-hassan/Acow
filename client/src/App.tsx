import '@/App.css'
import AppRouter from "@/AppRouter.tsx";
import {store} from "@/logic/store/store.ts";
import {Provider} from "react-redux";

// /admin/event/evt_1
// /event/evt_1/question/q_1_1
// https://aurelient.github.io/tiw8/2024/TP2/

function App() {
  // desktop users are admins
  // mobile users are standard users
  return (
    <Provider store={store}>
      <AppRouter/>
    </Provider>
  )
}

export default App