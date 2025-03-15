import { Card} from '@/components/ui/card.tsx';
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import {Event} from "@/components/event/Event";
import ModifyEvent from "@/components/event/ModifyEvent.tsx";
import {Separator} from "@/components/ui/separator.tsx";

const Events = ({isAdmin}: {isAdmin: boolean}) => {
  const events = useSelector((state: RootState) => state.events.events);

  return (
    <>
      <ModifyEvent/>
      <div className="p-6 max-w-2xl mx-auto">
        {!events.length ? (
          <Card className="p-6 text-center text-gray-500">
            No events found
          </Card>
        ) : (
          <div>
            {events.map(((event, i) => (
              <div key={event.id+"d"}>
                <Event key={event.id} isAdmin={isAdmin} event={event} isEventsPage={true}/>
                {
                  i < (events.length - 1) ? <Separator key={event.id+"s"} className="sm:opacity-0" /> : null
                }
              </div>
            )))}
          </div>
        )}
      </div>
    </>
  );
};

export default Events;