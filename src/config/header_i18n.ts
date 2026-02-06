export const headerTranslations = {
  vi: {
    // System info
    systemTitle: "SMSAuto",
    systemDescription: "Hệ thống quản lý SMS",
    
    // Language dropdown
    languageLabel: "Ngôn ngữ",
    vietnamese: "Tiếng Việt",
    english: "English",
    vietnameseSubtitle: "Vietnamese",
    englishSubtitle: "English",
    
    // User greeting
    greeting: "Xin chào",
    
    // Logout
    logout: "Đăng xuất",
    
    // Tooltips
    vietnameseTooltip: "Tiếng Việt",
    englishTooltip: "English"
  },
  en: {
    // System info
    systemTitle: "SMSAuto",
    systemDescription: "SMS Management System",
    
    // Language dropdown
    languageLabel: "Language",
    vietnamese: "Vietnamese",
    english: "English",
    vietnameseSubtitle: "Tiếng Việt",
    englishSubtitle: "English",
    
    // User greeting
    greeting: "Welcome",
    
    // Logout 
    logout: "Logout",
    
    // Tooltips
    vietnameseTooltip: "Vietnamese",
    englishTooltip: "English"
  }
};

export type HeaderTranslationKey = keyof typeof headerTranslations.vi;
