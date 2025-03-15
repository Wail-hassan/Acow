import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {mockEvents} from "@/mock/mock-events.ts";
import {findQuestionFromStateEvents, QuestionData} from "@/logic/question.ts";
import {EventData} from "@/logic/event.ts";
import {generateRandomId} from "@/logic/fields.ts";

interface EventsState {
  events: EventData[];
  currentEvent: string | null;
}

const initialState: EventsState = {
  events: mockEvents,
  currentEvent: "evt_1"
};

interface AddEventPayload {
  startDate: string;
  name: string;
  creator: string;
  description: string;
}

interface UpdateEventPayload {
  eventId: string;
  startDate?: string;
  name?: string;
  creator?: string;
  description?: string;
}

interface AddQuestionPayload {
  eventId: string;
  author: string;
  content: string;
  isAnonymous: boolean;
}

interface QuestionIdPayload {
  eventId: string;
  questionId: string;
}

interface UpdateQuestionPayload {
  eventId: string;
  questionId: string;
  newContent: string;
}

const eventsSlice = createSlice({
  name: 'questionApp',
  initialState,
  reducers: {
    setCurrentEvent: {
      reducer(state, action: PayloadAction<{eventId: string}>) {
        if (action.payload) {
          state.currentEvent = action.payload.eventId;
        }
      },
      prepare(payload: {eventId: string}, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    addEvent: {
      reducer(state, action: PayloadAction<AddEventPayload>) {
        // generate non existing event id
        let id: string | undefined;
        for (let i = 0; i < 3; i++) {
          const rand = generateRandomId();
          if (!state.events.find(e => e.id === rand)) {
            id = rand;
            break;
          }
        }
        if (!id) {
          console.error("couldn't generate a unique event id");
          return;
        }

        const newEvent: EventData = {...action.payload, id: id, questions: [], lastUpdate: Date()};
        state.events.push(newEvent);
      },
      prepare(payload: AddEventPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    updateEvent: {
      reducer(state, action: PayloadAction<UpdateEventPayload>) {
        const event = state.events.find(e => e.id === action.payload.eventId);
        if (event) {
          let updated = false;
          if (action.payload.creator) {
            event.creator = action.payload.creator;
            updated = true;
          }
          if (action.payload.name) {
            event.name = action.payload.name;
            updated = true;
          }
          if (action.payload.description) {
            event.description = action.payload.description;
            updated = true;
          }
          if (action.payload.startDate) {
            event.startDate = action.payload.startDate;
            updated = true;
          }
          if (updated) {
            event.lastUpdate = Date();
          }
          return;
        }
        console.error("no event found with id", action.payload.eventId)
      },
      prepare(payload: UpdateEventPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    deleteEvent: {
      reducer(state, action: PayloadAction<{eventId: string}>) {
        const eventIndex = state.events.findIndex(e => e.id === action.payload.eventId);
        if (eventIndex >= 0) {
          state.events.splice(eventIndex, 1);
          if (state.currentEvent === action.payload.eventId) {
            state.currentEvent = '0'
          }
          return;
        }
        console.error("no event found with id", action.payload.eventId)
      },
      prepare(payload: {eventId: string}, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    addQuestion: {
      reducer(state, action: PayloadAction<AddQuestionPayload>) {
        const event = state.events.find(e => e.id === action.payload.eventId);
        if (!event) {
          console.error("couldn't find event with id", action.payload.eventId);
          return;
        }

        // generate non existing question id
        let id: string | undefined;
        for (let i = 0; i < 3; i++) {
          const rand = generateRandomId();
          let found = false;
          for (const e of state.events) {
            if (e.questions.find(q => q.id === rand)) {
              found = true;
            }
          }
          if (!found) {
            id = rand;
            break;
          }
        }
        if (!id) {
          console.error("couldn't generate a unique question id");
          return;
        }

        const newQuestion: QuestionData = {
          ...action.payload,
          id: id,
          upvotes: 0,
          downvotes: 0,
          createdAt: new Date().toString()
        };
        event.questions.push(newQuestion);
      },
      prepare(payload: AddQuestionPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    deleteQuestion: {
      reducer(state, action: PayloadAction<QuestionIdPayload>) {
        const event = state.events.find(e => e.id === action.payload.eventId);
        if (event) {
          const questionIndex = event.questions.findIndex(question => question.id === action.payload.questionId);
          if (questionIndex >= 0) {
            event.questions.splice(questionIndex, 1);
          }
        }
      },
      prepare(payload: QuestionIdPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    updateQuestionContent: {
      reducer(state, action: PayloadAction<UpdateQuestionPayload>) {
        const question = findQuestionFromStateEvents(state.events, action.payload.eventId, action.payload.questionId);
        if (question) {
          question.content = action.payload.newContent;
          return;
        }
        console.error("question not found", action.payload.questionId)
      },
      prepare(payload: UpdateQuestionPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    upvoteQuestion: {
      reducer(state, action: PayloadAction<QuestionIdPayload>) {
        const question = findQuestionFromStateEvents(state.events, action.payload.eventId, action.payload.questionId);
        if (question) {
          question.upvotes = (question.upvotes || 0) + 1;
          return;
        }
        console.error("question not found", action.payload.questionId)
      },
      prepare(payload: QuestionIdPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
    downvoteQuestion: {
      reducer(state, action: PayloadAction<QuestionIdPayload>) {
        const question = findQuestionFromStateEvents(state.events, action.payload.eventId, action.payload.questionId);
        if (question) {
          question.downvotes = (question.downvotes || 0) + 1;
          return;
        }
        console.error("question not found", action.payload.questionId)
      },
      prepare(payload: QuestionIdPayload, noEmit: boolean = false) {
        return {payload, meta: { noEmit }}
      }
    },
  }
});

export const {
  setCurrentEvent,
  addEvent,
  updateEvent,
  deleteEvent,
  addQuestion,
  deleteQuestion,
  updateQuestionContent,
  upvoteQuestion,
  downvoteQuestion
} = eventsSlice.actions;

export default eventsSlice.reducer;
export type {AddEventPayload, AddQuestionPayload};