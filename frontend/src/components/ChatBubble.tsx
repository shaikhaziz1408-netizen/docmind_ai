import { ChatMessageDTO } from "../api/chat";

const ChatBubble = ({ message }: { message: ChatMessageDTO }) => {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
          isUser
            ? "rounded-br-sm bg-brand-600 text-white"
            : "rounded-bl-sm bg-slate-100 text-slate-800"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
};

export default ChatBubble;
