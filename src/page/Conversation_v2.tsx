/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "react-toastify";
import campaignApi from "../apis/campaign.api";
import { ConversationAPI } from "../apis/conversation.api";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle, XCircle, Clock, MessageCircle, Search } from "lucide-react";
import { useConversation } from "../hooks/useConversation";
import { Conversation, ConversationDetail } from "../types";
import { extractMessageFromError } from "../utils/library";
import { conversationTranslations } from "../config/conversation_i18n";
export default function ConversationV2() {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [messages, setMessages] = useState<ConversationDetail[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const queryClient = useQueryClient();
  const lastSelectedConversationRef = useRef<string | null>(null);
  const [conversationPage, setConversationPage] = useState(1);
  const [conversationPageSize] = useState(10); 
  const [totalConversationPages, setTotalConversationPages] = useState(1);
  const { data: conversationsData, isLoading } = useConversation({
    current: conversationPage,
    page_size: conversationPageSize,
    search: searchTerm.trim(),
  });
  const conversations = conversationsData?.results || [];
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
  useEffect(() => {
    if (conversationsData?.meta?.pages) {
      setTotalConversationPages(conversationsData.meta.pages);
    }
  }, [conversationsData]);

  // Function to handle conversation click and fetch messages
  const handleClickConversation = async (conversation: Conversation) => {
    try {
      // Set conversation key for tracking
      const conversationKey = `${conversation.phone_sender}-${conversation.sms_sender}`;
      lastSelectedConversationRef.current = conversationKey;
      
      setSelectedConversation(conversation);
      setMessages([]); // Clear messages immediately
      setCurrentPage(1);
      setHasMore(true);
      setLoadingMessages(true);

      // Call API to get conversation details
      const response = await ConversationAPI.getConversationDetail({
        current: 1,
        page_size: 10,
        phone_sender: conversation.phone_sender,
        sms_sender: conversation.sms_sender,
      });

      if (response?.results) {
        const newMessages = [...response.results].reverse();
        setMessages(newMessages);
        setHasMore(1 < (response.meta?.pages || 1));
        setShouldAutoScroll(true); // Đánh dấu cần auto scroll cho conversation mới
        
        // Smooth scroll to bottom after DOM updates
        requestAnimationFrame(() => {
          if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTo({
              top: messagesContainerRef.current.scrollHeight,
              behavior: 'smooth'
            });
          }
        });
      }

      // Đánh dấu conversation là đã đọc nếu chưa đọc
      if (!conversation.is_read) {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
      }
    } catch (error: any) {
      toast.error(t.loadMessageError.replace('{error}', extractMessageFromError(error)));
    } finally {
      setLoadingMessages(false);
    }
  };

  // Function to load more messages (for pagination)
  const loadMoreMessages = async () => {
    if (!selectedConversation || loadingMessages || !hasMore) return;
    
    try {
      setLoadingMessages(true);
      const nextPage = currentPage + 1;
      
      // Store current scroll position and height before adding new messages
      const container = messagesContainerRef.current;
      const scrollHeightBefore = container?.scrollHeight || 0;
      
      const response = await ConversationAPI.getConversationDetail({
        current: nextPage,
        page_size: 10,
        phone_sender: selectedConversation.phone_sender,
        sms_sender: selectedConversation.sms_sender,
      });

      if (response?.results) {
        const newMessages = [...response.results].reverse();
        setMessages(prev => [...newMessages, ...prev]);
        setCurrentPage(nextPage);
        setHasMore(nextPage < (response.meta?.pages || 1));
        setShouldAutoScroll(false); // Không auto scroll khi load tin nhắn cũ
        
        // Maintain scroll position after new messages are added
        requestAnimationFrame(() => {
          if (container) {
            const scrollHeightAfter = container.scrollHeight;
            const scrollHeightDiff = scrollHeightAfter - scrollHeightBefore;
            container.scrollTop = container.scrollTop + scrollHeightDiff;
          }
        });
      }
    } catch (error: any) {
      toast.error(t.loadMoreMessageError.replace('{error}', extractMessageFromError(error)));
    } finally {
      setLoadingMessages(false);
    }
  };
  
  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container || loadingMessages || !hasMore) return;
    
    // Trigger load more when scrolled near the top (within 50px)
    if (container.scrollTop <= 50) {
      loadMoreMessages();
    }
  };
  
  const handleSendMessage = async () => {
    if (!newMessage.trim()) {
      toast.error(t.enterMessageContent);
      return;
    }
    if (!selectedConversation) {
      toast.error(t.selectConversation);
      return;
    }
    setSending(true);
    try {
      const body = {
        phone: selectedConversation.sms_sender,
        message: newMessage,
        sender_phone: selectedConversation.phone_sender || ""
      };
        await campaignApi.sendOne(body);
        toast.success(t.sendMessageSuccess);
        setNewMessage("");
        
        // Refresh conversation detail to get new message
        handleClickConversation(selectedConversation);
        setShouldAutoScroll(true); // Đánh dấu cần auto scroll cho tin nhắn mới
        
        queryClient.invalidateQueries({
          queryKey: ["conversations", { current: 1, page_size: 10 }],
        });
        
        // Smooth scroll to bottom after new message is sent
        requestAnimationFrame(() => {
          if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTo({
              top: messagesContainerRef.current.scrollHeight,
              behavior: 'smooth'
            });
          }
        });
    } catch (error: any) {
      toast.error(extractMessageFromError(error));
    } finally {
      setSending(false);
    }
  };


  useEffect(() => {
    // Auto scroll to bottom only when shouldAutoScroll is true (new conversation or new message sent)
    if (shouldAutoScroll && messages.length > 0 && messagesContainerRef.current) {
      // Use requestAnimationFrame for better performance and smoother scrolling
      const timer = requestAnimationFrame(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTo({
            top: messagesContainerRef.current.scrollHeight,
            behavior: 'smooth'
          });
        }
      });
      
      // Reset shouldAutoScroll after scrolling
      setShouldAutoScroll(false);
      
      return () => cancelAnimationFrame(timer);
    }
  }, [messages.length, shouldAutoScroll]); 

  const handleSelectConversation = useCallback((conversation: Conversation) => {
    handleClickConversation(conversation);
  }, []);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalConversationPages) {
      setConversationPage(page);
      // Reset selected conversation when changing page
      setSelectedConversation(null);
    }
  };

  const handlePrevPage = () => {
    if (conversationPage > 1) {
      handlePageChange(conversationPage - 1);
    }
  };

  const handleNextPage = () => {
    if (conversationPage < totalConversationPages) {
      handlePageChange(conversationPage + 1);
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
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-600 rounded-lg">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.pageTitle}</h1>
            <p className="text-gray-600">{t.pageDescription}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}

        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="font-semibold text-gray-900">{t.conversations}</h2>
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
                {conversationsData?.meta?.total || conversations.length}
              </span>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={t.searchConversations}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-6 text-center text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-3"></div>
                <p>{t.loadingConversations}</p>
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>{t.noConversations}</p>
              </div>
            ) : (
              conversations.map((conversation: Conversation, index: number) => (
                <div
                  key={index}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`p-4 border-b border-gray-50 cursor-pointer transition-colors hover:bg-gray-50 relative ${
                    selectedConversation?.sms_sender === conversation.sms_sender
                      ? "bg-blue-50 border-blue-200"
                      : ""
                  }`}
                >
                  
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Header row with name and time */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex-1">
                          <h4 className={`font-semibold text-gray-900 text-sm ${!conversation.is_read ? 'font-bold' : ''}`}>
                            {conversation.sms_sender}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {conversation.apartment_code || t.unknownApartment}
                          </p>
                        </div>
                        <div className="text-right ml-3">
                          <span className="text-xs text-gray-400">
                            {formatTime(conversation.last_message?.timestamp)}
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
                            {conversation.last_message?.type === 'outbound' ? t.outbound : t.inbound}
                          </span>
                          {getStatusIcon(conversation.last_message?.status || '')}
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
                            <div className="absolute -top-10 right-2 z-10">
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
                            <span>{t.sentFrom} {conversation.phone_sender}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Pagination Controls */}
          {totalConversationPages > 1 && (
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  {t.page.replace('{current}', conversationPage.toString()).replace('{total}', totalConversationPages.toString())}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={conversationPage === 1}
                    className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {t.previous}
                  </button>
                  
                  {/* Page Numbers */}
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalConversationPages) }, (_, i) => {
                      const pageNum = Math.max(1, Math.min(totalConversationPages - 4, conversationPage - 2)) + i;
                      if (pageNum > totalConversationPages) return null;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-1 text-sm rounded-md transition-colors ${
                            pageNum === conversationPage
                              ? "bg-blue-600 text-white"
                              : "bg-white border border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={handleNextPage}
                    disabled={conversationPage === totalConversationPages}
                    className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {t.next}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm flex flex-col overflow-hidden">
          {!selectedConversation ? (
            <div className="flex-1 flex items-center justify-center">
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
          ) : (
            <>
              {/* Messages Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                    {selectedConversation.sms_sender.slice(-2)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {selectedConversation.sms_sender} - {selectedConversation.contact_name || t.contactName} - {selectedConversation.apartment_code || t.apartmentCode}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {t.messagesCount.replace('{count}', messages.length.toString())}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages List */}
              <div 
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
                onScroll={handleScroll}
                style={{ scrollBehavior: 'smooth' }}
              >
                {/* Chỉ hiển thị loading khi load trang cũ hơn (currentPage > 1) */}
                {loadingMessages && currentPage > 1 && messages.length > 0 && (
                  <div className="text-center py-2">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                )}
                
                {/* Hiển thị loading khi lần đầu load conversation */}
                {loadingMessages && messages.length === 0 && selectedConversation && (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-3"></div>
                      <p className="text-gray-600">{t.loadingMessages}</p>
                    </div>
                  </div>
                )}
                
                {messages.map((message) => (
                  <div
                    key={message.id}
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
                <div ref={messagesEndRef} />
              </div>

              {/* Form gửi tin nhắn */}
              {selectedConversation && (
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
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
