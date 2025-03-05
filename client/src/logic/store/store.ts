import {configureStore} from '@reduxjs/toolkit'
import acowReducer from "./acowSlice.ts";

export const store = configureStore({
  reducer: {
    acow: acowReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch