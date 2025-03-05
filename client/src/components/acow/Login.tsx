import { FormEvent, useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RootState, store } from "@/logic/store/store.ts";
import { setGameCreated, setGameJoined, setPeerId } from "@/logic/store/acowSlice.ts";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import Peer from 'peerjs';

type TabValue = 'join' | 'create';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [username, setUsername] = useState<string>('');
  const [roomId, setRoomId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabValue>('join');

  const peerId = useSelector((state: RootState) => state.acow.player.peerId) ?? '';

  useEffect(() => {
    const newPeer = new Peer({
      host: 'localhost',
      port: 9000,
      path: '/peerjs',
    });

    newPeer.on('open', (id) => {
      dispatch(setPeerId(id));
    });

    newPeer.on('error', (err) => {
      console.error('error connecting to the server', err);
    });
  }, [dispatch]);

  const sendJoinRoomRequest = (username: string, roomId: string) => {
    fetch('/acow/room/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ username, roomId, peerId }),
    }).then(res => {
      if (res.ok) {
        store.dispatch(setGameJoined({ username, roomId }));
        console.log('joined room');
        navigate('/room');
      }
    }).catch(err => console.error(err));
  }

  const handleJoinRoom = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const { u, r } = { u: username.trim(), r: roomId.trim() };
    if (!u) {
      alert('Please enter a username');
      return;
    }
    if (!r) {
      alert('Please enter a room ID');
      return;
    }

    //todo cch: error if no peer id
    if (!peerId) {
      alert("couldn't get peer id")
      return;
    }

    sendJoinRoomRequest(u, r);
  };

  const sendCreateRoomRequest = (username: string) => {
    fetch('/acow/room/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': "application/json",
      },
      body: JSON.stringify({ username, peerId }),
    }).then(res => res.json())
      .then(json => {
        if (json.roomId) {
          store.dispatch(setGameCreated({ username, roomId: json.roomId }));
          navigate('/room');
          console.log(json.roomId);
        }
      }).catch(err => console.error(err));
  }

  const handleCreateRoom = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const u = username.trim();
    if (!u) {
      //todo cch
      alert('Please enter a username');
      return;
    }

    //todo cch: error if no peer id
    if (!peerId) {
      alert("couldn't get peer id")
      return;
    }
    sendCreateRoomRequest(u);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Drawing Room</CardTitle>
          <CardDescription className="text-center">Join an existing room or create a new one</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="join" value={activeTab} onValueChange={(value: string) => setActiveTab(value as TabValue)}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="join">Join Room</TabsTrigger>
              <TabsTrigger value="create">Create Room</TabsTrigger>
            </TabsList>

            <TabsContent value="join">
              <form onSubmit={handleJoinRoom}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="join-username">Username</Label>
                    <Input
                      id="join-username"
                      placeholder="Enter your username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="room-id">Room ID</Label>
                    <Input
                      id="room-id"
                      placeholder="Enter room ID"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Join Room</Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="create">
              <form onSubmit={handleCreateRoom}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="create-username">Username</Label>
                    <Input
                      id="create-username"
                      placeholder="Enter your username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Create New Room</Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-gray-500">
          Start drawing together in real-time
        </CardFooter>
      </Card>
    </div>
  );
};

export default Login;