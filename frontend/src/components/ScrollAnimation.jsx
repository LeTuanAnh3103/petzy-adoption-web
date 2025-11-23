// frontend/src/components/ScrollAnimation.jsx
import React from "react";
import { motion } from "framer-motion";

const ScrollAnimation = ({ children, delay = 0 }) => {
  return (
    <motion.div
      // Trạng thái ban đầu (ẩn và nằm thấp xuống 50px)
      initial={{ opacity: 0, y: 50 }}
      // Trạng thái khi lướt tới (hiện ra và trồi lên)
      whileInView={{ opacity: 1, y: 0 }}
      // Cấu hình chuyển động (mượt mà như lò xo)
      transition={{
        duration: 0.6,
        delay: delay,
        type: "spring",
        bounce: 0.3,
      }}
      // Chỉ chạy 1 lần duy nhất khi lướt tới
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

export default ScrollAnimation;
