// src/components/DonatePage.jsx
import React, { useState } from "react";
import DetailBanner from "./DetailBanner";
import ScrollAnimation from "./ScrollAnimation";
import { useTranslation } from "react-i18next"; // Import hook dịch
// Import assets via Vite so they build correctly
import paypalImg from "../assets/paypal.png";
import qrCodeImg from "../assets/qr-code.jpg";

const DonatePage = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    message: "",
  });

  // === SỬA LỖI 1: Khai báo state cho thông báo ===
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  // ============================================

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Dùng đúng tên state đã khai báo
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.msg || "Failed to submit feedback");

      // Dùng đúng tên state đã khai báo
      setSuccessMessage(
        t("donate.feedbackSuccess", {
          defaultValue: "Thank you for your feedback!",
        })
      );
      setFormData({ fullName: "", phone: "", email: "", message: "" }); // Reset form
    } catch (err) {
      // Dùng đúng tên state đã khai báo
      setErrorMessage(err.message);
    }
  };

  const bannerBreadcrumbs = [
    { name: t("header.home"), link: "/" },
    { name: t("header.support") },
  ];

  return (
    <>
      <DetailBanner
        title={t("donate.title", { defaultValue: "Donate" })}
        breadcrumbs={bannerBreadcrumbs}
      />

      <ScrollAnimation>
        <section className="donate-section">
          <div className="donate-container">
            <div className="feedback-form">
              <h2>{t("donate.feedbackTitle", { defaultValue: "Feedback" })}</h2>
              <p>
                {t("donate.feedbackDesc", {
                  defaultValue:
                    "If you have any ideas about the way that we are operating and developing. Please leave your feedback here!",
                })}
              </p>
              <form onSubmit={handleSubmit}>
                {/* === SỬA LỖI 2: Hiển thị thông báo === */}
                {successMessage && (
                  <div className="success-message">{successMessage}</div>
                )}
                {errorMessage && (
                  <div className="error-message">{errorMessage}</div>
                )}
                {/* ===================================== */}

                <div className="form-group">
                  <label htmlFor="fullName">
                    {t("donate.fullName", { defaultValue: "Fullname" })}*
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">
                    {t("donate.phone", { defaultValue: "Phone" })}
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="+8401234567"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">
                    {t("donate.email", { defaultValue: "Email" })}
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="example@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="message">
                    {t("donate.message", { defaultValue: "Message" })}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="5"
                    required
                  ></textarea>
                </div>
                <button type="submit" className="send-button">
                  {t("donate.send", { defaultValue: "SEND" })}
                </button>
              </form>
            </div>

            <div className="donation-channels">
              <h2>
                {t("donate.channelsTitle", {
                  defaultValue: "Channels to receive donations",
                })}
              </h2>
              {/* <div className="channel-item">
                <i className="fa-solid fa-building-columns"></i>
                <div>
                  <strong>Nguyen Manh Truong Dat</strong>
                  <p>Techcombank: 4321032004</p>
                </div>
              </div> */}
              <div className="channel-item">
                <img
                  src={paypalImg}
                  alt="Da Nang Animal Rescue"
                  className="qr-code"
                  style={{ width: "80px", height: "80px" }}
                />
                <div>
                  <strong>
                    {t("donate.momo", {
                      defaultValue: "Da Nang Animal Rescue ",
                    })}
                  </strong>
                  <p>Da Nang Animal Rescue</p>
                </div>
              </div>
              <div className="channel-item">
                <img
                  src={qrCodeImg}
                  alt="Momo QR Code"
                  className="qr-code"
                  style={{ width: "80px", height: "80px" }}
                />
                <div>
                  <strong>
                    {t("donate.momo", { defaultValue: "QR code " })}
                  </strong>
                  <p>Nguyen Manh Truong Dat</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </ScrollAnimation>
    </>
  );
};

export default DonatePage;
