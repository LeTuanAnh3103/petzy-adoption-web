// frontend/src/pages/InboxPage.jsx
import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import { useTranslation } from "react-i18next";

// Hàm trợ giúp sửa lỗi link ảnh (Tương tự ChatPage)
const getImageUrl = (url) => {
  if (!url) return "/path/to/your/default-avatar.png"; // Cần ảnh mặc định
  if (url.startsWith("http")) return url;
  return `http://localhost:3000${url}`;
};

const InboxPage = () => {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Tải tất cả các cuộc hội thoại của user
    const fetchConversations = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:3000/api/chat/conversations",
          {
            headers: { "x-auth-token": token },
          }
        );
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.msg || "Failed to fetch conversations");

        // Sắp xếp theo lastMessageDate mới nhất
        const sortedConversations = data.sort((a, b) => {
          const dateA = new Date(a.lastMessageDate || a.createdAt);
          const dateB = new Date(b.lastMessageDate || b.createdAt);
          return dateB - dateA; // Mới nhất lên đầu
        });

        setConversations(sortedConversations);

        // Không auto-redirect nữa, để user click vào conversation muốn chat
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchConversations();
    }
  }, [user, navigate]);

  // Listen to new messages to refresh conversations
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = () => {
      // Refresh conversations when new message arrives
      const token = localStorage.getItem("token");
      fetch("http://localhost:3000/api/chat/conversations", {
        headers: { "x-auth-token": token },
      })
        .then((res) => res.json())
        .then((data) => {
          const sorted = data.sort((a, b) => {
            const dateA = new Date(a.lastMessageDate || a.createdAt);
            const dateB = new Date(b.lastMessageDate || b.createdAt);
            return dateB - dateA;
          });
          setConversations(sorted);
        })
        .catch((err) => console.error("Failed to refresh conversations:", err));
    };

    socket.on("message_received", handleNewMessage);
    socket.on("new_notification", handleNewMessage);

    return () => {
      socket.off("message_received", handleNewMessage);
      socket.off("new_notification", handleNewMessage);
    };
  }, [socket]);

  // Lấy ra người đối diện trong cuộc hội thoại
  const getOtherUser = (participants) => {
    return participants.find((p) => p._id !== user._id);
  };

  // Bấm vào 1 cuộc hội thoại
  const handleConversationClick = (otherUser, conversationId) => {
    // Chuyển sang trang chat, gửi thông tin người nhận và conversationId
    navigate("/chat", { state: { recipient: otherUser, conversationId } });
  };

  if (loading) return <p>Loading conversations...</p>;

  return (
    <div className="inbox-container">
      <h2>{t("chat.inboxTitle", { defaultValue: "Your Messages" })}</h2>
      <div className="conversation-list">
        {conversations.length === 0 ? (
          <p>
            {t("chat.noConversations", {
              defaultValue: "You have no conversations yet.",
            })}
          </p>
        ) : (
          conversations.map((convo) => {
            const otherUser = getOtherUser(convo.participants);
            if (!otherUser) return null; // Xử lý nếu convo bị lỗi

            return (
              <div
                key={convo._id}
                className="conversation-item"
                onClick={() => handleConversationClick(otherUser, convo._id)}
              >
                <img
                  src={getImageUrl(otherUser.avatarUrl)}
                  alt={otherUser.name}
                  className="chat-avatar"
                />
                <div className="conversation-details">
                  <strong>{otherUser.name}</strong>
                  {/* (Nâng cao: Hiển thị tin nhắn cuối cùng ở đây) */}
                  <p>
                    {t("chat.viewMessages", {
                      defaultValue: "Click to view messages",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default InboxPage;
