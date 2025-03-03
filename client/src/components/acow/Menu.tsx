import { useSelector } from 'react-redux';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User } from 'lucide-react';
import {Player} from "@/logic/store/acowSlice.ts";
import {RootState} from "@/logic/store/store.ts";
import Room from "@/components/acow/Room.tsx";
import Game from "@/components/acow/Game.tsx";

const Menu = () => {
  const acow = useSelector((state: RootState) => state.acow);

  return (
    <div className="w-full h-full">
        (
          <><Game />
          {acow.peers && (
            <Card className="mb-4 w-full max-w-md mx-auto">
              <CardHeader>
                <CardTitle className="text-center">Players in Room</CardTitle>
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
          )}
          <Room />
        </>
      )
    </div>
  );
};

export default Menu;