import {EventData} from "@/logic/event.ts";

interface QuestionData {
  id: string;
  author: string;
  createdAt: string;
  //updatedAt: Date;
  content: string;
  isAnonymous: boolean;
  upvotes: number;
  downvotes: number;
}

interface QuestionWithIndex {
  question: QuestionData;
  index: number;
}

function getQuestionUrl(eventId: string, questionId: string) {
  return "/event/" + eventId + "/question/" + questionId;
}

function findQuestionWithIndexFromEvent(event: EventData, questionId: string): QuestionWithIndex | null {
  let qwi: QuestionWithIndex | null = null;
  for (const [i, q] of event.questions.entries()) {
    if (q.id === questionId) {
      qwi = { question: q, index: i };
    }
  }
  return qwi;
}

function findQuestionFromStateEvents(events: EventData[], eventId: string, questionId: string): QuestionData | undefined {
  return events.find(e => e.id === eventId)?.questions.find(q => q.id === questionId);
}

export { getQuestionUrl, findQuestionWithIndexFromEvent, findQuestionFromStateEvents };
export type { QuestionData, QuestionWithIndex };