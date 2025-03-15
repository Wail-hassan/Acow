interface Message {
  // username of sender
  sender: string;
  type: "canvas" | "chat";
  content: string;
}

interface ChatMessage {
  sender: string;
  text: string;
}

interface CanvasUpdate {
  stroke: string;
}

export type { Message, ChatMessage, CanvasUpdate };