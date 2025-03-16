import {useEffect, useState} from "react";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import {differenceInSeconds} from "date-fns";

const RoundTimer = () => {
  const roundEndTimestamp = useSelector((state: RootState) => state.acow.round.end);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (roundEndTimestamp) {
      const updateTimer = () => {
        const endTimeDate = new Date(roundEndTimestamp);
        const now = new Date();

        const secondsLeft = Math.max(0, differenceInSeconds(endTimeDate, now));
        setTimeLeft(secondsLeft);
        if (secondsLeft <= 0) {
          console.log("round end");
          clearInterval(intervalId);
        }
      };

      updateTimer();
      const intervalId = setInterval(updateTimer, 1000);

      return () => clearInterval(intervalId);
    }
  }, [roundEndTimestamp]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="text-white text-lg font-semibold [text-shadow:_-1px_-1px_0_#000,_1px_-1px_0_#000,_-1px_1px_0_#000,_1px_1px_0_#000]">
      {formatTime(timeLeft)}
    </div>
  );
}

export default RoundTimer;
