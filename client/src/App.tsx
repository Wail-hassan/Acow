import '@/App.css'
import AppRouter from "@/components/AppRouter.tsx";
import {store} from "@/logic/store/store.ts";
import {Provider} from "react-redux";

function App() {
  return (
    <Provider store={store}>
      <AppRouter/>
    </Provider>
  )
}

export default App