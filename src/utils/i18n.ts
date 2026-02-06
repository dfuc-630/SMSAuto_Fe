// i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// 1. Định nghĩa resource (text tĩnh) cho các ngôn ngữ
const resources = {
  en: {
    translation: {
      sendButton: "Send",
      phoneLabel: "Phone Number",
      selectPlaceholder: "Select an option",
      noData: "No data available",
      // thêm các key khác ở đây...
    },
  },
  vi: {
    translation: {
      sendButton: "Gửi",
      phoneLabel: "Số điện thoại",
      selectPlaceholder: "Chọn một tùy chọn",
      noData: "Không có dữ liệu",
      // thêm các key khác ở đây...
    },
  },
  // nếu cần thêm ngôn ngữ khác:
  // jp: { translation: { ... } }
};

// 2. Khởi tạo i18n
i18n
  .use(initReactI18next) // bind react-i18next với i18next
  .init({
    resources,
    lng: "vi", // ngôn ngữ mặc định
    fallbackLng: "en", // fallback nếu key không có
    interpolation: {
      escapeValue: false, // React đã escape HTML, không cần nữa
    },
    react: {
      useSuspense: false, // tránh hiển thị loading
    },
  });

export default i18n;
