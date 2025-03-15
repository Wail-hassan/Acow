import React, {FormEvent, useState} from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChatProps {
  sendEnabled: boolean;
}

const Chat: React.FC<ChatProps> = ({sendEnabled}) => {
  const [messages, setMessages] = useState([
    { id: 1, username: "Emma", content: "Hey everyone! How's it going?" },
    { id: 2, username: "Alex", content: "Just finished the design for the landing page!" },
    { id: 3, username: "Taylor", content: "Looks great! Could you share it with the team?" },
    { id: 4, username: "Jordan", content: "I'll be joining the meeting in 5 minutes." }
  ]);

  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;

    const message = {
      id: messages.length + 1,
      username: "You",
      content: newMessage
    };

    setMessages([...messages, message]);
    setNewMessage("");
  };

  return (
    <div className="flex flex-col h-screen border-l border-gray-200 w-80 bg-white">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-lg">Team Chat</h2>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex flex-col ${message.username === "You" ? "items-end" : "items-start"}`}
            >
              <div
                className={`rounded-lg p-3 max-w-xs ${
                  message.username === "You"
                    ? "bg-primary text-primary-foreground"
                    : "border border-gray-200"
                }`}
              >
                {message.username !== "You" && (
                  <p className="text-xs font-semibold mb-1">{message.username}</p>
                )}
                <p className="text-sm">{message.content}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {sendEnabled &&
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