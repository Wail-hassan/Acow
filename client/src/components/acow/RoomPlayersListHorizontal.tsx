import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {ScrollArea} from "@/components/ui/scroll-area.tsx";
import {Player} from "@/logic/store/acowSlice.ts";
import {User} from "lucide-react";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar.tsx";

const RoomPlayersListHorizontal = () => {
  const acow = useSelector((state: RootState) => state.acow);

  return (
    <Card className="mb-4 w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">Room</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48">
          <li className="flex items-center p-2 rounded-md bg-slate-100 dark:bg-slate-800">
            {acow.player.username ? (
                <Avatar className="md:self-start self-center">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${acow.player.username!}`}/>
                  <AvatarFallback>
                    {acow.player.username!.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
              ) : <User className="mr-2 h-5 w-5 text-slate-500"/>
            }
            <span className="font-medium">{acow.player.username}</span>
          </li>
          <ul className="space-y-2">
            {acow.peers.map((player: Player, index: number) => (
              <li key={index} className="flex items-center p-2 rounded-md bg-slate-100 dark:bg-slate-800">
                {player.username ? (
                  <Avatar className="md:self-start self-center">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.username!}`}/>
                    <AvatarFallback>
                      {player.username!.substring(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                ) : <User className="mr-2 h-5 w-5 text-slate-500"/>
                }
                <span className="font-medium">{player.username}</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default RoomPlayersListHorizontal;