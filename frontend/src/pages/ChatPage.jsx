// frontend/src/pages/ChatPage.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import { useTranslation } from "react-i18next";

// Hàm trợ giúp sửa lỗi link ảnh
const getImageUrl = (url) => {
  if (!url) return "../assets/default-avatar.png"; // Cần một ảnh đại diện mặc định
  if (url.startsWith("http")) return url;
  return `http://localhost:5000${url}`;
};

const ChatPage = () => {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const socket = useSocket();
  const location = useLocation();
  const navigate = useNavigate();

  const recipient = location.state?.recipient;

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!recipient) {
      navigate("/inbox");
      return;
    }

    const token = localStorage.getItem("token");

    // 1. Hàm đánh dấu đã đọc
    const markAsRead = async () => {
      try {
        await fetch(
          `http://localhost:5000/api/chat/mark-read/${recipient._id}`,
          {
            method: "PUT",
            headers: { "x-auth-token": token },
          }
        );
        // (Không cần làm gì sau khi thành công)
      } catch (err) {
        console.error("Failed to mark messages as read", err);
      }
    };

    // 2. Hàm tải tin nhắn cũ
    const fetchMessages = async () => {
      const response = await fetch(
        `http://localhost:5000/api/chat/messages/${recipient._id}`,
        {
          headers: { "x-auth-token": token },
        }
      );
      const data = await response.json();
      setMessages(data);
    };

    // 3. Chạy cả hai
    fetchMessages();
    markAsRead();
  }, [recipient, navigate]);

  useEffect(() => {
    if (!socket) return;
    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };
    socket.on("receive_message", handleReceiveMessage);
    return () => socket.off("receive_message", handleReceiveMessage);
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !recipient) return;
    socket.emit("send_message", {
      senderId: user._id,
      recipientId: recipient._id,
      content: newMessage,
    });
    setNewMessage("");
  };

  if (!recipient) {
    return <div>Loading...</div>; // Đang chuyển hướng
  }

  return (
    <div className="chat-page-container">
      <div className="chat-modal">
        <div className="chat-header">
          <Link to="/inbox" className="chat-back-btn">
            &larr;
          </Link>
          <img
            src={getImageUrl(recipient.avatarUrl)}
            alt={recipient.name}
            className="chat-header-avatar"
          />
          <h3>{recipient.name}</h3>
          <div style={{ width: "20px" }}></div>
        </div>

        {/* === SỬA GIAO DIỆN CHAT TẠI ĐÂY === */}
        <div className="chat-body">
          {messages.map((msg, index) => (
            <div
              key={msg._id || index}
              className={`chat-message-wrapper ${
                msg.sender === user._id ? "sent" : "received"
              }`}
            >
              {/* Chỉ hiển thị avatar cho tin nhắn NHẬN (received) */}
              {msg.sender !== user._id && (
                <img
                  src={getImageUrl(recipient.avatarUrl)}
                  alt={recipient.name}
                  className="chat-avatar"
                />
              )}

              <div className="chat-message">
                <p>{msg.content}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        {/* === KẾT THÚC SỬA GIAO DIỆN CHAT === */}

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

export default ChatPage;
