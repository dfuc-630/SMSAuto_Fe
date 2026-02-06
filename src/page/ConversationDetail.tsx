import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import { 
  MessageCircle,
  CheckCircle, 
  XCircle, 
  Clock 
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { ConversationAPI } from "../apis/conversation.api";
import { ConversationDetail as ConversationDetailType } from "../types";
import campaignApi from "../apis/campaign.api";
import { conversationTranslations } from "../config/conversation_i18n";
import { extractMessageFromError } from "../utils/library";

export default function ConversationDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [messages, setMessages] = useState<ConversationDetailType[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const queryClient = useQueryClient();
  const [total, setTotal] = useState(0);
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
  const getConversationParams = useCallback(() => {
    if (!id) return null;
    const [phone_sender, sms_sender] = id.split('-');
    return { phone_sender, sms_sender };
  }, [id]);
  const loadConversationMessages = useCallback(async (page = 1, reset = false) => {
    const params = getConversationParams();
    if (!params) return;
    try {
      setLoadingMessages(true);
      
      if (reset) {
        setMessages([]);
        setCurrentPage(1);
        setHasMore(true);
      }
      const response = await ConversationAPI.getConversationDetail({        
        current: page,
        page_size: 10,
        phone_sender: params.phone_sender,
        sms_sender: params.sms_sender,
      });
      if (response?.results) {
        const newMessages = [...response.results].reverse();
        setTotal(response?.meta?.total || 0);
        if (reset || page === 1) {
          setMessages(newMessages);
          setShouldAutoScroll(true);
        } else {
          const olderMessages = [...response.results];
          setMessages(prev => [...olderMessages, ...prev]);
          setShouldAutoScroll(false);
        }
        setCurrentPage(page);
        setHasMore(page < (response.meta?.pages || 1));
        queryClient.invalidateQueries({
          queryKey: ["conversations"],
        });
      }
    } catch (error: any) {
      toast.error(t.loadMessageError.replace('{error}', extractMessageFromError(error)));
    } finally {
      setLoadingMessages(false);
    }
  }, [getConversationParams, t, queryClient]);
  const loadMoreMessages = async () => {
    if (!hasMore || loadingMessages) return;
    
    try {
      setLoadingMessages(true);
      const nextPage = currentPage + 1;
      const container = messagesContainerRef.current;
      const scrollHeightBefore = container?.scrollHeight || 0;
      await loadConversationMessages(nextPage, false);
      requestAnimationFrame(() => {
        if (container) {
          const scrollHeightAfter = container.scrollHeight;
          container.scrollTop = scrollHeightAfter - scrollHeightBefore;
        }
      });
    } catch (error: any) {
      toast.error(t.loadMoreMessageError.replace('{error}', extractMessageFromError(error)));
    }
  };

  // Handle scroll for loading more messages
  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container || loadingMessages || !hasMore) return;
    if (container.scrollTop <= 50) {
      loadMoreMessages();
    }
  };
  const handleSendMessage = async () => {
    if (!newMessage.trim()) {
      toast.error(t.enterMessageContent);
      return;
    }
    const params = getConversationParams();
    if (!params) {
      toast.error(t.selectConversation);
      return;
    }
    setSending(true);
    try {
      const body = {
        phone: params.sms_sender,
        message: newMessage,
        sender_phone: params.phone_sender
      };

      await campaignApi.sendOne(body);
      toast.success(t.sendMessageSuccess);
      setNewMessage("");
      await loadConversationMessages(1, true);
      setShouldAutoScroll(true);
      setTimeout(() => {
        if (messagesContainerRef.current) {
          const container = messagesContainerRef.current;
          container.scrollTop = container.scrollHeight;
        }
      }, 300);
      
      // Invalidate conversation list
      queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    } catch (error: any) {
      toast.error(extractMessageFromError(error));
    } finally {
      setSending(false);
    }
  };

  // Auto scroll to bottom when needed
  useEffect(() => {
    if (shouldAutoScroll && messages.length > 0 && messagesContainerRef.current) {
      // Use setTimeout to ensure DOM is fully rendered
      const timer = setTimeout(() => {
        if (messagesContainerRef.current) {
          const container = messagesContainerRef.current;
          container.scrollTop = container.scrollHeight;
        }
        setShouldAutoScroll(false);
      }, 100); // Small delay to ensure messages are rendered
      
      return () => clearTimeout(timer);
    }
  }, [messages.length, shouldAutoScroll]);

  // Reset state when conversation ID changes
  useEffect(() => {
    if (id) {
      // Clear current state
      setMessages([]);
      setCurrentPage(1);
      setHasMore(true);
      setLoadingMessages(false);
      setShouldAutoScroll(false);
      loadConversationMessages(1, true);
      queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    }
  }, [id, location.search, loadConversationMessages, queryClient]);
  useEffect(() => {
    if (messages.length > 0 && messagesContainerRef.current) {
      // Force scroll to bottom when messages first load
      const container = messagesContainerRef.current;
      setTimeout(() => {
        container.scrollTop = container.scrollHeight;
      }, 200);
    }
  }, [messages.length > 0 && id]);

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
  const params = getConversationParams();
  if (!params) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {t.selectConversationTitle}
          </h3>
          <p className="text-gray-500">
            {t.selectConversationDescription}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Messages Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {/* <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-medium">
            {params.sms_sender.slice(-2)}
          </div> */}
          <div>
            <h3 className="font-semibold text-gray-900">
              {params.sms_sender}
            </h3>
            <p className="text-sm text-gray-500">
              {total} {t.messagesCount}
            </p>
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
        onScroll={handleScroll}
      >
        {/* Chỉ hiển thị loading khi load trang cũ hơn (page > 1) */}
        {loadingMessages && currentPage > 1 && messages.length > 0 && (
          <div className="text-center py-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        )}
        
        {/* Hiển thị loading khi lần đầu load conversation */}
        {loadingMessages && messages.length === 0 && (
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-3"></div>
              <p className="text-gray-600">{t.loadingMessages}</p>
            </div>
          </div>
        )}
        
        {messages.map((message, index) => (
          <div
            key={`${message.timestamp}-${index}`}
            className={`flex ${message.type === "outbound" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow ${
                message.type === "outbound"
                  ? "bg-gradient-to-br from-blue-500 to-blue-700 text-white"
                  : "bg-gray-100 text-gray-900"
              }`}
            >
              <p className="text-sm whitespace-pre-line">{message.content}</p>
              <div className="flex items-center justify-end gap-1 mt-1">
                <span
                  className={`text-xs ${
                    message.type === "outbound"
                      ? "text-blue-100"
                      : "text-gray-500"
                  }`}
                >
                  {formatTime(message.timestamp)}
                </span>
                {message.type === "outbound" && (
                  <div className="ml-1">
                    {getStatusIcon(message.status)}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Form gửi tin nhắn */}
      <div className="p-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
        <form
          className="flex gap-3"
          onSubmit={e => {
            e.preventDefault();
            handleSendMessage();
          }}
        >
          <input
            type="text"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            placeholder={t.messageInput}
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            disabled={sending}
            maxLength={160}
          />
          <button
            type="submit"
            className="group bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center font-medium"
            disabled={sending || !newMessage.trim()}
          >
            {sending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                {t.sending}
              </>
            ) : (
              <>
                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M22 2L11 13"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z"/>
                </svg>
                {t.send}
              </>
            )}
          </button>
        </form>
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          <span>{t.maxCharacters}</span>
          <span className={newMessage.length > 160 ? "text-red-500 font-medium" : ""}>
            {t.characterCount.replace('{current}', newMessage.length.toString())}
          </span>
        </div>
      </div>
    </>
  );
}