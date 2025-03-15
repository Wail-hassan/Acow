import {configureStore} from '@reduxjs/toolkit'
import eventsReducer from "./eventsSlice.ts";
import acowReducer from "./acowSlice.ts";
import {propagateSocketMiddleware} from "@/logic/store/middlewares/socket.ts";

export const store = configureStore({
  reducer: {
    events: eventsReducer,
    acow: acowReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat([propagateSocketMiddleware])
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch