import {configureStore} from '@reduxjs/toolkit'
import eventsReducer from "./eventsSlice.ts";
import acowReducer from "./acowSlice.ts";
import {loggerMiddleware} from "@/logic/store/middlewares/logger.ts";
import {propagateSocketMiddleware} from "@/logic/store/middlewares/socket.ts";

export const store = configureStore({
  reducer: {
    events: eventsReducer,
    acow: acowReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat([propagateSocketMiddleware, loggerMiddleware])
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch