import {useNavigate, useParams} from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card.tsx";
import { Button } from "@/components/ui/button.tsx";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import {findQuestionWithIndexFromEvent, getQuestionUrl, QuestionData, QuestionWithIndex} from "@/logic/question.ts";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {useCallback, useEffect, useState} from "react";
import {Question} from "@/components/question/Question.tsx";
import GestureCanvas from "@/components/GestureCanvas.tsx";

const QuestionPage = ({isAdmin}: {isAdmin: boolean}) => {
  const navigate = useNavigate();
  const { eventId, questionId } = useParams();
  const event = useSelector((state: RootState) => state.events.events.find(e => e.id === eventId));
  const [detectedShape, setDetectedShape] = useState<string | undefined>();

  const [questionIndex, setQuestionIndex] = useState(-1);
  const [question, setQuestion] = useState<QuestionData | undefined>(undefined);

  useEffect(() => {
      if (event && questionId) {
        const qwi: QuestionWithIndex | null = findQuestionWithIndexFromEvent(event, questionId);
        if (qwi) {
          setQuestion(qwi.question)
          setQuestionIndex(qwi.index)
        }
      }
  }, [event, questionId])

  const handlePrevQuestion = useCallback(() => {
    if (questionIndex > 0) {
      const q = event?.questions[questionIndex - 1]
      if (eventId && q) {
        navigate(getQuestionUrl(eventId, q.id))
      }
    }
    setDetectedShape(undefined);
  }, [questionIndex, event, eventId, navigate]);

  const handleNextQuestion = useCallback(() => {
    if (questionIndex < (event?.questions.length ?? 0) - 1) {
      const q = event?.questions[questionIndex + 1]
      if (eventId && q) {
        const url = getQuestionUrl(eventId, q.id)
        navigate(url)
      }
    }
    setDetectedShape(undefined);
  }, [questionIndex, event, eventId, navigate]);

  useEffect(() => {
    switch (detectedShape) {
      case "o":
        setDetectedShape("o");
        break;
      case ">":
        handleNextQuestion();
        break;
      case "<":
        handlePrevQuestion();
        break;
      default:
        console.log("Unknown shape detected");
        break;
    }
  }, [detectedShape, handleNextQuestion, handlePrevQuestion]);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {!event || !question ? "Question not found" :
        <>
        <div className="mb-3">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevQuestion}
              className={`${questionIndex === 0 ? "opacity-0" : ""}`}
            >
              <ChevronLeft className="h-4 w-4"/>
            </Button>
            <span className="text-sm text-gray-500">
              Question {questionIndex + 1} of {event.questions.length}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNextQuestion}
              className={`${questionIndex === (event.questions.length ?? 0) - 1 ? "opacity-0" : ""}`}
            >
              <ChevronRight className="h-4 w-4"/>
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="mb-2.5 cursor-pointer hover:text-blue-600" onClick={
              () => navigate((isAdmin ? "/admin" : "") + "/event/" + event.id)}
            >
              {event.name}
            </CardTitle>
            <CardDescription>{event.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <Question isAdmin={isAdmin} event={event} question={question} detectedShape={detectedShape} setDetectedShape={setDetectedShape}/>
          </CardContent>
        </Card>
        </>
      }
      <GestureCanvas setDetectedShape={setDetectedShape}/>
    </div>
  );
};

export {QuestionPage};