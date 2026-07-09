import React, { useState } from "react";
import DetailBanner from "./DetailBanner";
import ScrollAnimation from "./ScrollAnimation";
import { useTranslation } from "react-i18next";
import { Copy, Check } from "lucide-react"; // Import icon Copy
import { apiUrl } from "../config/api";

// Import ảnh
import paypalImg from "../assets/paypal.png"; // Đảm bảo bạn có ảnh này
import qrCodeImg from "../assets/qr-code.jpg"; // Đảm bảo bạn có ảnh này

const DonatePage = () => {
  const { t } = useTranslation();

  // State form
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    message: "",
  });

  // State thông báo form
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // State cho chức năng Copy
  const [copiedId, setCopiedId] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch(apiUrl("/feedback"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to submit");

      setSuccessMessage(
        t("donate.feedbackSuccess")
      );
      setFormData({ fullName: "", phone: "", email: "", message: "" });
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  // Hàm copy vào bộ nhớ đệm
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000); // Reset sau 2s
  };

  const bannerBreadcrumbs = [
    { name: t("header.home"), link: "/" },
    { name: t("header.support") },
  ];

  return (
    <>
      <DetailBanner
        title={t("donate.title")}
        breadcrumbs={bannerBreadcrumbs}
      />

      <ScrollAnimation>
        <section className="donate-section">
          <div className="donate-container">
            {/* --- CỘT TRÁI: FORM --- */}
            <div className="feedback-form">
              <h2>
                {t("donate.feedbackTitle")}
              </h2>
              <p>
                {t("donate.feedbackDesc")}
              </p>

              <form onSubmit={handleSubmit}>
                {successMessage && (
                  <div className="success-message">{successMessage}</div>
                )}
                {errorMessage && (
                  <div className="error-message">{errorMessage}</div>
                )}

                <div className="form-group">
                  <label htmlFor="fullName">
                    {t("donate.fullName")}*
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Your Name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">
                    {t("donate.phone")}
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+84..."
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">
                    {t("donate.email")}
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@gmail.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="message">
                    {t("donate.message")}*
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder="Write your thoughts here..."
                  ></textarea>
                </div>

                <button type="submit" className="send-button">
                  {t("donate.send")}
                </button>
              </form>
            </div>

            {/* --- CỘT PHẢI: KÊNH DONATE --- */}
            <div className="donation-channels">
              <h2>
                {t("donate.channelsTitle")}
              </h2>

              {/* Kênh 1: PayPal */}
              <div className="channel-item">
                <img src={paypalImg} alt="PayPal" className="qr-code" />
                <div className="channel-info">
                  <strong>PayPal</strong>
                  <p>
                    dananganimal@paypal.com
                    <button
                      className="copy-btn"
                      onClick={() =>
                        handleCopy("dananganimal@paypal.com", "paypal")
                      }
                    >
                      {copiedId === "paypal" ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </p>
                  <p style={{ fontSize: "0.8rem", marginTop: "5px" }}>
                    Da Nang Animal Rescue
                  </p>
                </div>
              </div>

              {/* Kênh 2: MoMo / QR */}
              <div className="channel-item">
                <img src={qrCodeImg} alt="MoMo QR" className="qr-code" />
                <div className="channel-info">
                  <strong>MoMo / Bank QR</strong>
                  <p>
                    0123456789
                    <button
                      className="copy-btn"
                      onClick={() => handleCopy("0123456789", "momo")}
                    >
                      {copiedId === "momo" ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </p>
                  <p style={{ fontSize: "0.8rem", marginTop: "5px" }}>
                    Nguyen Manh Truong Dat
                  </p>
                </div>
              </div>

              {/* Box cảm ơn */}
              <div
                style={{
                  background: "#FFF4E5",
                  padding: "20px",
                  borderRadius: "15px",
                  borderLeft: "5px solid #F6912F",
                  marginTop: "20px",
                  color: "#555",
                }}
              >
                <p style={{ margin: 0, fontSize: "0.95rem" }}>
                  Your support helps us provide food, medical care, and shelter
                  for rescued pets. Thank you! 🧡
                </p>
              </div>
            </div>
          </div>
        </section>
      </ScrollAnimation>
    </>
  );
};

export default DonatePage;
