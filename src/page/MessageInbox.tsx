import { useState, useEffect } from "react";
import {
  MessageCircle,
  RefreshCw,
  Database,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Clock,
  Phone,
  Search,
  X,
} from "lucide-react";
import { useInbox} from "../hooks/useInbox";
import { InboxListConfig, InboxMessage } from "../types";
import { useSender } from "../hooks/useSender";
import { SyncConfirmModal } from "../components/syncConfirmModal";
import inboxApi from "../apis/inbox.api";
import { inboxTranslations } from "../config/inbox_i18n";

export default function MessageInbox() {
  const [current, setCurrent] = useState(1);
  const [page_size] = useState(10);
  const {data: senders} = useSender({current: 1, page_size: 100}, true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState(""); // Actual search query for API
  const [enableQuery, setEnableQuery] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(
    null
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);

  // const fetchToDatabase = useInboxDatabase("");

  const queryParams: InboxListConfig = {
    current,
    page_size,
    received_phone: "", 
    ...(searchQuery && { search: searchQuery }),
  };

  const {data: inboxData,isLoading,error,refetch} = useInbox(queryParams, enableQuery);
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  })
  const t = inboxTranslations[language];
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
    if (error && (error as any)?.status === 403) {
      setEnableQuery(false);
    }
  }, [error]);

  const handlePageChange = (newPage: number) => {
    setCurrent(newPage);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      console.log("Refreshing inbox data..."); // Debug log
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
  };

  const handleSearch = () => {
    setSearchQuery(searchTerm);
    // Reset to page 1 when searching
    if (current !== 1) {
      setCurrent(1);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setSearchQuery("");
    if (current !== 1) {
      setCurrent(1);
    }
  };

  const handleSyncClick = () => {
    setShowSyncModal(true);
  };

  const handleSyncConfirm = async (senderPhone: string) => {
    setIsSyncing(true);
    setShowSyncModal(false);
    
    try {
      console.log("Syncing to database with sender:", senderPhone); // Debug log
      
      // Gọi API với sender phone được chọn
      await inboxApi.getInboxDatabase(senderPhone);
      
      // Sau khi sync xong, refresh lại data
      await refetch();
      
    } catch (error) {
      console.error("Sync error:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60 * 1000) return t.justNow;
    if (diff < 60 * 60 * 1000)
      return `${Math.floor(diff / (60 * 1000))} ${t.minutesAgo}`;
    if (diff < 24 * 60 * 60 * 1000)
      return `${Math.floor(diff / (60 * 60 * 1000))} ${t.hoursAgo}`;

    return new Intl.DateTimeFormat(language === 'vi' ? "vi-VN" : "en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const totalPages = inboxData?.meta.pages || 0;

  if (isLoading && !inboxData) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
            <span className="text-gray-600 font-medium">
              {t.loadingMessage}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (error && (error as any)?.status === 403) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-red-800 font-semibold">
                {t.errorLoadingData}: {error.message}
              </p>
              <button
                onClick={() => {
                  setEnableQuery(true);
                  refetch();
                }}
                className="mt-2 text-red-600 hover:text-red-800 underline font-medium"
              >
                {t.tryAgain}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    // <PermissionGuard
    //   module="INBOX"
    //   apiPath="/api/v1/inbox"
    //   method="GET"
    //   // fallback={
    //   //   <ForbiddenError message="Bạn không có quyền truy cập tính năng INBOX" />
    //   // }
    // >
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <Inbox className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {t.pageTitle}
              </h2>
              <p className="text-gray-600">
                {t.pageDescription}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handleSyncClick}
              disabled={isSyncing}
              className="group flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50"
            >
              {isSyncing ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
              ) : (
                <Database className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform duration-200" />
              )}
              <span className="font-medium">
                {isSyncing ? t.syncing : t.syncData}
              </span>
            </button>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="group flex items-center px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50"
            >
              {isRefreshing ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent mr-2"></div>
              ) : (
                <RefreshCw className="h-5 w-5 mr-2 group-hover:rotate-180 transition-transform duration-300" />
              )}
              <span className="font-medium">
                {isRefreshing ? t.refreshing : t.refresh}
              </span>
            </button>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {t.messageStats}
                </h3>
                <p className="text-sm text-gray-500">
                  {t.pageOfTotal} {current} / {totalPages}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                {inboxData?.meta.total || 0}
              </div>
              <div className="text-sm text-gray-500">{t.totalMessages}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
          {/* Message List */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">
                  {t.messageList}
                </h3>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                  {inboxData?.results.length || 0} {t.messagesCount}
                </span>
              </div>
              
              {/* Search Bar */}
              <div className="mb-4">
                <div className="relative flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder={t.searchPlaceholder}
                      value={searchTerm}
                      onChange={handleSearchChange}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white text-sm"
                    />
                  </div>
                  <button
                    onClick={handleSearch}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 flex items-center gap-2 text-sm font-medium"
                  >
                    <Search className="h-4 w-4" />
                    {t.searchButton}
                  </button>
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors duration-200 flex items-center"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              
              {/* Search Results Info */}
              {searchQuery && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Search className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="text-sm text-blue-700 font-medium">
                        {t.searchResults} "{searchQuery}"
                      </span>
                    </div>
                    <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                      {inboxData?.meta.total || 0} {t.results}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {!inboxData?.results.length ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {searchQuery ? (
                      <Search className="h-8 w-8 text-gray-300" />
                    ) : (
                      <MessageCircle className="h-8 w-8 text-gray-300" />
                    )}
                  </div>
                  <p className="font-medium">
                    {searchQuery ? t.noSearchResults : t.noMessages}
                  </p>
                  <p className="text-sm">
                    {searchQuery 
                      ? `${t.noResultsFor} "${searchQuery}"`
                      : t.newMessagesHere
                    }
                  </p>
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium underline"
                    >
                      {t.clearSearchFilter}
                    </button>
                  )}
                </div>
              ) : (
                inboxData?.results.map((message: any) => {
                  // Tìm sender tương ứng với received_phone
                  const messageSender = senders?.results.find(sender => sender.phone_number === message.received_phone);
                  
                  return (
                <div
                  key={message.id}
                  onClick={() => setSelectedMessage(message)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-all duration-200 ${
                    selectedMessage?.id === message.id
                      ? "bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-l-blue-500"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center mr-3 shadow-md">
                        <Phone className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <span className="font-medium text-gray-900 font-mono">
                          {/* Highlight search term in phone number */}
                          {searchQuery && message.phone.includes(searchQuery) ? (
                            <span
                              dangerouslySetInnerHTML={{
                                __html: message.phone.replace(
                                  new RegExp(`(${searchQuery})`, 'gi'),
                                  '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                                )
                              }}
                            />
                          ) : (
                            message.phone
                          )}
                        </span>
                        <div className="text-xs text-gray-500">
                          → {t.to} {message.received_phone} {messageSender && `(${messageSender.name})`}
                        </div>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                      {t.received}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                    {/* Highlight search term in content */}
                    {searchQuery && message.content.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: message.content.replace(
                            new RegExp(`(${searchQuery})`, 'gi'),
                            '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                          )
                        }}
                      />
                    ) : (
                      message.content
                    )}
                  </p>
                  <div className="flex items-center text-xs text-gray-400">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTime(message.received_at)}
                  </div>
                </div>
                  );
                })
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 p-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => handlePageChange(current - 1)}
                    disabled={current === 1}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    {t.previousPage}
                  </button>

                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (current <= 3) {
                        pageNum = i + 1;
                      } else if (current >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = current - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                            current === pageNum
                              ? "bg-blue-600 text-white shadow-lg"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(current + 1)}
                    disabled={current === totalPages}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t.nextPage}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col overflow-hidden">
            {selectedMessage ? (
              <>
                {/* Message Header */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-500 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                        <Phone className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 font-mono text-lg">
                          {selectedMessage.phone}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {t.receivedMessage}
                        </p>
                        <p className="text-sm text-blue-600 font-medium">
                          → {t.to} {selectedMessage.received_phone} 
                          {(() => {
                            const messageSender = senders?.results.find(sender => sender.phone_number === selectedMessage.received_phone);
                            return messageSender ? ` (${messageSender.name})` : '';
                          })()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium mb-2">
                        {t.received}
                      </div>
                      <p className="text-xs text-gray-500">
                        ID: {String(selectedMessage.id).slice(-8)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Message Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 mb-6 border border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <MessageCircle className="h-4 w-4 mr-2" />
                      {t.messageContent}
                    </h4>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-[16px]">
                      {selectedMessage.content}
                    </p>
                  </div>

                  {/* Message Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-300 transition-colors duration-200">
                      <h5 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
                        <Database className="h-4 w-4 mr-2" />
                        {t.detailInfo}
                      </h5>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-500 font-medium">{t.senderId}</span>
                          <span className="text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                            {String(selectedMessage.id)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-500 font-medium">
                            {t.senderPhone}
                          </span>
                          <span className="text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                            {selectedMessage.phone}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-500 font-medium">
                            {t.receiverPhone}
                          </span>
                          <span className="text-gray-900 font-mono bg-blue-100 px-2 py-1 rounded">
                            {selectedMessage.received_phone}
                            {(() => {
                              const messageSender = senders?.results.find(sender => sender.phone_number === selectedMessage.received_phone);
                              return messageSender ? ` (${messageSender.name})` : '';
                            })()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-500 font-medium">
                            {t.direction}
                          </span>
                          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                            {t.incomingMessage}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-300 transition-colors duration-200">
                      <h5 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
                        <Clock className="h-4 w-4 mr-2" />
                        {t.timeInfo}
                      </h5>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-500 font-medium">
                            {t.receivedAt}
                          </span>
                          <span className="text-gray-900 font-medium">
                            {new Intl.DateTimeFormat(language === 'vi' ? "vi-VN" : "en-US", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            }).format(new Date(selectedMessage.received_at))}
                          </span>
                        </div>
                        {/* <div className="flex justify-between items-center py-2">
                        <span className="text-gray-500 font-medium">
                        Thời gian tương đối:
                        </span>
                        <span className="text-blue-600 font-medium">
                        {formatTime(selectedMessage.receivedAt)}
                        </span>
                        </div> */}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MessageCircle className="h-10 w-10 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    {t.selectMessage}
                  </h3>
                  <p className="text-gray-500">
                    {t.clickMessage}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sync Confirmation Modal */}
        <SyncConfirmModal
          isOpen={showSyncModal}
          onClose={() => setShowSyncModal(false)}
          onConfirm={handleSyncConfirm}
          senders={senders?.results || []}
          isLoading={isSyncing}
        />
      </div>
    // </PermissionGuard>
  );
};
