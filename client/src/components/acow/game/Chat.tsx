import React, {FormEvent, useState} from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import {RoundMessage} from "@/logic/game/peerMessage.ts";
import {generateRandomId} from "@/logic/fields.ts";

interface ChatProps {
  sendEnabled: boolean;
}

const Chat: React.FC<ChatProps> = ({sendEnabled}) => {
  const acow = useSelector((state: RootState) => state.acow);
  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setNewMessage(newMessage.trim());
    if (!newMessage) return;

    const chatMessage: RoundMessage = {
      sender: acow.player.username!,
      type: "chat",
      content: {id: generateRandomId(), text: newMessage},
    };

    if (acow.host !== "0") {
      // player isn't host -> send msg to host who will forward it to the drafter
      acow.hostConnection.tx?.send({...chatMessage, drafterOnly: true});
    } else {
      // player is also host -> send msg to drafter directly
      const drafterTx = acow.peers.find(p => p.username === acow.turnsOrder[acow.turn]);
      if (!drafterTx) {
        //todo: show error
        console.error("couldn't retrieve drafter tx connection");
        return;
      }
      drafterTx.connection.tx?.send({...chatMessage});
    }

    //setMessages([...messages, message]);
    setNewMessage("");
  };

  return (
    <div className="flex flex-col h-[calc(100svh-3rem)] border-l w-64 m-6 bg-lightblue opacity-75 border-r border-gray-200 rounded-lg">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-lg">Make your guesses</h2>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {acow.round.messages.map((message) => (
            <div
              key={message.id}
              className={`flex flex-col ${message.sender === acow.player.username ? "items-end" : "items-start"}`}
            >
              <div
                className={`rounded-lg p-3 max-w-xs ${
                  message.sender === acow.player.username 
                    ? "bg-primary text-primary-foreground"
                    : "border border-gray-200"
                }`}
              >
                {message.sender !== acow.player.username && (
                  <p className="text-xs font-semibold mb-1">{message.sender}</p>
                )}
                <p className="text-sm">{message.text}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {sendEnabled && !acow.round.guessers.some(p => p === acow.player.username) &&
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                  <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1"
                  />
                  <Button type="submit" size="icon">
                      <Send className="h-4 w-4"/>
                  </Button>
              </div>
          </form>
      }
    </div>
  );
};

export default Chat;