// frontend/src/components/AnimatedPage.jsx
import React from "react";
import { motion } from "framer-motion";

const animations = {
  // Bắt đầu: Mờ và nằm thấp xuống 20px
  initial: { opacity: 0, y: 20 },

  // Kết thúc: Rõ nét và về vị trí chuẩn
  animate: { opacity: 1, y: 0 },

  // Khi thoát: Mờ dần và trôi nhẹ lên trên
  exit: { opacity: 0, y: -20 },
};

const AnimatedPage = ({ children }) => {
  return (
    <motion.div
      variants={animations}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }} // Thời gian nhanh hơn một chút (0.3s) cho mượt
    >
      {children}
    </motion.div>
  );
};

export default AnimatedPage;
