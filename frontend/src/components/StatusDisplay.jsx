import React from "react";
import { useTranslation } from "react-i18next";
import {
  Clock,
  Eye,
  Calendar,
  CheckCircle,
  Heart,
  XCircle,
} from "lucide-react";

const StatusDisplay = ({ adoptionRequest }) => {
  const { t } = useTranslation();
  if (!adoptionRequest) {
    return (
      <div style={{ padding: "16px", textAlign: "center", color: "#999" }}>
        No adoption request data
      </div>
    );
  }

  const status = adoptionRequest.status || "pending";

  const statusConfig = {
    pending: {
      label: t("adoption.pending", { defaultValue: "Chờ xử lý" }),
      color: "#FFA500",
      bgColor: "#FFF3CD",
      icon: Clock,
      progress: 25,
      description: t("adoption.pendingDesc", {
        defaultValue: "Đơn của bạn vừa được gửi. Pet owner sẽ xem xét sớm.",
      }),
    },
    under_review: {
      label: t("adoption.underReview", { defaultValue: "Chờ xử lý" }),
      color: "#FFA500",
      bgColor: "#FFF3CD",
      icon: Clock,
      progress: 25,
      description: t("adoption.underReviewDesc", {
        defaultValue: "Pet owner đang kiểm tra thông tin của bạn.",
      }),
    },
    approved: {
      label: t("adoption.approved", { defaultValue: "Đã phê duyệt" }),
      color: "#4CAF50",
      bgColor: "#E8F5E9",
      icon: CheckCircle,
      progress: 50,
      description: t("adoption.approvedDesc", {
        defaultValue: "Đơn của bạn được owner phê duyệt. Chờ lịch phỏng vấn.",
      }),
    },
    interview_scheduled: {
      label: t("adoption.interviewScheduled", { defaultValue: "Đã phỏng vấn" }),
      color: "#9C27B0",
      bgColor: "#F3E5F5",
      icon: Calendar,
      progress: 75,
      description: t("adoption.interviewDesc", {
        defaultValue: "Bạn đã được phỏng vấn. Pet owner sẽ quyết định sớm.",
      }),
    },
    adopted: {
      label: t("adoption.adopted", { defaultValue: "Đã nhận nuôi" }),
      color: "#00BCD4",
      bgColor: "#E0F2F1",
      icon: Heart,
      progress: 100,
      description: t("adoption.adoptedDesc", {
        defaultValue: "Thú cưng đã được giao cho bạn. Hãy yêu thương nó!",
      }),
    },
    rejected: {
      label: t("adoption.rejected", { defaultValue: "Từ chối" }),
      color: "#F44336",
      bgColor: "#FFEBEE",
      icon: XCircle,
      progress: 0,
      description: t("adoption.rejectedDesc", {
        defaultValue: "Đơn không phù hợp. Liên hệ pet owner để biết chi tiết.",
      }),
    },
  };

  const config = statusConfig[status] || statusConfig.pending;
  const IconComponent = config.icon;

  const timeline = [
    { step: 1, label: t("adoption.step1", { defaultValue: "Chờ xử lý" }) },
    { step: 2, label: t("adoption.step2", { defaultValue: "Đã phê duyệt" }) },
    { step: 3, label: t("adoption.step3", { defaultValue: "Đã phỏng vấn" }) },
    { step: 4, label: t("adoption.step4", { defaultValue: "Đã nhận nuôi" }) },
  ];

  const getStepNumber = () => {
    const steps = {
      pending: 1,
      under_review: 1,
      approved: 2,
      interview_scheduled: 3,
      adopted: 4,
      rejected: 0,
      admin_approved: 2,
    };
    return steps[status] || 1;
  };

  const currentStep = getStepNumber();

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      {/* Status Card */}
      <div
        style={{
          borderRadius: "12px",
          padding: "24px",
          color: "white",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          backgroundColor: config.color,
        }}
      >
        <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
          <div>
            <h2
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                marginBottom: "8px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <IconComponent
                style={{
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                }}
              />
              {config.label}
            </h2>
            <p style={{ fontSize: "14px", opacity: 0.95, lineHeight: 1.6 }}>
              {config.description}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar - Small */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
          }}
        >
          <span style={{ fontSize: "13px", fontWeight: "600", color: "#333" }}>
            {t("adoption.processingProgress", {
              defaultValue: "Tiến độ xử lý",
            })}
          </span>
          <span
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: config.color,
            }}
          >
            {config.progress}%
          </span>
        </div>
        <div
          style={{
            width: "100%",
            backgroundColor: "#e0e0e0",
            borderRadius: "6px",
            height: "6px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              borderRadius: "6px",
              width: `${config.progress}%`,
              backgroundColor: config.color,
              transition: "width 0.7s ease-out",
            }}
          />
        </div>
      </div>

      {/* Timeline - Horizontal */}
      <div>
        <h3
          style={{
            fontSize: "12px",
            fontWeight: "bold",
            color: "#666",
            marginBottom: "20px",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {t("adoption.adoptionProcess", {
            defaultValue: "Quy trình nhận nuôi",
          })}
        </h3>

        {/* Timeline container */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            width: "100%",
            gap: "0",
          }}
        >
          {timeline.map((item, idx) => {
            const isCompleted = currentStep > item.step;
            const isCurrent = currentStep === item.step;

            return (
              <div
                key={item.step}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flex: 1,
                  position: "relative",
                }}
              >
                {/* Connector line above */}
                {idx > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "18px",
                      left: "-50%",
                      width: "100%",
                      height: "3px",
                      backgroundColor:
                        currentStep > item.step ? "#4CAF50" : "#e0e0e0",
                      zIndex: 0,
                    }}
                  />
                )}

                {/* Step Circle */}
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "16px",
                    fontWeight: "bold",
                    backgroundColor: isCompleted
                      ? "#4CAF50"
                      : isCurrent
                      ? config.color
                      : "#e0e0e0",
                    color: isCompleted || isCurrent ? "white" : "#999",
                    boxShadow: isCurrent
                      ? `0 0 12px ${config.color}80`
                      : "none",
                    transform: isCurrent ? "scale(1.15)" : "scale(1)",
                    transition: "all 0.3s ease",
                    zIndex: 2,
                    marginBottom: "12px",
                  }}
                >
                  {item.step}
                </div>

                {/* Step Label */}
                <div
                  style={{
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#666",
                    fontWeight: "500",
                    lineHeight: "1.3",
                    minWidth: "70px",
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status History */}
      <div>
        <h3
          style={{
            fontSize: "12px",
            fontWeight: "bold",
            color: "#666",
            marginBottom: "12px",
            textTransform: "uppercase",
          }}
        >
          {t("adoption.changeHistory", { defaultValue: "Lịch sử thay đổi" })}
        </h3>
        <div
          style={{
            backgroundColor: "#f9f9f9",
            borderRadius: "8px",
            padding: "12px",
            border: "1px solid #e0e0e0",
          }}
        >
          {/* Submission date */}
          <div
            style={{
              paddingBottom: "10px",
              borderBottom: "1px solid #e0e0e0",
              marginBottom: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "8px",
              }}
            >
              <span
                style={{ fontSize: "12px", fontWeight: "500", color: "#333" }}
              >
                {t("adoption.submitted", { defaultValue: "Nộp đơn" })}
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: "#999",
                  whiteSpace: "nowrap",
                }}
              >
                {new Date(adoptionRequest.createdAt).toLocaleDateString(
                  "vi-VN"
                )}
              </span>
            </div>
          </div>

          {/* Status history */}
          {adoptionRequest.statusHistory &&
          adoptionRequest.statusHistory.length > 0 ? (
            [...adoptionRequest.statusHistory].reverse().map((entry, idx) => (
              <div
                key={idx}
                style={{
                  paddingBottom: "10px",
                  borderBottom:
                    idx < adoptionRequest.statusHistory.length - 1
                      ? "1px solid #e0e0e0"
                      : "none",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "500",
                      color: "#333",
                    }}
                  >
                    {entry.status.toUpperCase().replace(/_/g, " ")}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      color: "#999",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {new Date(entry.changedAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                {entry.note && (
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#666",
                      marginTop: "4px",
                      fontStyle: "italic",
                    }}
                  >
                    {entry.note}
                  </p>
                )}
              </div>
            ))
          ) : (
            <div
              style={{
                fontSize: "12px",
                color: "#999",
                textAlign: "center",
                padding: "8px",
              }}
            >
              Chưa có cập nhật trạng thái
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusDisplay;
