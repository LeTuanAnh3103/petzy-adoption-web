import { apiUrl } from "../config/api";
// frontend/src/components/ChatModal.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import { useTranslation } from "react-i18next";

const ChatModal = ({ recipient, onClose }) => {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { socket } = useSocket();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null); // Để tự động cuộn xuống

  // Tải tin nhắn cũ
  useEffect(() => {
    const fetchMessages = async () => {
      const token = localStorage.getItem("token");
      const response = await fetch(
        apiUrl(`/chat/messages/${recipient._id}`),
        {
          headers: { "x-auth-token": token },
        }
      );
      const data = await response.json();
      setMessages(data);
    };
    fetchMessages();
  }, [recipient._id]);

  // Lắng nghe tin nhắn mới từ socket
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on("receive_message", handleReceiveMessage);

    // Hủy lắng nghe khi component unmount
    return () => {
      socket.off("receive_message", handleReceiveMessage);
    };
  }, [socket]);

  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit("send_message", {
      senderId: user._id,
      recipientId: recipient._id,
      content: newMessage,
    });
    setNewMessage("");
  };

  return (
    <div className="chat-modal-overlay">
      <div className="chat-modal">
        <div className="chat-header">
          <h3>
            {t("chat.with", { defaultValue: "Chat with" })} {recipient.name}
          </h3>
          <button onClick={onClose} className="chat-close-btn">
            &times;
          </button>
        </div>
        <div className="chat-body">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`chat-message ${
                msg.sender === user._id ? "sent" : "received"
              }`}
            >
              <p>{msg.content}</p>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <form className="chat-footer" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t("chat.typeMessage", {
              defaultValue: "Type a message...",
            })}
          />
          <button type="submit" className="send-button">
            {t("chat.send", { defaultValue: "Send" })}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatModal;
