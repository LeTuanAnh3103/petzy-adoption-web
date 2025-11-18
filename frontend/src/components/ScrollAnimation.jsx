// frontend/src/components/ScrollAnimation.jsx
import React from "react";
import { useInView } from "react-intersection-observer";

const ScrollAnimation = ({ children }) => {
  const { ref, inView } = useInView({
    triggerOnce: true, // Chỉ kích hoạt hiệu ứng 1 lần
    threshold: 0.1, // Kích hoạt khi 10% component hiện ra
  });

  return (
    <div ref={ref} className={`scroll-animation ${inView ? "is-visible" : ""}`}>
      {children}
    </div>
  );
};

export default ScrollAnimation;
