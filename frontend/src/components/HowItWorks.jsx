import React from "react";
import { Search, MessageCircle, Home } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      id: 1,
      icon: <Search size={32} strokeWidth={2.5} />,
      title: "Tìm kiếm Thú cưng",
      desc: "Duyệt qua danh sách các bé thú cưng đang chờ được nhận nuôi trên hệ thống Petzy.",
    },
    {
      id: 2,
      icon: <MessageCircle size={32} strokeWidth={2.5} />,
      title: "Liên hệ Chủ sở hữu",
      desc: "Kết nối trực tiếp với người đang chăm sóc hoặc trạm cứu hộ để tìm hiểu thêm.",
    },
    {
      id: 3,
      icon: <Home size={32} strokeWidth={2.5} />,
      title: "Đón bé về nhà",
      desc: "Hoàn tất thủ tục nhận nuôi và đưa người bạn mới về ngôi nhà thân yêu của bạn.",
    },
  ];

  return (
    <section className="how-it-works">
      <div className="container">
        {/* HEADER SECTION */}
        <div className="section-header">
          <h2 className="main-title">
            Cách thức <span className="highlight">Nhận nuôi</span>
          </h2>
        </div>

        {/* STEPS SECTION */}
        <div className="steps-container">
          {/* Đường kẻ đứt nét nền */}
          <div className="dashed-line"></div>

          <div className="steps-row">
            {steps.map((step) => (
              <div key={step.id} className="step-item">
                <div className="icon-wrapper">
                  <div className="main-icon">{step.icon}</div>
                  {/* Số thứ tự nhỏ (Badge) */}
                  <div className="step-badge">{step.id}</div>
                </div>

                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
