import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Card, CardContent, CardFooter } from '@/components/ui/card.tsx';
import { Slider } from '@/components/ui/slider.tsx';
import { Trash2, Brush } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '@/logic/store/store.ts';
import { CanvasMsg, RoundMessage } from '@/logic/game/peerMessage.ts';

type StrokePoint = CanvasMsg;
type DrawHistory = StrokePoint[];

const Canvas = () => {
  const acow = useSelector((state: RootState) => state.acow);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawHistory, setDrawHistory] = useState<DrawHistory>([]);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [brushColor, setBrushColor] = useState<string>('#000000');
  const [brushSize, setBrushSize] = useState<number[]>([5]);

  const [newCanvasMsg, setNewCanvasMsg] = useState<StrokePoint | null>(null);
  const [cursorPosition, setCursorPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const updateCursorPosition = (e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setCursorPosition({ x, y });
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  useEffect(() => {
    document.addEventListener('mousemove', updateCursorPosition);
    return () => document.removeEventListener('mousemove', updateCursorPosition);
  }, []);

  useEffect(() => {
    if (newCanvasMsg) {
      const canvasMsg: RoundMessage = { sender: acow.player.username!, type: 'canvas', content: { ...newCanvasMsg } };
      if (acow.host === '0') {
        acow.peers.forEach(p => {
          p.connection.tx?.send(canvasMsg);
        });
      } else {
        acow.hostConnection.tx?.send(canvasMsg);
      }
    }
  }, [acow.host, acow.hostConnection.tx, acow.peers, acow.player.username, newCanvasMsg]);

  const redrawCanvas = useCallback((upToStep: number = currentStep): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i <= upToStep; i++) {
      const strokePoint: StrokePoint = drawHistory[i];
      setNewCanvasMsg(strokePoint);

      const { x0, y0, x1, y1, color, size } = strokePoint;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }, [currentStep, drawHistory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (currentStep >= 0) {
      redrawCanvas();
    }
  }, [currentStep, redrawCanvas]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { x, y } = getCanvasCoordinates(e);

    setIsDrawing(true);

    const newPoint: StrokePoint = {
      x0: x,
      y0: y,
      x1: x,
      y1: y,
      color: brushColor,
      size: brushSize[0]
    };

    const newHistory = drawHistory.slice(0, currentStep + 1);
    newHistory.push(newPoint);

    setDrawHistory(newHistory);
    setCurrentStep(currentStep + 1);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setNewCanvasMsg({ x0: x, y0: y, x1: x, y1: y, color: brushColor, size: brushSize[0] });
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize[0];
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y } = getCanvasCoordinates(e);

    const prevPoint = drawHistory[currentStep];
    if (!prevPoint) return;

    const newPoint: StrokePoint = {
      x0: prevPoint.x1,
      y0: prevPoint.y1,
      x1: x,
      y1: y,
      color: brushColor,
      size: brushSize[0]
    };

    const newHistory = [...drawHistory, newPoint];
    setDrawHistory(newHistory);
    setCurrentStep(currentStep + 1);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(prevPoint.x1, prevPoint.y1);
    ctx.lineTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize[0];
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const stopDrawing = (): void => {
    setIsDrawing(false);
  };

  const handleUndo = (): void => {
    if (currentStep >= 0) {
      setCurrentStep(currentStep - 1);
      redrawCanvas(currentStep - 1);
    }
  };

  const handleRedo = (): void => {
    if (currentStep < drawHistory.length - 1) {
      setCurrentStep(currentStep + 1);
      redrawCanvas(currentStep);
    }
  };

  const handleClear = (): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    setDrawHistory([]);
    setCurrentStep(-1);
  };

  return (
      <div className="flex flex-col space-y-4 w-full max-w-4xl h-[calc(100svh-4rem)] border-r border-gray-200 rounded-lg">
        <Card>
          <CardContent>
            <div className="border border-gray-300 rounded-lg overflow-hidden relative">
              <canvas
                  ref={canvasRef}
                  width={800}
                  height={500}
                  className="w-full h-full bg-white cursor-none touch-none"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseOut={stopDrawing}
              />
              <div
                  className="absolute pointer-events-none"
                  style={{
                    left: cursorPosition.x,
                    top: cursorPosition.y,
                    transform: 'translate(-50%, -50%)',
                  }}
              >
                <Brush className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="flex flex-wrap gap-2 w-full">
              <Button onClick={handleUndo} disabled={currentStep < 0}>Undo</Button>
              <Button onClick={handleRedo} disabled={currentStep >= drawHistory.length - 1}>Redo</Button>
              <Button onClick={handleClear} variant="destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
              <div className="flex items-center ml-4">
                <label htmlFor="colorPicker" className="mr-2">Color:</label>
                <input
                    id="colorPicker"
                    type="color"
                    value={brushColor}
                    onChange={(e) => setBrushColor(e.target.value)}
                    className="w-8 h-8 p-0 border-0"
                />
              </div>
              <div className="flex items-center ml-4 flex-grow">
                <label htmlFor="sizeSlider" className="mr-2">Size:</label>
                <div className="w-32">
                  <Slider
                      id="sizeSlider"
                      value={brushSize}
                      min={1}
                      max={20}
                      step={1}
                      onValueChange={setBrushSize}
                  />
                </div>
                <span className="ml-2">{brushSize[0]}px</span>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
  );
};

export default Canvas;