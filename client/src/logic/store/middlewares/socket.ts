import io from "socket.io-client";
import {Middleware, UnknownAction} from "@reduxjs/toolkit";
import {Dispatch} from "redux";
import {
  addEvent,
  addQuestion, deleteEvent, deleteQuestion,
  downvoteQuestion, setCurrentEvent, updateEvent,
  updateQuestionContent,
  upvoteQuestion
} from "@/logic/store/eventsSlice.ts";
import {store} from "@/logic/store/store.ts";
import {SERVER_PATH, SERVER_URL} from "@/env.ts";

const socket = io(
  SERVER_URL,
  {path: (SERVER_PATH ? SERVER_PATH : "") + "/socket.io/", transports: ["websocket"]}
);

export const propagateSocketMiddleware: Middleware<Dispatch> =
  () => (next) => (act) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    const action: Action = act;
    const socketActions: { [key: string]: string } = {
      [setCurrentEvent.type]: "current-event",
      [upvoteQuestion.type]: "upvote-question",
      [downvoteQuestion.type]: "downvote-question",
      [addEvent.type]: "add-event",
      [updateEvent.type]: "update-event",
      [deleteEvent.type]: "delete-event",
      [addQuestion.type]: "add-question",
      [updateQuestionContent.type]: "update-question",
      [deleteQuestion.type]: "delete-question",
    };
    if (!action.meta.noEmit) {
      if (action.type in socketActions) {
        socket.emit(socketActions[action.type], action.payload)
      } else {
        console.error("unknown action type", action.type)
      }
    }

    next(action);
  };

socket.onAny((action, payload) => {
  const dispatchActions: {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    [key: string]: (payload, noEmit?: boolean | undefined) => UnknownAction
  } = {
    "current-event": setCurrentEvent,
    "upvote-question": upvoteQuestion,
    "downvote-question": downvoteQuestion,
    "add-question": addQuestion,
    "update-question": updateQuestionContent,
    "delete-question": deleteQuestion,
    "add-event": addEvent,
    "update-event": updateEvent,
    "delete-event": deleteEvent,
  };
  if (action in dispatchActions) {
    store.dispatch(dispatchActions[action](payload, true));
  } else {
    console.error("unknown action type received from server", action)
  }
});