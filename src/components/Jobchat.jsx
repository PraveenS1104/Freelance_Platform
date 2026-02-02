import React, { useEffect, useState } from "react";
import supabase from "../supabaseClient";

const JobChat = ({ jobId, currentUserId, otherUserId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  // ✅ Fetch existing messages
  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("job_id", jobId)
      .order("created_at", { ascending: true });

    if (!error) setMessages(data || []);
  };

  useEffect(() => {
    fetchMessages();

    // ✅ Real-time subscription
    const channel = supabase
      .channel(`job-messages-${jobId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `job_id=eq.${jobId}`,
        },
        (payload) => {
          console.log("📩 New message:", payload.new);
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jobId]);

  // ✅ Send new message
  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const { error } = await supabase.from("messages").insert([
      {
        job_id: jobId,
        sender_id: currentUserId,
        receiver_id: otherUserId,
        content: newMessage,
      },
    ]);

    if (!error) {
      setNewMessage("");
    }
  };

  return (
    <div className="chat-box">
      <div className="messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message ${
              msg.sender_id === currentUserId ? "sent" : "received"
            }`}
          >
            {msg.content}
            <time>
              {new Date(msg.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>

      {/* 💅 Inline Chat Styles */}
      <style>
        {`
        .chat-box {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1rem;
          max-height: 500px;
          display: flex;
          flex-direction: column;
        }

        .messages {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          padding-right: 4px;
        }

        /* Message bubbles */
        .chat-message {
          max-width: 70%;
          padding: 0.7rem 1rem;
          border-radius: 16px;
          font-size: 0.95rem;
          line-height: 1.4;
          word-wrap: break-word;
          position: relative;
          animation: fadeIn 0.3s ease-in-out;
        }

        /* Sent (right side) */
        .chat-message.sent {
          background: #4f46e5;
          color: #fff;
          align-self: flex-end;
          border-bottom-right-radius: 4px;
          text-align: right;
          box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3);
        }

        /* Received (left side) */
        .chat-message.received {
          background: #f3f4f6;
          color: #1f2937;
          align-self: flex-start;
          border-bottom-left-radius: 4px;
          text-align: left;
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.08);
        }

        /* Timestamp */
        .chat-message time {
          font-size: 0.75rem;
          opacity: 0.7;
          display: block;
          margin-top: 0.3rem;
        }

        /* Input area */
        .chat-input {
          display: flex;
          margin-top: 1rem;
          gap: 0.5rem;
        }

        .chat-input input {
          flex: 1;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 0.6rem 1rem;
          font-size: 0.95rem;
        }

        .chat-input button {
          background: #4f46e5;
          color: #fff;
          font-weight: 600;
          padding: 0.6rem 1.2rem;
          border-radius: 8px;
          transition: all 0.2s ease;
          box-shadow: 0 3px 8px rgba(79, 70, 229, 0.25);
        }

        .chat-input button:hover {
          background: #4338ca;
          transform: translateY(-2px);
        }

        /* Animation */
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}
      </style>
    </div>
  );
};

export default JobChat;
