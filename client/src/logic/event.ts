import {QuestionData} from "@/logic/question.ts";

interface EventData {
  id: string;
  startDate: string;
  lastUpdate: string;
  name: string;
  creator: string;
  description: string;
  questions: QuestionData[];
}

export type {EventData}