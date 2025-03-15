import {Card, CardContent} from "@/components/ui/card.tsx";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Edit, Save, ThumbsDown, ThumbsUp, Trash, X} from "lucide-react";
import {deleteQuestion, downvoteQuestion, updateQuestionContent, upvoteQuestion} from "@/logic/store/eventsSlice.ts";
import {useDispatch} from "react-redux";
import {AppDispatch} from "@/logic/store/store.ts";
import React, {Dispatch, SetStateAction, useCallback, useEffect, useState} from "react";
import {getQuestionUrl, QuestionData} from "@/logic/question.ts";
import {EventData} from "@/logic/event.ts";
import {useNavigate} from "react-router-dom";

interface QuestionProps {
  isAdmin: boolean;
  event: EventData;
  question: QuestionData;
  setDetectedShape?: Dispatch<SetStateAction<string | undefined>>;
  detectedShape?: string | undefined;
  isEventPage?: boolean;
}

const Question: React.FC<QuestionProps> = ({isAdmin, event, question, setDetectedShape, detectedShape = undefined, isEventPage = false}) => {

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>()
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(question.content ?? undefined);

  const handleEditStart = () => {
    //todo: allow edit only for author
    setIsEditing(true);
    setEditedContent(question.content);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditedContent(question.content);
  };

  const handleEditSave = () => {
    if (editedContent) {
      dispatch(
        updateQuestionContent({
          eventId: event.id,
          questionId: question.id,
          newContent: editedContent
        })
      )
    }
    setIsEditing(false);
  };

  const handleUpvote = () => {
    //todo: check if already upvoted + cancel downvote
    dispatch(
      upvoteQuestion({eventId: event.id, questionId: question.id})
    )
  };

  const handleDownvote = () => {
    //todo: check if already downvoted + cancel upvote
    dispatch(
      downvoteQuestion({eventId: event.id, questionId: question.id})
    )
  };

  const handleDeleteQuestion = useCallback((questionId: string) => {
    if (questionId && isAdmin) {
      dispatch(deleteQuestion({eventId: event.id, questionId}));
      if (!isEventPage) {
        navigate("/admin/event/" + event.id);
      }
    }
    if (setDetectedShape) {
      setDetectedShape(undefined);
    }
  }, [dispatch, event.id, isAdmin, isEventPage, navigate, setDetectedShape]);

  useEffect(() => {
    if (detectedShape === "o") {
      handleDeleteQuestion(question.id);
    }
  }, [detectedShape, handleDeleteQuestion, question.id]);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="pt-6">
        <div className="flex md:flex-row flex-col items-center md:items-start md:gap-4 gap-4">
          <Avatar className="md:self-start self-center">
            {question.isAnonymous ? <p className="mt-3 ml-3">AN</p> :
              <>
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${question.author}`}/>
                <AvatarFallback>
                  {question.author.substring(0, 2)}
                </AvatarFallback>
              </>
            }
          </Avatar>

          <div className="flex-1 w-full overflow-x-auto">
            {(question.author || question.isAnonymous) &&
                <p className="font-medium md:text-left text-center">
                  {question.isAnonymous ? "Anonymous" : question.author}
                </p>
            }

            {isEditing ?
              <div className="space-y-2 mt-2">
                <Textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full"
                />
                <div className="flex gap-2 md:justify-start justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEditSave}
                    disabled={(editedContent?.trim() ?? '') === ''}
                  >
                    <Save className="mr-2 h-4 w-4" /> Save
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEditCancel}
                  >
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                </div>
              </div>
              :
              <p
                className={`mt-2 md:text-left text-center ${isEventPage ? "hover:text-blue-600 cursor-pointer" : ""}`}
                onClick={() => {if (isEventPage) {navigate(getQuestionUrl(event.id, question.id))}}}
              >
                {question.content}
              </p>
            }

            <div className="mt-4 flex md:flex-row flex-col items-center gap-4 md:justify-between justify-center">
              <div className="flex items-center gap-4">
                <Button
                  disabled={isAdmin}
                  onClick={handleUpvote}
                  variant="outline"
                  size="sm"
                  className="disabled:opacity-100"
                >
                  <ThumbsUp /> {question.upvotes ?? 0}
                </Button>
                <Button
                  disabled={isAdmin}
                  onClick={handleDownvote}
                  variant="outline"
                  size="sm"
                  className="disabled:opacity-100"
                >
                  <ThumbsDown /> {question.downvotes ?? 0}
                </Button>
              </div>

              {isAdmin ?
                <Button
                  onClick={() => handleDeleteQuestion(question.id)}
                  variant="outline"
                  size="sm"
                  className="text-red-500 hover:text-white bg-transparent hover:bg-red-500 border border-red-500 hover:border-transparent"
                  aria-label="Delete"
                >
                  <Trash />
                </Button>
                :
                <Button
                  onClick={handleEditStart}
                  variant="outline"
                  size="sm"
                  className="text-blue-500 hover:text-white hover:bg-blue-500 hover:border-blue-500"
                >
                  <Edit className="w-4 h-4"/>
                </Button>
              }
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export {Question};