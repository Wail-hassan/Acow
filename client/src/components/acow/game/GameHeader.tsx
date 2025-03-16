import RoundTimer from "@/components/acow/game/RoundTimer.tsx";

interface GameHeaderProps {
  isDrafter?: boolean;
  word: string;
}

const GameHeader: React.FC<GameHeaderProps> = ({isDrafter = false, word}) => {

  return (
    <div className="p-3 border-b border-gray-200 flex items-center">
      <RoundTimer/>
      <div className="flex-grow text-center">
        <h2 className="text-white font-semibold text-lg [text-shadow:_-1px_-1px_0_#000,_1px_-1px_0_#000,_-1px_1px_0_#000,_1px_1px_0_#000]">
          {isDrafter ?
            (<>Picked word: {word}</>)
            : (<>Guess the word: {word.split('').join(' ')}</>)
          }
        </h2>
      </div>
      <div className="w-12"></div>
    </div>);
}

export default GameHeader;