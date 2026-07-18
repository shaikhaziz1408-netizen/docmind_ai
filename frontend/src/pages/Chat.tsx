import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatBubble from "../components/ChatBubble";
import ChatInput from "../components/ChatInput";
import { getDocumentRequest, DocMeta } from "../api/documents";
import { getHistoryRequest, sendMessageRequest, ChatMessageDTO } from "../api/chat";

const Chat = () => {
  const { documentId } = useParams<{ documentId: string }>();
  const [doc, setDoc] = useState<DocMeta | null>(null);
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!documentId) return;
    getDocumentRequest(documentId).then(setDoc);
    getHistoryRequest(documentId).then(setMessages);
  }, [documentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!documentId) return;
    setError(null);

    const optimisticUser: ChatMessageDTO = {
      _id: `temp-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setSending(true);

    try {
      const res = await sendMessageRequest(documentId, text);
      setMessages((prev) => [...prev, res.message]);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to get a response");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-slate-200 bg-white px-4 py-3">
            <h2 className="truncate font-medium text-slate-900">
              {doc?.originalName || "Loading..."}
            </h2>
            {doc?.status && doc.status !== "ready" && (
              <p className="text-xs text-amber-600">
                Document status: {doc.status} — chat will be available once processing finishes.
              </p>
            )}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 && (
              <p className="text-center text-sm text-slate-400">
                Ask a question about this document to get started.
              </p>
            )}
            {messages.map((m) => (
              <ChatBubble key={m._id} message={m} />
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-2 text-sm text-slate-400">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <p className="px-4 pb-1 text-sm text-red-600">{error}</p>}

          <ChatInput onSend={handleSend} disabled={sending || doc?.status !== "ready"} />
        </main>
      </div>
    </div>
  );
};

export default Chat;
