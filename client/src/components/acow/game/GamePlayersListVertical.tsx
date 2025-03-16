import { ScrollArea } from "@/components/ui/scroll-area.tsx";
import { useSelector } from "react-redux";
import { RootState } from "@/logic/store/store.ts";
import { useEffect, useState } from "react";
import { FaPaintBrush } from "react-icons/fa";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar.tsx";

interface PlayerWithPoints {
  username: string;
  points: number;
  isDrafter: boolean;
}

const GamePlayersListVertical = () => {
  const acow = useSelector((state: RootState) => state.acow);
  const [playerList, setPlayerList] = useState<PlayerWithPoints[]>([]);

  useEffect(() => {
    if (acow.peers.length && acow.player) {
      const list: PlayerWithPoints[] = [];
      acow.peers.forEach(p => {
        list.push({ username: p.username!, points: p.points, isDrafter: p.username === acow.turnsOrder[acow.turn] });
      });
      list.push({
        username: acow.player.username!,
        points: acow.player.points,
        isDrafter: acow.player.username === acow.turnsOrder[acow.turn]
      });
      setPlayerList(list);
    }
  }, [acow.peers, acow.player, acow.turnsOrder, acow.turn]);

  return (
      <div className="w-64 m-6 h-[calc(100svh-3rem)] bg-lightblue opacity-75 border-r border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-lg">Players</h2>
        </div>
        <ScrollArea>
          <div className="p-4 space-y-3">
            {playerList.map((player: PlayerWithPoints) => (
                <div key={player.username} className="flex items-center justify-between">
                  <div className="flex items-center">
                    {acow.turnsOrder[acow.turn] === player.username ? (
                      <FaPaintBrush className="mr-2 text-green-500"/>
                    ) : (
                      <FaPaintBrush className="mr-2 text-blue-500"/>
                    )}
                    <Avatar className="md:self-start self-center">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.username}`}/>
                      <AvatarFallback>
                        {player.username.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{player.username}</span>
                    {(player.username === acow.player.username) &&
                        <span className="ml-1 text-sm text-gray-500 dark:text-gray-400">(You)</span>
                    }
                  </div>
                  <span className="text-sm text-gray-500">{player.points}</span>
                </div>
            ))}
          </div>
        </ScrollArea>
      </div>
  );
};

export default GamePlayersListVertical;