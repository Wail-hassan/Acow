import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {ScrollArea} from "@/components/ui/scroll-area.tsx";
import {Player} from "@/logic/store/acowSlice.ts";
import {User} from "lucide-react";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";

const RoomPlayersListHorizontal = () => {
  const acow = useSelector((state: RootState) => state.acow);

  return (
    <Card className="mb-4 w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">Room {acow.roomId ? acow.roomId : null}</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48">
          <ul className="space-y-2">
            {acow.peers.map((peer: Player, index: number) => (
              <li key={index} className="flex items-center p-2 rounded-md bg-slate-100 dark:bg-slate-800">
                <User className="mr-2 h-5 w-5 text-slate-500" />
                <span className="font-medium">{peer.username}</span>
              </li>
            ))}
            <li className="flex items-center p-2 rounded-md bg-slate-100 dark:bg-slate-800">
              <User className="mr-2 h-5 w-5 text-slate-500" />
              <span className="font-medium">{acow.player.username}</span>
            </li>
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default RoomPlayersListHorizontal;