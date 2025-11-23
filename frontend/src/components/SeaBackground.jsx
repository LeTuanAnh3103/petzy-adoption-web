// frontend/src/components/SeaBackground.jsx
import React, { useState, useEffect, useRef } from "react";

const SeaBackground = ({ children }) => {
  const [vantaEffect, setVantaEffect] = useState(null);
  const myRef = useRef(null);

  useEffect(() => {
    // Kiểm tra xem script đã tải xong chưa
    if (!vantaEffect && window.VANTA) {
      try {
        setVantaEffect(
          window.VANTA.WAVES({
            el: myRef.current,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.0,
            minWidth: 200.0,
            scale: 1.0,
            scaleMobile: 1.0,
            color: 0x0077be, // Màu xanh biển
            shininess: 40.0, // Độ bóng
            waveHeight: 15.0, // Độ cao sóng
            waveSpeed: 0.85, // Tốc độ
            zoom: 0.8,
          })
        );
      } catch (error) {
        console.error("Vanta Error:", error);
      }
    }

    return () => {
      if (vantaEffect) vantaEffect.destroy();
    };
  }, [vantaEffect]);

  return (
    <div
      ref={myRef}
      style={{
        width: "100%",
        position: "relative",
        overflow: "hidden", // Cắt phần thừa
        borderRadius: "0 0 10px 10px", // Bo góc dưới cho đẹp (tùy chọn)
      }}
    >
      {/* Nội dung con (các nút gợi ý) sẽ nổi lên trên */}
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </div>
  );
};

export default SeaBackground;
