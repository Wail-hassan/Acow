import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card.tsx';
import { Slider } from '@/components/ui/slider.tsx';

// Types
interface StrokePoint {
  type: 'stroke';
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  size: number;
}

type DrawHistory = StrokePoint[];

interface SavedDrawings {
  [key: string]: DrawHistory;
}

const Game = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawHistory, setDrawHistory] = useState<DrawHistory>([]);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [brushColor, setBrushColor] = useState<string>('#000000');
  const [brushSize, setBrushSize] = useState<number[]>([5]);
  const [savedDrawings, setSavedDrawings] = useState<SavedDrawings>({});
  const [drawingName, setDrawingName] = useState<string>('');
  const [loadedDrawingName, setLoadedDrawingName] = useState<string>('');

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Load any saved drawing steps
    if (currentStep >= 0) {
      redrawCanvas();
    }
  }, []);

  // Redraw the canvas based on history
  const redrawCanvas = (upToStep: number = currentStep): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Redraw steps up to the current step
    for (let i = 0; i <= upToStep; i++) {
      const { type, x0, y0, x1, y1, color, size } = drawHistory[i];

      if (type === 'stroke') {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = color;
        ctx.lineWidth = size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  };

  // Handle mouse events
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);

    // Save the starting point
    const newPoint: StrokePoint = {
      type: 'stroke',
      x0: x,
      y0: y,
      x1: x,
      y1: y,
      color: brushColor,
      size: brushSize[0]
    };

    // Remove any "future" steps if we're not at the end of history
    const newHistory = drawHistory.slice(0, currentStep + 1);
    newHistory.push(newPoint);

    setDrawHistory(newHistory);
    setCurrentStep(currentStep + 1);

    // Actually draw the point
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Get the previous point
    const prevPoint = drawHistory[currentStep];
    if (!prevPoint) return;

    // Create a new point continuing from the last point
    const newPoint: StrokePoint = {
      type: 'stroke',
      x0: prevPoint.x1,
      y0: prevPoint.y1,
      x1: x,
      y1: y,
      color: brushColor,
      size: brushSize[0]
    };

    // Add to history
    const newHistory = [...drawHistory, newPoint];
    setDrawHistory(newHistory);
    setCurrentStep(currentStep + 1);

    // Draw the line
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

  // Handle undo
  const handleUndo = (): void => {
    if (currentStep >= 0) {
      setCurrentStep(currentStep - 1);
      redrawCanvas(currentStep - 1);
    }
  };

  // Handle redo
  const handleRedo = (): void => {
    if (currentStep < drawHistory.length - 1) {
      setCurrentStep(currentStep + 1);
      redrawCanvas(currentStep);
    }
  };

  // Clear canvas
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

  // Save current drawing state
  const handleSave = (): void => {
    if (drawingName.trim() === '') return;

    const newSavedDrawings: SavedDrawings = {
      ...savedDrawings,
      [drawingName]: [...drawHistory]
    };

    setSavedDrawings(newSavedDrawings);
    setDrawingName('');

    // Log the serialized data to demonstrate how it can be persisted
    console.log('Serialized drawing:', JSON.stringify(newSavedDrawings[drawingName]));
  };

  // Load a saved drawing
  const handleLoad = (): void => {
    if (loadedDrawingName && savedDrawings[loadedDrawingName]) {
      setDrawHistory(savedDrawings[loadedDrawingName]);
      setCurrentStep(savedDrawings[loadedDrawingName].length - 1);
      setTimeout(() => {
        redrawCanvas(savedDrawings[loadedDrawingName].length - 1);
      }, 0);
    }
  };

  return (
    <div className="flex flex-col space-y-4 w-full max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Serializable Canvas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border border-gray-300 rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              className="w-full h-full bg-white cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseOut={stopDrawing}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="flex flex-wrap gap-2 w-full">
            <Button onClick={handleUndo} disabled={currentStep < 0}>Undo</Button>
            <Button onClick={handleRedo} disabled={currentStep >= drawHistory.length - 1}>Redo</Button>
            <Button onClick={handleClear} variant="destructive">Clear</Button>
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

          <div className="flex flex-wrap gap-2 w-full pt-2 border-t">
            <div className="flex flex-1 items-center">
              <Input
                placeholder="Drawing name"
                value={drawingName}
                onChange={(e) => setDrawingName(e.target.value)}
                className="max-w-xs"
              />
              <Button onClick={handleSave} className="ml-2" disabled={drawingName.trim() === ''}>
                Save Drawing
              </Button>
            </div>

            <div className="flex flex-1 items-center">
              <select
                className="flex h-10 w-full max-w-xs rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={loadedDrawingName}
                onChange={(e) => setLoadedDrawingName(e.target.value)}
              >
                <option value="">Select a drawing</option>
                {Object.keys(savedDrawings).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <Button onClick={handleLoad} className="ml-2" disabled={!loadedDrawingName}>
                Load Drawing
              </Button>
            </div>
          </div>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Serialized Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-48 overflow-auto p-4 bg-gray-100 rounded-md">
            <pre className="text-xs whitespace-pre-wrap">
              {JSON.stringify(drawHistory, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Game;