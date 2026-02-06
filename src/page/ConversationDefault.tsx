import { MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { conversationTranslations } from "../config/conversation_i18n";

export default function ConversationDefault() {
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = conversationTranslations[language];

  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage === 'vi' || savedLanguage === 'en') {
        setLanguage(savedLanguage);
      }
    };

    window.addEventListener('storage', handleLanguageChange);
    window.addEventListener('languageChanged', handleLanguageChange);

    return () => {
      window.removeEventListener('storage', handleLanguageChange);
      window.removeEventListener('languageChanged', handleLanguageChange);
    };
  }, []);

  return (
    <div className="flex items-center justify-center h-full bg-gray-50">
      <div className="text-center">
        <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
          <MessageCircle className="h-10 w-10 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {t.selectConversationTitle}
        </h2>
        <p className="text-gray-600 max-w-sm">
          {t.selectConversationDescription}
        </p>
      </div>
    </div>
  );
}