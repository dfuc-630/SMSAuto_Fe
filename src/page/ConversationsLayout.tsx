import { Outlet } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import ConversationList from "./ConversationList";
import { useState } from "react";
import { conversationTranslations } from "../config/conversation_i18n";

export default function ConversationsLayout() {
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = conversationTranslations[language];

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.pageTitle}</h1>
            <p className="text-gray-600">{t.pageDescription}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Left Column - Conversation List */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm flex flex-col overflow-hidden">
          <ConversationList />
        </div>

        {/* Right Column - Conversation Detail (Outlet) */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm flex flex-col overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
}