import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Search, Phone, CheckCircle, XCircle, Clock } from "lucide-react";
import { useConversation } from "../hooks/useConversation";
import { conversationTranslations } from "../config/conversation_i18n";
import { Conversation } from "../types";

export default function ConversationList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchConfig, setSearchConfig] = useState({
    current: 1,
    page_size: 10,
    search: ""
  });
  const [filterReadStatus, setFilterReadStatus] = useState("");
  const conversationListRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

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

  const { data: conversationsData, isLoading} = useConversation(searchConfig);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const trimmedSearch = searchTerm.trim();
      setHasMore(true);
      setIsLoadingMore(false);
      setSearchConfig(prev => ({
        ...prev,
        current: 1,
        search: trimmedSearch,
        is_read: filterReadStatus,
      }));
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, filterReadStatus]);

  useEffect(() => {
    if (!conversationsData) {
      return;
    }

    const results = conversationsData.results || [];
    // console.log('API results:', results, 'current page:', searchConfig.current);
    
    setConversations(prev => {
      if (searchConfig.current === 1) {
        return results;
      }
      const existingKeys = new Set(prev.map(item => `${item.phone_sender}-${item.sms_sender}`));
      const newItems = results.filter(item => {
        const key = `${item.phone_sender}-${item.sms_sender}`;
        if (existingKeys.has(key)) {
          return false;
        }
        existingKeys.add(key);
        return true;
      });

      return [...prev, ...newItems];
    });
    const totalPages = conversationsData.meta?.pages || 1;
    setHasMore(searchConfig.current < totalPages);
    setIsLoadingMore(false);
  }, [conversationsData, searchConfig.current]);
  // console.log(conversations)
  const currentConversationId = location.pathname.split('/conversation/')[1];

  const handleSelectConversation = (conversation: Conversation) => {
    const conversationId = `${conversation.phone_sender}-${conversation.sms_sender}`;
    const timestamp = Date.now();
    navigate(`/conversation/${conversationId}?refresh=${timestamp}`);
  };

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm("");
  };

  // Handle filter change
  const handleFilterChange = (status: string) => {
    setFilterReadStatus(status);
    setSearchConfig(prev => ({
      ...prev,
      current: 1,
      is_read: status,
    }));
  };

  // Load more conversations for infinite scroll
  const loadMoreConversations = () => {
    if (!hasMore || isLoading || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);
    setSearchConfig(prev => ({
      ...prev,
      current: prev.current + 1,
    }));
  };

  // Handle scroll event for infinite scroll
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const { scrollTop, scrollHeight, clientHeight } = target;

    // Load more when user is near the bottom (100px threshold) and has more data
    if (hasMore && !isLoading && !isLoadingMore && scrollHeight - scrollTop - clientHeight < 100) {
      loadMoreConversations();
    }
  };

  const formatTime = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "sent":
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case "received":
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case "delivered":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "sending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t.conversations}
        </h3>
        
        {/* Search Input */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder={t.searchConversations}
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {/* Clear button inside input */}
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {/* All */}
          <div
            onClick={() => handleFilterChange("")}
            className={`flex-1 text-center py-2 px-3 rounded-md cursor-pointer transition-all duration-200 ${
              filterReadStatus === ""
                ? 'bg-white text-blue-600 font-semibold shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="text-sm">{language === 'vi' ? 'Tất cả' : 'All'}</span>
          </div>

          {/* Read */}
          <div
            onClick={() => handleFilterChange("True")}
            className={`flex-1 text-center py-2 px-3 rounded-md cursor-pointer transition-all duration-200 ${
              filterReadStatus === "True"
                ? 'bg-white text-green-600 font-semibold shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="text-sm">{language === 'vi' ? 'Đã đọc' : 'Read'}</span>
          </div>

          {/* Unread */}
          <div
            onClick={() => handleFilterChange("False")}
            className={`flex-1 text-center py-2 px-3 rounded-md cursor-pointer transition-all duration-200 ${
              filterReadStatus === "False"
                ? 'bg-white text-red-600 font-semibold shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="text-sm">{language === 'vi' ? 'Chưa đọc' : 'Unread'}</span>
          </div>
        </div>
      </div>

      {/* Conversation List */}
      <div 
        ref={conversationListRef}
        className="flex-1 overflow-y-auto"
        onScroll={handleScroll}
      >
        {isLoading && conversations.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-gray-500">{t.loadingConversations}</p>
            </div>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">{t.noConversations}</p>
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {conversations.map((conversation) => {
              const conversationId = `${conversation.phone_sender}-${conversation.sms_sender}`;
              const isSelected = currentConversationId === conversationId;
              
              return (
                <div
                  key={conversationId}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-50 relative ${
                    isSelected ? 'bg-blue-50 border border-blue-200' : 'border border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Header row with name and time */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex-1">
                          {conversation.contact_name ? (
                            <p className={`font-semibold text-gray-900 text-sm`}>
                              {conversation.sms_sender} - {conversation.contact_name}
                            </p>
                          ):(
                            <p className={`font-semibold text-gray-900 text-sm`}>
                              {conversation.sms_sender}
                            </p>
                          )}
                          {conversation.apartment_code  && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              {conversation.apartment_code}
                            </p>
                          )}
                        </div>
                        <div className="text-right ml-3">
                          <span className="text-xs text-gray-400">
                            {formatTime(conversation.last_message?.timestamp || new Date())}
                          </span>
                        </div>
                      </div>

                      {/* Message preview */}
                      <p className={`text-sm text-gray-600 truncate mb-2 ${!conversation.is_read ? 'font-medium text-gray-900' : ''}`}>
                        {conversation.last_message?.content || t.noMessages}
                      </p>

                      {/* Status row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            conversation.last_message?.type === 'outbound'
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-blue-100 text-blue-700 border border-blue-200'
                          }`}>
                            {conversation.last_message?.type === "outbound" ? t.outbound : t.inbound}
                          </span>
                          {/* Status icon */}
                          {conversation.last_message?.status && getStatusIcon(conversation.last_message.status)}
                          {/* Additional unread badge in status row */}
                          {!conversation.is_read && (
                            <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 font-medium">
                              {t.unread}
                            </span>
                          )}
                        </div>
                        
                        {/* Phone sender badge with unread indicator */}
                        <div className="relative">
                          {/* Unread count indicator */}
                          {!conversation.is_read && conversation.unread_count > 0 && (
                            <div className="absolute -top-10 -right-2 z-10">
                              <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow-lg">
                                {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
                              </div>
                            </div>
                          )}
                          
                          <button
                            type="button"
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 text-xs font-medium border border-indigo-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200"
                            title={`${conversation.phone_sender}`}
                          >
                            <Phone className="h-3 w-3" />
                            {t.sentFrom} {conversation.phone_sender}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Loading more indicator */}
            {isLoadingMore && (
              <div className="flex items-center justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
                <span className="ml-2 text-sm text-gray-500">Đang tải thêm...</span>
              </div>
            )}

            {/* End of list indicator */}
            {!hasMore && conversations.length > 0 && (
              <div className="text-center py-4">
                <span className="text-sm text-gray-400">Đã hiển thị tất cả cuộc hội thoại</span>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}