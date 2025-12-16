// frontend/src/pages/ChatPage.jsx
import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import SeaBackground from "../components/SeaBackground";
import AdoptionRequestModal from "../components/AdoptionRequestModal";

// Hàm trợ giúp sửa lỗi link ảnh
const getImageUrl = (url) => {
  if (!url)
    return "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";
  if (url.startsWith("http")) return url;
  return `http://localhost:3000${url}`;
};

const ChatPage = () => {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { socket } = useSocket();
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
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const chatBodyRef = useRef(null);
  const prevMessagesLengthRef = useRef(0);

  const petContext = initialPetContext || loadedPetContext;
  const [isMarking, setIsMarking] = useState(false);
  const [showAdoptionModal, setShowAdoptionModal] = useState(false);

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

  // --- Logic tính toán ID tin nhắn để hiện Avatar "Đã xem" ---
  const lastReadMessageId = useMemo(() => {
    if (!messages || messages.length === 0) return null;
    // Duyệt ngược từ dưới lên để tìm tin nhắn cuối cùng của MÌNH mà đã được đọc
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

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "numeric",
    });
  };

  const isPetOwner =
    petContext &&
    user &&
    (petContext.postedBy === user._id || petContext.postedBy?._id === user._id);

  const isAvailable =
    petContext &&
    (petContext.status === "Approved" ||
      petContext.status === "Available for adoption");

  const handleMarkAdopted = async () => {
    if (!window.confirm(t("chat.confirmAdopt"))) return;

    setIsMarking(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:3000/api/pets/${petContext._id}/mark-adopted`,
        {
          method: "PUT",
          headers: { "x-auth-token": token },
        }
      );

      if (!response.ok) throw new Error("Failed to update status");
      alert(t("chat.reportSuccess"));
      navigate("/profile");
    } catch (err) {
      alert(err.message);
    } finally {
      setIsMarking(false);
    }
  };

  // --- Load danh sách conversations ---
  useEffect(() => {
    const fetchConversations = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:3000/api/chat/conversations",
          { headers: { "x-auth-token": token } }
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
    if (user) fetchConversations();
  }, [user]);

  // --- Socket: Listen for conversation updates ---
  useEffect(() => {
    if (!socket) return;
    const handleConversationUpdated = (updatedConvo) => {
      setConversations((prevConvos) => {
        const updated = prevConvos.map((convo) => {
          if (convo._id === updatedConvo.conversationId) {
            return {
              ...convo,
              lastMessage: updatedConvo.lastMessage,
              lastMessageDate: updatedConvo.lastMessageDate,
            };
          }
          return convo;
        });
        return updated.sort((a, b) => {
          const dateA = new Date(a.lastMessageDate || a.createdAt);
          const dateB = new Date(b.lastMessageDate || b.createdAt);
          return dateB - dateA;
        });
      });
    };
    socket.on("conversation_updated", handleConversationUpdated);
    return () => socket.off("conversation_updated", handleConversationUpdated);
  }, [socket]);

  const getOtherUser = (participants) => {
    return participants.find((p) => p._id !== user._id);
  };

  // --- Hàm báo cáo đã đọc (dùng cho onFocus/onClick) ---
  const emitMarkAsRead = () => {
    if (socket && recipient && user && messages.length > 0) {
      // ⚠️ FIX: Lấy ID an toàn (dù sender là object hay string)
      const hasUnread = messages.some((msg) => {
        const senderId =
          typeof msg.sender === "object" ? msg.sender._id : msg.sender;
        return senderId === recipient._id && !msg.isRead;
      });

      console.log("🔍 [DEBUG CHECK]", { hasUnread }); // Log để kiểm tra lại

      if (hasUnread) {
        console.log("👀 [Frontend] Emit mark_as_read NOW!");
        socket.emit("mark_as_read", {
          senderId: recipient._id,
          recipientId: user._id,
        });

        // Update UI ngay lập tức
        setMessages((prev) =>
          prev.map((msg) => {
            const senderId =
              typeof msg.sender === "object" ? msg.sender._id : msg.sender;
            return senderId === recipient._id ? { ...msg, isRead: true } : msg;
          })
        );
      }
    }
  };

  // --- Auto Select Conversation ---
  useEffect(() => {
    if (!recipient && !loadingConversations && conversations.length > 0) {
      const firstConvo = conversations[0];
      const otherUser = getOtherUser(firstConvo.participants);
      if (otherUser) {
        navigate("/chat", {
          state: { recipient: otherUser, conversationId: firstConvo._id },
          replace: true,
        });
      }
    }
  }, [recipient, loadingConversations, conversations, navigate]);

  // --- Fetch Messages ---
  useEffect(() => {
    if (!recipient) return;
    const token = localStorage.getItem("token");

    const fetchData = async () => {
      try {
        // Mark as read API call (để đảm bảo khi refresh vẫn tính là đọc)
        if (recipient?._id) {
          await fetch(
            `http://localhost:3000/api/chat/mark-read/${recipient._id}`,
            {
              method: "PUT",
              headers: { "x-auth-token": token },
            }
          );
        }
      } catch (err) {
        console.error("Failed to mark messages as read", err);
      }

      let url;
      if (conversationId) {
        url = `http://localhost:3000/api/chat/conversations/${conversationId}/messages`;
        if (!initialPetContext) {
          try {
            const convoResponse = await fetch(
              `http://localhost:3000/api/chat/conversations/${conversationId}`,
              { headers: { "x-auth-token": token } }
            );
            const convoData = await convoResponse.json();
            if (convoData.pet) {
              if (typeof convoData.pet === "string") {
                const petRes = await fetch(
                  `http://localhost:3000/api/pets/${convoData.pet}`,
                  { headers: { "x-auth-token": token } }
                );
                const petData = await petRes.json();
                setLoadedPetContext(petData);
              } else {
                setLoadedPetContext(convoData.pet);
              }
            }
          } catch (err) {
            console.error("Failed to load pet context:", err);
          }
        }
      } else {
        const petQuery = petContext?._id ? `?petId=${petContext._id}` : "";
        url = `http://localhost:3000/api/chat/messages/${recipient._id}${petQuery}`;
      }

      const response = await fetch(url, { headers: { "x-auth-token": token } });
      const data = await response.json();
      setMessages(data);
    };
    fetchData();
  }, [recipient, conversationId, petContext]); // Remove navigate to avoid loop

  // --- CORE SOCKET LOGIC (SỬA LỖI REALTIME TẠI ĐÂY) ---
  useEffect(() => {
    if (!socket || !recipient) return;

    console.log("🔗 [ChatPage] Subscribing socket events for:", recipient.name);

    // 1. Nhận tin nhắn mới
    const handleReceiveMessage = (message) => {
      // Xác định xem tin nhắn có thuộc cuộc hội thoại hiện tại không
      const isFromCurrentChat = message.sender === recipient._id;

      setMessages((prev) => {
        // Optimistic Update: Nếu đang chat, set isRead = true luôn
        const msgToStore = isFromCurrentChat
          ? { ...message, isRead: true }
          : message;
        return [...prev, msgToStore];
      });

      // Nếu đang mở khung chat -> Báo lại cho bên kia biết "Tao đọc rồi"
      if (isFromCurrentChat) {
        console.log("👀 [Auto-Read] Báo đã xem ngay cho:", recipient._id);
        socket.emit("mark_as_read", {
          senderId: recipient._id,
          recipientId: user._id,
        });
      }
    };

    // 2. Nhận tín hiệu "Đối phương đã xem"
    const handleMessagesRead = ({ byUser }) => {
      console.log("✅ [Socket] Đối phương đã xem:", byUser);
      if (byUser === recipient._id) {
        setMessages((prevMessages) => {
          return prevMessages.map((msg) => {
            // Tìm tin nhắn MÌNH gửi -> Đổi thành đã đọc
            if (msg.sender === user._id) {
              return { ...msg, isRead: true };
            }
            return msg;
          });
        });
      }
    };

    const handleNewNotification = (notificationData) => {
      console.log("📬 New notification:", notificationData);
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("messages_read", handleMessagesRead);
    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("messages_read", handleMessagesRead);
      socket.off("new_notification", handleNewNotification);
    };
  }, [socket, recipient, user]);

  // --- Scroll Logic ---
  useEffect(() => {
    if (isInitialLoad) {
      messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
      setIsInitialLoad(false);
    } else if (messages.length > prevMessagesLengthRef.current) {
      if (chatBodyRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = chatBodyRef.current;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
        if (isNearBottom) {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages]);

  // --- Send Message Logic ---
  const sendSocketMessage = (content) => {
    if (isSending) return;
    if (!content || !recipient || !user) return;

    const token = localStorage.getItem("token");
    setIsSending(true);

    fetch("http://localhost:3000/api/chat/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        recipientId: recipient._id,
        content: content,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data._id) {
          setMessages((prev) => [...prev, data]);
          if (socket) {
            socket.emit("send_message", {
              senderId: user._id,
              recipientId: recipient._id,
              content: content,
              petId: petContext?._id || null,
              conversationId: conversationId || null,
              messageId: data._id,
            });
          }
        }
      })
      .catch((err) => console.error("Error sending:", err))
      .finally(() => setIsSending(false));
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendSocketMessage(newMessage);
    setNewMessage("");
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleSendSuggestion = (messageKey) => {
    sendSocketMessage(t(messageKey));
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Handle adoption request submission
  const handleAdoptionSubmit = async (formData) => {
    const token = localStorage.getItem("token");
    const response = await fetch(
      "http://localhost:3000/api/adoption-requests",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
        body: JSON.stringify({
          petId: petContext._id,
          ...formData,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.msg || "Failed to submit adoption request");
    }

    const data = await response.json();
    alert(
      "Adoption request submitted successfully! Admin will review your request."
    );
    return data;
  };

  if (!recipient) return null;

  return (
    <div className="chat-page-container">
      {/* Sidebar */}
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

      {/* Main Chat Area */}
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

          {/* Adoption Request Button - Show only if there's a pet context and user is NOT the owner */}
          {petContext && !isPetOwner && isAvailable && (
            <button
              className="adoption-request-btn"
              onClick={() => setShowAdoptionModal(true)}
              title="Request to adopt this pet"
            >
              🐾 Request Adoption
            </button>
          )}
        </div>

        <div className="chat-body" ref={chatBodyRef}>
          {messages.map((msg, index) => {
            const senderId =
              typeof msg.sender === "object" ? msg.sender._id : msg.sender;
            const isMyMessage = senderId === user._id;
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

                {/* Status: Sent */}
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

                {/* Status: Seen (Tiny Avatar) */}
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

        {/* Adoption Banner */}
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
            onFocus={emitMarkAsRead} // Trigger khi focus
            onClick={emitMarkAsRead} // Trigger khi click
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t("chat.typeMessage", {
              defaultValue: "Type a message...",
            })}
            disabled={isSending}
          />
          <button type="submit" className="send-button" disabled={isSending}>
            {isSending ? "..." : t("chat.send", { defaultValue: "Send" })}
          </button>
        </form>
      </motion.div>

      {/* Adoption Request Modal */}
      <AdoptionRequestModal
        isOpen={showAdoptionModal}
        onClose={() => setShowAdoptionModal(false)}
        pet={petContext}
        onSubmit={handleAdoptionSubmit}
      />
    </div>
  );
};

export default ChatPage;
