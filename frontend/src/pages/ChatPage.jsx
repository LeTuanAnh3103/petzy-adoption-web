// frontend/src/pages/ChatPage.jsx
import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import SeaBackground from "../components/SeaBackground";
import AdoptionRequestModal from "../components/AdoptionRequestModal";
import axios from "axios";
import { Send as LucideSend } from "lucide-react";
import { toast } from "react-toastify";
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

    // Duyệt ngược từ dưới lên để tìm tin nhắn MỚI NHẤT của MÌNH mà đã được đọc
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];

      // Chuẩn hóa ID
      const senderId =
        typeof msg.sender === "object" ? msg.sender._id : msg.sender;

      // Nếu tin này là của mình VÀ đã đọc (isRead = true)
      if (senderId.toString() === user._id.toString() && msg.isRead) {
        return msg._id; // Trả về ID tin nhắn này để hiển thị avatar
      }
    }
    return null;
  }, [messages, user._id]);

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

  const isPetOwner = useMemo(() => {
    if (!petContext || !user) return false;
    const ownerId = petContext.postedBy?._id || petContext.postedBy;
    // So sánh dạng String để tránh lỗi ObjectId vs String
    return ownerId?.toString() === user._id?.toString();
  }, [petContext, user]);

  const isAvailable = useMemo(() => {
    if (!petContext) return false;
    const status = petContext.status || "";
    // Kiểm tra bao quát các trường hợp status
    return (
      status === "Approved" ||
      status === "Available" || // Thêm trường hợp này
      status === "Available for adoption" ||
      status.toLowerCase() === "available" // Check không phân biệt hoa thường
    );
  }, [petContext]);
  useEffect(() => {
    console.log("🔍 Debug Adoption Button:", {
      hasPetContext: !!petContext,
      isPetOwner: isPetOwner, // Phải là FALSE mới hiện nút
      isAvailable: isAvailable, // Phải là TRUE mới hiện nút
      petStatus: petContext?.status,
      myId: user?._id,
      ownerId: petContext?.postedBy,
    });
  }, [petContext, isPetOwner, isAvailable, user]);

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
              lastMessageSender:
                updatedConvo.senderId || updatedConvo.lastMessageSender,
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

  // --- Hàm báo cáo đã đọc ---
  const emitMarkAsRead = () => {
    if (socket && recipient && user && messages.length > 0) {
      const hasUnread = messages.some((msg) => {
        const senderId =
          typeof msg.sender === "object" ? msg.sender._id : msg.sender;
        return senderId === recipient._id && !msg.isRead;
      });

      if (hasUnread) {
        socket.emit("mark_as_read", {
          senderId: recipient._id,
          recipientId: user._id,
        });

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
    setIsInitialLoad(true);
    const fetchData = async () => {
      try {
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

      const processedMessages = data.map((msg) => {
        const isFromRecipient =
          (typeof msg.sender === "object" ? msg.sender._id : msg.sender) ===
          recipient._id;
        if (isFromRecipient && !msg.isRead) {
          return { ...msg, isRead: false };
        }
        return msg;
      });

      // Deduplication client-side (vẫn giữ để an toàn)
      const dedupedMessages = processedMessages.filter(
        (msg, idx, arr) =>
          arr.findIndex(
            (m) =>
              m.content === msg.content &&
              (typeof m.sender === "object" ? m.sender._id : m.sender) ===
                (typeof msg.sender === "object"
                  ? msg.sender._id
                  : msg.sender) &&
              m.createdAt === msg.createdAt
          ) === idx
      );
      setMessages(dedupedMessages);
    };
    fetchData();
  }, [recipient, conversationId, petContext]);

  // --- Auto Scroll Logic ---
  useEffect(() => {
    // 1. Nếu chưa gắn ref hoặc chưa có tin nhắn, không làm gì
    if (!messagesEndRef.current || !messages || messages.length === 0) return;

    if (isInitialLoad) {
      // 2. Vừa vào trang -> Nhảy xuống đáy NGAY LẬP TỨC
      messagesEndRef.current.scrollIntoView({ behavior: "instant" });
      setTimeout(() => {
        setIsInitialLoad(false);
      }, 50);
    } else if (messages.length > prevMessagesLengthRef.current) {
      // 3. Có tin nhắn mới -> Cuộn mượt
      const lastMsg = messages[messages.length - 1];

      // --- FIX LỖI Ở ĐÂY: Kiểm tra lastMsg tồn tại trước khi dùng ---
      if (!lastMsg) return;

      const senderId =
        typeof lastMsg.sender === "object"
          ? lastMsg.sender._id
          : lastMsg.sender;
      // -----------------------------------------------------------

      const isMyMessage = senderId === user._id;

      if (isMyMessage) {
        setTimeout(
          () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
          50
        );
      } else {
        if (chatBodyRef.current) {
          const { scrollTop, scrollHeight, clientHeight } = chatBodyRef.current;
          const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
          if (isNearBottom) {
            setTimeout(
              () =>
                messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
              50
            );
          }
        }
      }
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages, recipient, user._id]); // Bỏ isInitialLoad

  // --- CORE SOCKET LOGIC ---
  useEffect(() => {
    if (!socket || !recipient) return;

    // 1. Nhận tin nhắn mới
    const handleReceiveMessage = (message) => {
      const senderId =
        message.sender?._id || message.sender || message.senderId;
      const isFromCurrentChat = senderId === recipient._id;
      const isFromMe = senderId === user._id;

      // Nếu tin từ chính mình, bỏ qua (vì đã update optimistic khi gửi)
      if (isFromMe) return;

      setMessages((prev) => {
        // Chặn trùng lặp
        const isDuplicate = prev.some(
          (msg) =>
            msg._id === message._id ||
            (msg.messageId && msg.messageId === message._id)
        );
        if (isDuplicate) return prev;

        const msgToStore = isFromCurrentChat
          ? { ...message, isRead: true }
          : message;
        return [...prev, msgToStore];
      });

      if (isFromCurrentChat) {
        console.log("👀 [Realtime] Đang chat -> Báo đã xem ngay!");
        socket.emit("mark_as_read", {
          senderId: recipient._id, // Người gửi tin nhắn là họ
          recipientId: user._id, // Người đọc là mình
        });
      }
    };

    // 2. Đối phương đã xem
    const handleMessagesRead = ({ byUser }) => {
      console.log(`✅ [Realtime] User ${byUser} đã xem tin nhắn!`);

      // Nếu người vừa xem đúng là người mình đang chat
      if (byUser === recipient._id) {
        setMessages((prevMessages) => {
          // Tạo mảng mới để React nhận biết có sự thay đổi (Trigger Re-render)
          return prevMessages.map((msg) => {
            // ⚠️ QUAN TRỌNG: Chuẩn hóa ID về dạng String để so sánh
            const msgSenderId =
              typeof msg.sender === "object" ? msg.sender._id : msg.sender;

            // So sánh ID người gửi tin nhắn (là mình) với ID của user hiện tại
            if (msgSenderId.toString() === user._id.toString()) {
              // Nếu đúng là tin của mình gửi -> Cập nhật trạng thái Đã Xem
              return { ...msg, isRead: true };
            }
            return msg;
          });
        });
      }
    };

    // const handleNewNotification = (notificationData) => {
    //   console.log("📬 New notification:", notificationData);
    // };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("messages_read", handleMessagesRead);
    // socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("messages_read", handleMessagesRead);
      //socket.off("new_notification", handleNewNotification);
    };
  }, [socket, recipient, user]);

  // --- 🔥 HÀM GỬI TIN NHẮN CHUNG (SỬA LỖI & TỐI ƯU) ---
  const performSendMessage = async (content) => {
    if (!content.trim() || !recipient || !user) return;
    if (isSending) return;

    setIsSending(true);
    try {
      // 1. GỌI API ĐỂ LƯU DB TRƯỚC
      // (Dùng axios hoặc fetch đều được, ở đây dùng axios cho gọn theo yêu cầu)
      const token = localStorage.getItem("token");

      // Chú ý: recipient._id lấy từ state của ChatPage, không cần tìm trong conversation
      const res = await axios.post(
        "http://localhost:3000/api/chat/send",
        {
          recipientId: recipient._id,
          content: content,
        },
        { headers: { "x-auth-token": token } }
      );

      const savedMessage = res.data; // Tin nhắn đã có _id từ DB

      // 2. GỬI QUA SOCKET (Gửi nguyên cục đã lưu)
      // socket ở đây là instance, dùng trực tiếp, không cần .current
      if (socket) {
        socket.emit("send_message", savedMessage);
      }

      // 3. CẬP NHẬT UI CỦA CHÍNH MÌNH
      setMessages((prev) => [...prev, savedMessage]);

      // 4. Scroll xuống
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error("Lỗi gửi tin nhắn:", err);
      alert("Gửi tin nhắn thất bại. Vui lòng thử lại.");
    } finally {
      setIsSending(false);
    }
  };

  // Handler cho Form Submit
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    await performSendMessage(newMessage);
    setNewMessage(""); // Xóa input sau khi gửi xong
  };

  // Handler cho Suggestion Click
  const handleSendSuggestion = (messageKey) => {
    const content = t(messageKey);
    performSendMessage(content);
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
    toast.success("Gửi yêu cầu thành công! Chủ nuôi sẽ sớm nhận được.", {
      position: "top-right",
      autoClose: 3000,
    });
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

              // Logic xác định ai là người nhắn cuối
              // Lưu ý: user._id là ID của chính bạn đang đăng nhập
              const isMyLastMessage =
                convo.lastMessageSender === user._id ||
                convo.lastMessageSender?._id === user._id;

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

                    {/* HIỂN THỊ TIN NHẮN CUỐI */}
                    <p className="last-message-preview">
                      {convo.lastMessage ? (
                        <>
                          {isMyLastMessage && <span>Bạn: </span>}
                          {/* Cắt ngắn nếu tin nhắn quá dài */}
                          {convo.lastMessage.length > 25
                            ? convo.lastMessage.substring(0, 25) + "..."
                            : convo.lastMessage}
                        </>
                      ) : (
                        <span style={{ color: "#999" }}>
                          Bắt đầu cuộc trò chuyện
                        </span>
                      )}
                    </p>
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
        </div>

        <div className="chat-body" ref={chatBodyRef}>
          {messages.map((msg) => {
            const senderId =
              typeof msg.sender === "object" ? msg.sender._id : msg.sender;
            const isMyMessage = senderId === user._id;
            return (
              <div
                key={msg._id}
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
          <div ref={messagesEndRef} style={{ float: "left", clear: "both" }} />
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
            onFocus={emitMarkAsRead}
            onClick={emitMarkAsRead}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t("chat.typeMessage", {
              defaultValue: "Type a message...",
            })}
            disabled={isSending}
          />
          <button
            type="submit"
            className="send-button"
            disabled={isSending}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              width: 40,
              height: 40,
            }}
          >
            {isSending ? (
              <span style={{ fontSize: 18, color: "#888" }}>...</span>
            ) : (
              <LucideSend size={22} color="#2a9d8f" />
            )}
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
