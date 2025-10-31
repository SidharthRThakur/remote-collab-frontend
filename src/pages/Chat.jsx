import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import API from "../api";

const socket = io("http://localhost:4000");

export default function Chat() {
  const { workspaceId } = useParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const userId = localStorage.getItem("userId");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.emit("joinWorkspace", workspaceId);
    API.get(`/messages/${workspaceId}`).then(res => {
      setMessages(res.data);
    });

    socket.on("newMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("newMessage");
    };
  }, [workspaceId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    socket.emit("sendMessage", {
      workspaceId: Number(workspaceId),
      userId: Number(userId),
      content: input.trim()
    });
    setInput("");
  };

  return (
    <div className="max-w-lg mx-auto my-6 border rounded-xl shadow-lg p-4 bg-white">
      <h2 className="text-xl font-bold mb-4">Workspace Chat</h2>
      <div className="overflow-y-auto max-h-80 mb-4 flex flex-col gap-2">
        {messages.map(msg => (
          <div key={msg.id} className="p-2 rounded bg-gray-100">
            <span className="font-semibold">{msg.userId}</span>: {msg.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 border rounded p-2"
          placeholder="Type your message..."
        />
        <button type="submit" className="bg-blue-600 text-white rounded px-4">Send</button>
      </form>
    </div>
  );
}
