import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import {Card, CardContent} from "@/components/ui/card.tsx";
import React, {useEffect, useRef} from "react";
import {CanvasMsg} from "@/logic/game/peerMessage.ts";

interface GuesserCanvasProps {
  canvasPoints: Map<number, CanvasMsg>;
  setCanvasPoints: React.Dispatch<React.SetStateAction<Map<number, CanvasMsg>>>;
}

const Guesser: React.FC<GuesserCanvasProps> = ({canvasPoints, setCanvasPoints}) => {
  const wordToGuess = useSelector((state: RootState) => state.acow.round.word);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && canvasPoints) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.lineCap = 'round';
      for (const [key, p] of canvasPoints) {
        ctx.beginPath();
        ctx.moveTo(p.x0, p.y0);
        ctx.lineTo(p.x1, p.y1);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.stroke();
        setCanvasPoints(canvasPoints => {
          canvasPoints.delete(key);
          return canvasPoints;
        })
      }
    }}, [canvasPoints, setCanvasPoints]);

  return (
    <>
      {
        wordToGuess && (
          <>
            <div className="p-3 border-b border-gray-200">
              <h2 className="font-semibold text-lg">Guess the word: {wordToGuess.split('').join(' ')}</h2>
            </div>

            {/*<Canvas/>*/}
            <div
              className="flex flex-col space-y-4 w-full max-w-4xl h-[calc(100svh-4rem)] border-r border-gray-200 rounded-lg">
              <Card>
                <CardContent>
                  <div className="border border-gray-300 rounded-lg overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={800}
                      height={500}
                      className="w-full h-full bg-white cursor-crosshair touch-none"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )
      }
    </>
  )
}

export default Guesser;