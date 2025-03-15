import  { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card.tsx';
import { Slider } from '@/components/ui/slider.tsx';
import {ScrollArea} from "@/components/ui/scroll-area.tsx";
import { MessageSquare} from "lucide-react";
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "@/logic/store/store.ts";
import {addMessage, ChatMessage} from "@/logic/store/acowSlice.ts";
import {v4 as uuidv4} from "uuid";
import Peer , { DataConnection }from 'peerjs';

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

const Game = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawHistory, setDrawHistory] = useState<DrawHistory>([]);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [brushColor, setBrushColor] = useState<string>('#000000');
  const [brushSize, setBrushSize] = useState<number[]>([5]);
  const messages = useSelector((state: RootState) => state.acow.messages);
  const [message, setMessage] = useState('');
  const player = useSelector((state: RootState) => state.acow.player);
  const [connections, setConnections] = useState<{ [key: string]: DataConnection }>({});
  const [ peer,setPeer] = useState<Peer | null>(null);
  const peerIds = useSelector((state: RootState) => state.acow.peers).map((p) => p.peerId);


  const dispatch = useDispatch<AppDispatch>();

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

///////////////////////// -- Partie Messages --/////////////////////////////////////////////////////////////
  // Handle sending messages
  useEffect(() => {
    if (player.peerId) {
      const newPeer = new Peer(player.peerId.toString(), {
        host: 'localhost',
        port: 9000,
        path: '/peerjs',
      });

      newPeer.on('open', (id) => {
        connectToPeers(newPeer);
        console.log(`Connected with ID: ${id}`);

      });

      newPeer.on('connection', (conn) => {
        conn.on('data', (data) => {
          if (typeof data !== 'string') return;
          const newMessage: ChatMessage = JSON.parse(data);
          dispatch(addMessage(newMessage));
        });

        conn.on('open', () => {
          console.log(`Connection opened with peer: ${conn.peer}`);
          setConnections((prev) => ({ ...prev, [conn.peer]: conn }));
        });

        //setConnections((prev) => ({...prev, [conn.peer]: conn}));
      });

      setPeer(newPeer);
      console.log(peer);
      return () => {
        newPeer.destroy();
      };
    }
  }, [dispatch, player.peerId]);


  const connectToPeers = (peer: Peer) => {
    peerIds.forEach((peerId) => {
      if (peerId === player.peerId) return;
      if(peerId === null) return;
      if (connections[peerId]) return;


      const conn = peer.connect(peerId.toString());
      conn.on('open', () => {
        setConnections((prev) => ({...prev, [conn.peer]: conn}));
      });
    });
  };
  const handleSend = (): void => {
      if (message.trim()) {
        console.log(message);
        const newMessage: ChatMessage = {
          id: uuidv4(),
          senderId : player.username,
          content: message,
          timestamp: new Date(),
        };
        console.log(newMessage);
        Object.values(connections).forEach((conn) => {
          console.log('sending message to', conn.peer);
          console.log(newMessage);
          conn.send(JSON.stringify(newMessage));
        });

        dispatch(addMessage(newMessage));
        setMessage('');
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


      <Card>
        <CardHeader>
          <CardTitle className="text-center"> Chat</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-48">
            <div className="mb-2">
              <input
                  type="text"
                  placeholder="Write a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-2 border rounded-md"
              />
              <Button className="mt-2 w-full" onClick={handleSend}>Send</Button>
            </div>
            <ul className="space-y-2">
              {messages.map((msg) => (
                  <li key={msg.id} className="flex items-center p-2 rounded-md bg-slate-100 dark:bg-slate-800">
                    <MessageSquare className="mr-2 h-5 w-5 text-slate-500" />
                    <div>
                      <p className="text-sm font-semibold">{msg.senderId}</p>
                      <p className="text-sm">{msg.content}</p>
                    </div>
                  </li>
              ))}
            </ul>
          </ScrollArea>
        </CardContent>
      </Card>

    </div>
  );
};

export default Game;