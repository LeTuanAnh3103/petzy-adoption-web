// frontend/src/pages/ChatPage.jsx
import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import SeaBackground from "../components/SeaBackground";

// Hàm trợ giúp sửa lỗi link ảnh
const getImageUrl = (url) => {
  if (!url) return "/path/to/your/default-avatar.png";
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
  const initialPetContext = location.state?.petContext;
  const conversationId = location.state?.conversationId;

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loadedPetContext, setLoadedPetContext] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const messagesEndRef = useRef(null);
  const chatBodyRef = useRef(null);
  const prevMessagesLengthRef = useRef(0);

  // Dùng petContext từ location state hoặc từ conversation đã load
  const petContext = initialPetContext || loadedPetContext;

  // === 1. THÊM STATE CHO NÚT BÁO CÁO ===
  const [isMarking, setIsMarking] = useState(false);

  // --- Logic Gợi ý Tin nhắn ---
  const allSuggestionKeys = [
    "chat.suggestion1",
    "chat.suggestion2",
    "chat.suggestion3",
    "chat.suggestion4",
    "chat.suggestion5",
    "chat.suggestion6",
    "chat.suggestion7",
    "chat.suggestion8",
  ];

  const [randomSuggestions, setRandomSuggestions] = useState([]);
  useEffect(() => {
    const getRandomSuggestions = () => {
      const shuffled = [...allSuggestionKeys].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 3);
    };
    setRandomSuggestions(getRandomSuggestions());
  }, []);

  // --- Logic tính toán tin nhắn ---
  const lastReadMessageId = useMemo(() => {
    if (!messages || messages.length === 0) return null;
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.sender === user._id && msg.isRead) {
        return msg._id;
      }
    }
    return null;
  }, [messages, user]);

  const lastMyMessageId = useMemo(() => {
    if (!messages || messages.length === 0) return null;
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.sender === user._id) {
        return msg._id;
      }
    }
    return null;
  }, [messages, user]);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "numeric",
    });
  };

  // === 2. THÊM LOGIC XỬ LÝ BÁO CÁO ===
  // Kiểm tra quyền: User hiện tại có phải là chủ Pet không?
  const isPetOwner =
    petContext &&
    user &&
    (petContext.postedBy === user._id || petContext.postedBy?._id === user._id);
  // Kiểm tra trạng thái: Pet có đang tìm chủ không?
  const isAvailable =
    petContext &&
    (petContext.status === "Approved" ||
      petContext.status === "Available for adoption");

  // Hàm xử lý khi bấm nút
  const handleMarkAdopted = async () => {
    if (
      !window.confirm(
        t("chat.confirmAdopt", {
          defaultValue: "Xác nhận: Bạn đã trao bé thú cưng này cho chủ mới?",
        })
      )
    ) {
      return;
    }

    setIsMarking(true);
    const token = localStorage.getItem("token");

    try {
      // Gọi API PUT /api/pets/:petId/mark-adopted
      const response = await fetch(
        `http://localhost:5000/api/pets/${petContext._id}/mark-adopted`,
        {
          method: "PUT",
          headers: { "x-auth-token": token },
        }
      );

      if (!response.ok) throw new Error("Failed to update status");

      alert(
        t("chat.reportSuccess", {
          defaultValue:
            "Báo cáo thành công! Pet đã được đánh dấu là đã nhận nuôi.",
        })
      );

      // Chuyển hướng về trang quản lý
      navigate("/profile");
    } catch (err) {
      alert(err.message);
    } finally {
      setIsMarking(false);
    }
  };
  // ====================================

  // Load danh sách conversations
  useEffect(() => {
    const fetchConversations = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:5000/api/chat/conversations",
          {
            headers: { "x-auth-token": token },
          }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || "Failed to fetch");
        setConversations(data);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoadingConversations(false);
      }
    };
    if (user) {
      fetchConversations();
    }
  }, [user]);

  // Lấy người đối diện
  const getOtherUser = (participants) => {
    return participants.find((p) => p._id !== user._id);
  };

  const emitMarkAsRead = () => {
    if (socket && recipient && user) {
      socket.emit("mark_as_read", {
        senderId: recipient._id,
        recipientId: user._id,
      });
    }
  };

  useEffect(() => {
    if (!recipient) {
      navigate("/inbox", { replace: true });
      return;
    }
    const token = localStorage.getItem("token");

    const fetchData = async () => {
      try {
        await fetch(
          `http://localhost:5000/api/chat/mark-read/${recipient._id}`,
          {
            method: "PUT",
            headers: { "x-auth-token": token },
          }
        );
      } catch (err) {
        console.error("Failed to mark messages as read", err);
      }

      // Ưu tiên dùng conversationId nếu có, nếu không dùng recipientId
      let url;
      if (conversationId) {
        url = `http://localhost:5000/api/chat/conversations/${conversationId}/messages`;

        // Nếu chưa có petContext, load thông tin conversation để lấy petId
        if (!initialPetContext) {
          try {
            const convoResponse = await fetch(
              `http://localhost:5000/api/chat/conversations/${conversationId}`,
              { headers: { "x-auth-token": token } }
            );
            const convoData = await convoResponse.json();

            // Nếu conversation có pet (đã được populate từ backend)
            if (convoData.pet) {
              // Nếu pet chỉ có _id (string), cần fetch đầy đủ
              if (typeof convoData.pet === "string") {
                const petResponse = await fetch(
                  `http://localhost:5000/api/pets/${convoData.pet}`,
                  { headers: { "x-auth-token": token } }
                );
                const petData = await petResponse.json();
                setLoadedPetContext(petData);
              } else {
                // Pet đã được populate, dùng luôn
                setLoadedPetContext(convoData.pet);
              }
            }
          } catch (err) {
            console.error("Failed to load pet context:", err);
          }
        }
      } else {
        const petQuery = petContext?._id ? `?petId=${petContext._id}` : "";
        url = `http://localhost:5000/api/chat/messages/${recipient._id}${petQuery}`;
      }

      const response = await fetch(url, { headers: { "x-auth-token": token } });
      const data = await response.json();
      setMessages(data);
      emitMarkAsRead();
    };
    fetchData();
  }, [recipient, navigate, petContext, conversationId]);

  useEffect(() => {
    if (!socket) return;
    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
      if (message.sender === recipient._id) {
        emitMarkAsRead();
      }
    };
    const handleMessagesRead = ({ byUser }) => {
      if (byUser === recipient._id) {
        setMessages((prev) => prev.map((msg) => ({ ...msg, isRead: true })));
      }
    };
    socket.on("receive_message", handleReceiveMessage);
    socket.on("messages_read", handleMessagesRead);
    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [socket, recipient]);

  useEffect(() => {
    // Chỉ auto-scroll trong 2 trường hợp:
    // 1. Load lần đầu
    // 2. Có tin nhắn mới (messages tăng lên)
    if (isInitialLoad) {
      messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
      setIsInitialLoad(false);
    } else if (messages.length > prevMessagesLengthRef.current) {
      // Kiểm tra xem user có đang ở gần cuối không
      if (chatBodyRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = chatBodyRef.current;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;

        // Chỉ scroll nếu đang ở gần cuối
        if (isNearBottom) {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
      }
    }

    prevMessagesLengthRef.current = messages.length;
  }, [messages]);

  const sendSocketMessage = (content) => {
    if (!content || !socket || !recipient || !user) return;
    socket.emit("send_message", {
      senderId: user._id,
      recipientId: recipient._id,
      content: content,
      petId: petContext?._id || null,
      conversationId: conversationId || null,
    });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendSocketMessage(newMessage);
    setNewMessage("");
    // Scroll xuống sau khi gửi
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleSendSuggestion = (messageKey) => {
    sendSocketMessage(t(messageKey));
    // Scroll xuống sau khi gửi
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  if (!recipient) return null;

  return (
    <div className="chat-page-container">
      {/* Sidebar bên trái - Danh sách conversations */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Chats</h2>
        </div>
        <div className="conversation-list">
          {loadingConversations ? (
            <p style={{ padding: "20px", textAlign: "center" }}>Loading...</p>
          ) : conversations.length === 0 ? (
            <p
              style={{ padding: "20px", textAlign: "center", color: "#65676b" }}
            >
              No conversations yet
            </p>
          ) : (
            conversations.map((convo) => {
              const otherUser = getOtherUser(convo.participants);
              if (!otherUser) return null;
              const isActive = recipient && otherUser._id === recipient._id;

              return (
                <div
                  key={convo._id}
                  className={`conversation-item ${isActive ? "active" : ""}`}
                  onClick={() =>
                    navigate("/chat", {
                      state: {
                        recipient: otherUser,
                        conversationId: convo._id,
                      },
                    })
                  }
                >
                  <img
                    src={getImageUrl(otherUser.avatarUrl)}
                    alt={otherUser.name}
                    className="chat-avatar"
                  />
                  <div className="conversation-details">
                    <strong>{otherUser.name}</strong>
                    <p>{convo.lastMessage || "No messages yet"}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Khung chat bên phải */}
      <motion.div
        className="chat-modal"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="chat-header">
          <img
            src={getImageUrl(recipient.avatarUrl)}
            alt={recipient.name}
            className="chat-header-avatar"
          />
          <h3>{recipient.name}</h3>
        </div>

        {petContext && (
          <>
            <div className="chat-pet-context">
              <img
                src={getImageUrl(petContext.image_url)}
                alt={petContext.name}
              />
              <span>
                {t("chat.conversationAbout", {
                  defaultValue: "Đoạn chat nhận nuôi",
                })}
                <strong> {petContext.name}</strong>
              </span>
            </div>
          </>
        )}

        <div className="chat-body" ref={chatBodyRef}>
          {messages.map((msg, index) => {
            const isMyMessage = msg.sender === user._id;
            return (
              <div
                key={msg._id || index}
                className={`chat-message-group ${
                  isMyMessage ? "sent" : "received"
                }`}
              >
                <div
                  className={`chat-message-wrapper ${
                    isMyMessage ? "sent" : "received"
                  }`}
                >
                  {!isMyMessage && (
                    <img
                      src={getImageUrl(recipient.avatarUrl)}
                      alt={recipient.name}
                      className="chat-avatar"
                    />
                  )}
                  <div className="chat-message">
                    <p>{msg.content}</p>
                  </div>
                  <div className="message-tooltip">
                    {formatTime(msg.createdAt)}
                  </div>
                </div>
                {/* Trạng thái Đã gửi */}
                {msg._id === lastMyMessageId && !msg.isRead && (
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#888",
                      marginTop: "2px",
                      marginRight: "2px",
                      alignSelf: "flex-end",
                      fontStyle: "italic",
                    }}
                  >
                    {t("chat.sent", { defaultValue: "Đã gửi" })}
                  </div>
                )}
                {/* Trạng thái Đã xem */}
                {msg._id === lastReadMessageId && (
                  <img
                    src={getImageUrl(recipient.avatarUrl)}
                    alt="Seen"
                    className="seen-avatar"
                    title={`Đã xem lúc ${formatTime(Date.now())}`}
                  />
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Banner xác nhận nhận nuôi - Luôn hiển thị nếu đủ điều kiện */}
        {isPetOwner && isAvailable && petContext && (
          <div className="adoption-confirm-banner">
            <div className="adoption-confirm-card">
              <div className="adoption-confirm-content">
                <span className="adoption-emoji">🎉</span>
                <p className="adoption-text">
                  {t("chat.confirmingAdoption", {
                    defaultValue:
                      "Bạn sắp cho bé này đi? Vui lòng xác nhận để hoàn tất hồ sơ.",
                  })}
                </p>
              </div>
              <button
                onClick={handleMarkAdopted}
                disabled={isMarking}
                className="btn-confirm-adoption"
              >
                {isMarking
                  ? t("chat.reporting", { defaultValue: "Đang báo cáo..." })
                  : t("profile.markAdopted", {
                      defaultValue: "✓ Xác nhận đã nhận nuôi",
                    })}
              </button>
            </div>
          </div>
        )}

        {messages.length === 0 && (
          <SeaBackground>
            <div
              className="chat-suggestions"
              style={{ background: "transparent", border: "none" }}
            >
              {/* Gợi ý tin nhắn */}
              {randomSuggestions.map((key, index) => (
                <button
                  key={key}
                  className="suggestion-button"
                  onClick={() => handleSendSuggestion(key)}
                  style={{ "--i": index }}
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </SeaBackground>
        )}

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
      </motion.div>
    </div>
  );
};

export default ChatPage;
