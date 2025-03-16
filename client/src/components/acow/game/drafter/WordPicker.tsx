import {useState, useEffect} from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import {setStartRoundData} from "@/logic/store/acowSlice.ts";
import {IS_PROD} from "@/env.ts";

const WordPicker = () => {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const roomId = useSelector((state: RootState) => state.acow.roomId);
  const peerId = useSelector((state: RootState) => state.acow.player.peerId);

  useEffect(() => {
    if (!words.length && roomId && peerId) {
      setLoading(true);

      fetch(IS_PROD ? "/acow/api/game/get-random-words" : "/api/game/get-random-words", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ roomId, peerId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.words) {
            setWords(data.words);
          }
        })
        .catch ((err) => {
          setError("Failed to fetch words");
          console.error("couldn't fetch words:", err);
          setLoading(false);
        });

      setLoading(false);
    }
  }, [peerId, roomId, words]);

  /*
  const handleSelectWord = (word: FormEvent<HTMLFormElement>) => {
    setSelectedWord(word.t);
  };
   */

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg font-medium text-gray-500">Loading words...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg font-medium text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md mx-autom-6 bg-lightblue border-r border-gray-200 rounded-lg">
      <CardContent className="pt-6">
        <h2 className="text-xl font-bold text-center mb-6">Choose a word</h2>
        <div className="flex justify-center items-center gap-4 flex-wrap">
          {words.map((word) => (
            <Button
              variant="join"
              key={word}
              className="text-lg px-6 py-4 relative"
              onClick={() => {
                const date = new Date();
                date.setMinutes(date.getMinutes() + 2);
                dispatch(setStartRoundData({word, endTimestamp: date.toISOString()}))
              }}
            >
              {word}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WordPicker;