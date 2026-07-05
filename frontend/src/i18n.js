// frontend/src/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpApi from 'i18next-http-backend';

i18n
  // Sử dụng HttpApi để tải file dịch từ thư mục /public/locales
  .use(HttpApi)
  // Sử dụng LanguageDetector để tự động phát hiện ngôn ngữ trình duyệt
  .use(LanguageDetector)
  // Tích hợp i18n vào React
  .use(initReactI18next)
  // Khởi tạo
  .init({
    // Các ngôn ngữ được hỗ trợ
    supportedLngs: ['en', 'vi'],
    
    // Ngôn ngữ mặc định nếu không phát hiện được
    fallbackLng: 'vi',
    
    // Cấu hình cho LanguageDetector
    detection: {
      order: ['cookie', 'localStorage', 'navigator', 'htmlTag'], // Thứ tự ưu tiên phát hiện
      caches: ['cookie', 'localStorage'], // Nơi lưu ngôn ngữ người dùng đã chọn
    },
    
    // Cấu hình cho HttpApi
    backend: {
      loadPath: '/locales/{{lng}}/translation.json', // Đường dẫn đến file JSON
    },

    // Tắt Suspense của React (cho đơn giản)
    react: {
      useSuspense: false,
    },
  });

export default i18n;
