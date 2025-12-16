import { useState, useEffect, useRef, useContext, Fragment } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import ReportModal from "../components/ReportModal";
import ViolationContent from "../components/ViolationContent";
import {
  User,
  Calendar,
  ThumbsUp,
  ArrowLeft,
  Share2,
  AlertCircle,
  MessageCircle,
  Edit2,
  Trash2,
} from "lucide-react";
import axios from "axios";

const QuestionDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState("");
  const [showAnswerForm, setShowAnswerForm] = useState(false);
  const [subscribeEmail, setSubscribeEmail] = useState(false);
  const [answersPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingAnswerId, setEditingAnswerId] = useState(null);
  const [editingReplyId, setEditingReplyId] = useState(null);
  const [openReplyMenuId, setOpenReplyMenuId] = useState(null);
  const [reportModal, setReportModal] = useState({
    isOpen: false,
    answerId: null,
    loading: false,
  });
  const [editContent, setEditContent] = useState("");
  const [replyingToAnswerId, setReplyingToAnswerId] = useState(null);
  const [replyingToReplyId, setReplyingToReplyId] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchQuestion();
  }, [id]);

  const fetchQuestion = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:3000/api/qa/${id}`);
      setQuestion(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvoteAnswer = async (answerId) => {
    if (!user) {
      alert(t("qa.loginRequired"));
      return;
    }
    try {
      const scrollPos = window.scrollY;
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/qa/${id}/answers/${answerId}/upvote`,
        {},
        { headers: { "x-auth-token": token } }
      );
      await fetchQuestion();
      setTimeout(() => window.scrollTo(0, scrollPos), 0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!user) {
      alert(t("qa.loginRequired"));
      return;
    }
    if (!answerContent.trim()) return;
    try {
      const scrollPos = window.scrollY;
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/qa/${id}/answer`,
        { content: answerContent, subscribeEmail },
        { headers: { "x-auth-token": token } }
      );
      setAnswerContent("");
      setSubscribeEmail(false);
      await fetchQuestion();
      setTimeout(() => window.scrollTo(0, scrollPos), 0);
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
    }
  };

  const handleEditAnswer = (answerId, content) => {
    setEditingAnswerId(answerId);
    setEditContent(content);
  };

  const handleSaveEdit = async (answerId) => {
    if (!editContent.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:3000/api/qa/${id}/answers/${answerId}`,
        { content: editContent },
        { headers: { "x-auth-token": token } }
      );
      setEditingAnswerId(null);
      setEditContent("");
      await fetchQuestion();
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
    }
  };

  const handleDeleteAnswer = async (answerId) => {
    if (!window.confirm("Are you sure you want to delete this answer?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:3000/api/qa/${id}/answers/${answerId}`,
        { headers: { "x-auth-token": token } }
      );
      await fetchQuestion();
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
    }
  };

  const handleReportAnswer = (answerId) => {
    setReportModal({
      isOpen: true,
      answerId,
      loading: false,
    });
  };

  const handleSubmitReport = async (reason) => {
    setReportModal((prev) => ({ ...prev, loading: true }));
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/qa/${id}/answers/${reportModal.answerId}/report`,
        { reason },
        { headers: { "x-auth-token": token } }
      );
      setReportModal({ isOpen: false, answerId: null, loading: false });
      // Show success message
      alert("Report submitted successfully");
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
      setReportModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleReportReply = (replyId) => {
    setReportModal({
      isOpen: true,
      answerId: replyId,
      isReply: true,
      loading: false,
    });
  };

  const handleReplyToAnswer = (answerId) => {
    setReplyingToAnswerId(answerId);
    setReplyingToReplyId(null);
    setReplyContent("");
  };

  const handleReplyToReply = (answerId, replyId) => {
    setReplyingToAnswerId(answerId);
    setReplyingToReplyId(replyId);
    setReplyContent("");
  };

  const handleEditReply = (replyId, replyContent) => {
    setEditingReplyId(replyId);
    setEditContent(replyContent);
  };

  const handleDeleteReply = async (answerId, replyId) => {
    if (!window.confirm("Delete this reply?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:3000/api/qa/${id}/answers/${answerId}/replies/${replyId}`,
        { headers: { "x-auth-token": token } }
      );
      await fetchQuestion();
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
    }
  };

  const handleUpdateReply = async (answerId, replyId) => {
    if (!editContent.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:3000/api/qa/${id}/answers/${answerId}/replies/${replyId}`,
        { content: editContent },
        { headers: { "x-auth-token": token } }
      );
      setEditingReplyId(null);
      setEditContent("");
      await fetchQuestion();
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
    }
  };

  const handleSubmitReply = async (answerId) => {
    if (!user) {
      alert(t("qa.loginRequired"));
      return;
    }
    if (!replyContent.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/qa/${id}/answers/${answerId}/reply`,
        { content: replyContent },
        { headers: { "x-auth-token": token } }
      );
      setReplyingToAnswerId(null);
      setReplyContent("");
      await fetchQuestion();
    } catch (err) {
      console.error(err);
      alert(t("common.error"));
    }
  };

  if (loading) return <p>{t("common.loading")}</p>;
  if (!question) return <p>{t("qa.questionNotFound")}</p>;

  const approvedAnswers = question.answers
    .filter((a) => a.isApproved)
    .slice()
    .sort((a, b) => (b.upvotes?.length || 0) - (a.upvotes?.length || 0));
  const maxVotes =
    approvedAnswers.length > 0
      ? Math.max(...approvedAnswers.map((a) => a.upvotes?.length || 0))
      : 0;

  return (
    <div className="question-detail-page">
      <ReportModal
        isOpen={reportModal.isOpen}
        onClose={() =>
          setReportModal({ isOpen: false, answerId: null, loading: false })
        }
        onSubmit={handleSubmitReport}
        loading={reportModal.loading}
      />
      <button onClick={() => navigate("/qa")} className="btn-back">
        <ArrowLeft size={18} /> {t("qa.backToQuestions")}
      </button>

      <div className="question-card">
        <div className="question-header">
          <div className="question-left">
            <img
              src={
                question.author?.avatarUrl || "https://via.placeholder.com/40"
              }
              alt={question.author?.name}
              className="question-author-avatar"
            />
          </div>
          <div className="question-content-wrapper">
            <div className="question-author-info">
              <div className="author-left">
                <span className="question-author-name">
                  {question.author?.name || "Anonymous"}
                </span>
                {question.author?.role && (
                  <span className="author-role-badge">
                    {question.author.role}
                  </span>
                )}
              </div>
              <div className="author-right">
                <span className="question-meta-text">
                  Asked: {new Date(question.createdAt).toLocaleDateString()}
                </span>
                <span className="question-meta-text">
                  In:
                  {question.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="tag-link"
                      onClick={() => navigate(`/qa?tag=${tag}`)}
                    >
                      {t(`qa.tags.${tag}`)}
                      {i < question.tags.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </span>
              </div>
            </div>
            <h1>{question.title}</h1>
            <p className="question-content">{question.content}</p>
          </div>
        </div>
        <div className="question-footer">
          <div className="question-stats">
            <div className="stat-item">
              <MessageCircle size={18} />
              <span className="stat-value">{approvedAnswers.length}</span>
              <span className="stat-label">Answers</span>
            </div>
          </div>
          <button
            className="btn-answer-question"
            onClick={() => setShowAnswerForm(!showAnswerForm)}
          >
            Answer
          </button>
        </div>
      </div>

      {user && showAnswerForm && (
        <div className="answer-form">
          <div className="answer-form-header">
            <img
              src={user?.avatarUrl || "https://via.placeholder.com/40"}
              alt={user?.name}
              className="form-user-avatar"
            />
            <div className="form-user-info">
              <div className="form-user-name">{user?.name || "Anonymous"}</div>
            </div>
          </div>
          <form onSubmit={handleSubmitAnswer}>
            <textarea
              value={answerContent}
              onChange={(e) => setAnswerContent(e.target.value)}
              placeholder="Want to leave an answer!"
              rows="8"
              required
            />
            <div className="answer-form-footer">
              <label className="email-subscribe">
                <input
                  type="checkbox"
                  checked={subscribeEmail}
                  onChange={(e) => setSubscribeEmail(e.target.checked)}
                />
                <span>Subscribe to the Email Notifications</span>
              </label>
              <div className="answer-form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAnswerForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Submit
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="answers-section">
        <h2>
          {approvedAnswers.length} {t("qa.answers")}
        </h2>
        {approvedAnswers.length === 0 ? (
          <p>{t("qa.noAnswers")}</p>
        ) : (
          <>
            {approvedAnswers.length > answersPerPage &&
              currentPage * answersPerPage < approvedAnswers.length && (
                <button
                  className="btn-load-more"
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Load More{" "}
                  {approvedAnswers.length - currentPage * answersPerPage}{" "}
                  Answers
                </button>
              )}
            <div className="answers-list">
              {approvedAnswers
                .slice(0, currentPage * answersPerPage)
                .map((answer, index) => {
                  const isTopVoted = index === 0 && maxVotes > 0;
                  const isLast =
                    index ===
                    approvedAnswers.slice(0, currentPage * answersPerPage)
                      .length -
                      1;
                  return (
                    <Fragment key={answer._id}>
                      <div
                        className={`answer-item ${
                          isTopVoted ? "best-answer" : ""
                        }`}
                      >
                        {isTopVoted && (
                          <div className="answer-badge">
                            <span>BEST ANSWER</span>
                          </div>
                        )}

                        <div className="answer-layout">
                          <img
                            src={
                              answer.author?.avatarUrl ||
                              "https://via.placeholder.com/40"
                            }
                            alt={answer.author?.name}
                            className="answer-avatar"
                          />
                          <div className="answer-content-wrapper">
                            <div className="answer-author-info">
                              <span className="answer-author-name">
                                {answer.author?.name || "Anonymous"}
                              </span>
                              {answer.author?.role && (
                                <span className="answer-author-badge">
                                  {answer.author.role}
                                </span>
                              )}
                              <span className="answer-author-date">
                                Added an answer on{" "}
                                {new Date(
                                  answer.createdAt
                                ).toLocaleDateString()}
                              </span>
                            </div>

                            {editingAnswerId === answer._id ? (
                              <div className="answer-edit-form">
                                <textarea
                                  value={editContent}
                                  onChange={(e) =>
                                    setEditContent(e.target.value)
                                  }
                                  rows="6"
                                  className="edit-textarea"
                                />
                                <div className="edit-actions">
                                  <button
                                    onClick={() => handleSaveEdit(answer._id)}
                                    className="btn-save-edit"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingAnswerId(null)}
                                    className="btn-cancel-edit"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div>
                                {answer.isViolation ? (
                                  <ViolationContent content={answer.content} />
                                ) : (
                                  <div className="answer-text">
                                    {answer.content}
                                  </div>
                                )}
                              </div>
                            )}

                            {!answer.isViolation && (
                              <div className="answer-actions">
                                <button
                                  onClick={() => handleUpvoteAnswer(answer._id)}
                                  className="action-btn upvote-btn"
                                >
                                  <ThumbsUp size={16} />
                                  <span>
                                    Upvote ({answer.upvotes?.length || 0})
                                  </span>
                                </button>

                                {user && (
                                  <button
                                    onClick={() =>
                                      handleReplyToAnswer(answer._id)
                                    }
                                    className="action-btn reply-btn"
                                  >
                                    <MessageCircle size={16} />
                                    <span>Reply</span>
                                  </button>
                                )}

                                {user && user._id === answer.author?._id ? (
                                  <>
                                    <button
                                      onClick={() =>
                                        handleEditAnswer(
                                          answer._id,
                                          answer.content
                                        )
                                      }
                                      className="action-btn edit-btn"
                                    >
                                      <Edit2 size={16} />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDeleteAnswer(answer._id)
                                      }
                                      className="action-btn delete-btn"
                                    >
                                      <Trash2 size={16} />
                                      <span>Delete</span>
                                    </button>
                                  </>
                                ) : (
                                  user &&
                                  user._id !== question.author?._id && (
                                    <button
                                      onClick={() =>
                                        handleReportAnswer(answer._id)
                                      }
                                      className="action-btn report-btn"
                                    >
                                      <AlertCircle size={16} />
                                      <span>Report</span>
                                    </button>
                                  )
                                )}
                              </div>
                            )}

                            {/* Replies Section */}
                            {answer.replies && answer.replies.length > 0 && (
                              <div className="replies-section">
                                {answer.replies.map((reply) => (
                                  <div key={reply._id} className="reply-item">
                                    <img
                                      src={
                                        reply.author?.avatarUrl ||
                                        "https://via.placeholder.com/30"
                                      }
                                      alt={reply.author?.name}
                                      className="reply-avatar"
                                    />
                                    <div className="reply-content-wrapper">
                                      <div className="reply-author-info">
                                        <span className="reply-author-name">
                                          {reply.author?.name || "Anonymous"}
                                        </span>
                                        <span className="reply-date">
                                          {new Date(
                                            reply.createdAt
                                          ).toLocaleDateString()}
                                        </span>
                                      </div>
                                      {editingReplyId === reply._id ? (
                                        <div className="reply-edit-form">
                                          <textarea
                                            value={editContent}
                                            onChange={(e) =>
                                              setEditContent(e.target.value)
                                            }
                                            className="reply-edit-textarea"
                                            rows="3"
                                          />
                                          <div className="reply-edit-actions">
                                            <button
                                              onClick={() =>
                                                handleUpdateReply(
                                                  answer._id,
                                                  reply._id
                                                )
                                              }
                                              className="btn-save-reply"
                                            >
                                              Save
                                            </button>
                                            <button
                                              onClick={() => {
                                                setEditingReplyId(null);
                                                setEditContent("");
                                              }}
                                              className="btn-cancel-edit-reply"
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <>
                                          {reply.isViolation ? (
                                            <ViolationContent
                                              content={reply.content}
                                            />
                                          ) : (
                                            <div className="reply-text">
                                              {reply.content}
                                            </div>
                                          )}
                                        </>
                                      )}

                                      {!reply.isViolation && (
                                        <div className="reply-actions">
                                          <div className="reply-menu-wrapper">
                                            <button
                                              onClick={() =>
                                                setOpenReplyMenuId(
                                                  openReplyMenuId === reply._id
                                                    ? null
                                                    : reply._id
                                                )
                                              }
                                              className="reply-menu-btn"
                                            >
                                              ⋯
                                            </button>
                                            {openReplyMenuId === reply._id && (
                                              <div className="reply-dropdown-menu">
                                                {user &&
                                                user._id ===
                                                  reply.author?._id ? (
                                                  <>
                                                    <button
                                                      onClick={() => {
                                                        handleEditReply(
                                                          reply._id,
                                                          reply.content
                                                        );
                                                        setOpenReplyMenuId(
                                                          null
                                                        );
                                                      }}
                                                      className="menu-item edit-item"
                                                    >
                                                      <Edit2 size={16} />
                                                      Sửa bình luận
                                                    </button>
                                                    <button
                                                      onClick={() => {
                                                        handleDeleteReply(
                                                          answer._id,
                                                          reply._id
                                                        );
                                                        setOpenReplyMenuId(
                                                          null
                                                        );
                                                      }}
                                                      className="menu-item delete-item"
                                                    >
                                                      <Trash2 size={16} />
                                                      Xóa bình luận
                                                    </button>
                                                  </>
                                                ) : (
                                                  <>
                                                    {user && (
                                                      <button
                                                        onClick={() => {
                                                          handleReplyToReply(
                                                            answer._id,
                                                            reply._id
                                                          );
                                                          setOpenReplyMenuId(
                                                            null
                                                          );
                                                        }}
                                                        className="menu-item reply-item"
                                                      >
                                                        <MessageCircle
                                                          size={16}
                                                        />
                                                        Ấn bình luận
                                                      </button>
                                                    )}
                                                    {user && (
                                                      <button
                                                        onClick={() => {
                                                          handleReportReply(
                                                            reply._id
                                                          );
                                                          setOpenReplyMenuId(
                                                            null
                                                          );
                                                        }}
                                                        className="menu-item report-item"
                                                      >
                                                        <AlertCircle
                                                          size={16}
                                                        />
                                                        Báo cáo bình luận
                                                      </button>
                                                    )}
                                                  </>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Reply Form */}
                            {replyingToAnswerId === answer._id && (
                              <div className="reply-form">
                                {replyingToReplyId && (
                                  <div className="reply-to-reply-label">
                                    Replying to a comment...
                                  </div>
                                )}
                                <textarea
                                  value={replyContent}
                                  onChange={(e) =>
                                    setReplyContent(e.target.value)
                                  }
                                  placeholder="Write your reply..."
                                  rows="3"
                                  className="reply-textarea"
                                />
                                <div className="reply-form-actions">
                                  <button
                                    onClick={() =>
                                      handleSubmitReply(answer._id)
                                    }
                                    className="btn-submit-reply"
                                  >
                                    Submit Reply
                                  </button>
                                  <button
                                    onClick={() => {
                                      setReplyingToAnswerId(null);
                                      setReplyingToReplyId(null);
                                    }}
                                    className="btn-cancel-reply"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      {!isLast && <hr className="answer-divider" />}
                    </Fragment>
                  );
                })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default QuestionDetailPage;
