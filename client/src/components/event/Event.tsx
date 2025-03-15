import {useNavigate, useParams} from "react-router-dom";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Badge} from "@/components/ui/badge.tsx";
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import AddQuestionForm from "@/components/question/AddQuestion.tsx";
import {Question} from "@/components/question/Question.tsx";
import React from "react";
import ModifyEvent from "@/components/event/ModifyEvent.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Calendar, Timer, Trash} from "lucide-react";
import {EventData} from "@/logic/event.ts";
import {deleteEvent, setCurrentEvent} from "@/logic/store/eventsSlice.ts";

interface EventProps {
  isAdmin: boolean;
  event?: EventData;
  isEventsPage?: boolean;
}

const Event: React.FC<EventProps> = ({isAdmin, event = null, isEventsPage = false}) => {

  const { eventId } = useParams();
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate();
  const evt = useSelector((state: RootState) => {
      if (!isEventsPage) {
        return state.events.events.find(e => e.id === eventId);
      } else {
        return event;
      }
  });
  const isCurrentEvent = useSelector((state: RootState) => {
    if (evt) {
      return evt.id === state.events.currentEvent;
    }
  })

  const handleDeleteEvent = () => {
    if (isAdmin && evt) {
      dispatch(deleteEvent({eventId: evt.id}));
      if (!isEventsPage) {
        navigate("/admin/events");
      }
    }
  }

  const handleSetCurrentEvent = () => {
    if (isAdmin && evt) {
      dispatch(setCurrentEvent({eventId: evt.id}));
    }
  }

  return (
    <div className="p-2 max-w-2xl mx-auto">
    { !evt ? "Event not found" :
        <>
          {!isAdmin ? <AddQuestionForm eventId={evt.id}/> : null}
          <Card key={evt.id} className="shadow-none border-0 transition-none sm:hover:shadow-lg sm:transition-shadow sm:border">
            <CardHeader>
              <div className="flex justify-between items-start mt-2 mb-2">
                <div className="flex-1">
                  <CardTitle className={`text-xl ${isEventsPage ? "hover:text-blue-600 cursor-pointer" : ""}`}
                             onClick={() => { if (isEventsPage) navigate("/admin/event/" + evt.id) }}>
                    {evt.name}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {evt.description}
                  </CardDescription>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-2 mt-4 items-center md:items-start">
                <Badge variant="outline" className="flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <Calendar className="w-4 h-4" />
                  {new Date(evt.startDate).toDateString()}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <Timer className="w-4 h-4" />
                  {new Date(evt.startDate).toTimeString().substring(0, 17)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-4">
              <div className="text-sm text-gray-500">
                <div className="flex flex-col md:flex-row justify-between items-center mb-3">
                  <div className="flex items-center gap-2 mb-2 md:mb-0">
                    <span>{evt.questions?.length || 0} questions</span>
                    •
                    <span>Last updated: {new Date(evt.lastUpdate).toDateString()}</span>
                  </div>
                  {isAdmin ?
                    <div className="flex flex-col md:flex-row gap-2">
                      { isCurrentEvent ?
                        <p className="md:mt-2 md:mb-2 mt-0">Selected As Current Event</p>
                        :
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSetCurrentEvent}
                          className="text-blue-500 hover:text-white hover:bg-blue-500 hover:border-blue-500"
                        >
                          Set Current
                        </Button>
                      }
                      <div className="flex flex-row items-center justify-center">
                        <ModifyEvent existingEvent={evt}/>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleDeleteEvent}
                          className="ml-2 text-red-500 hover:text-white hover:bg-red-500 hover:border-red-500"
                        >
                          <Trash className="w-4 h-4"/>
                        </Button>
                      </div>
                    </div>
                    : null
                  }
                </div>
                <div className="space-y-4">
                  {!isEventsPage ?
                    evt.questions?.map(question => (
                      <Question key={question.id} isAdmin={isAdmin} event={evt} question={question}
                                isEventPage={true}/>
                    ))
                    : null
                  }
                </div>
              </div>
            </CardContent>
          </Card>
        </>
    }
    </div>
  );
};

export {Event};