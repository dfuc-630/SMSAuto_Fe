export const inboxTranslations = {
  vi: {
    // Page title and description
    pageTitle: "Hộp thư SMS",
    pageDescription: "Quản lý tất cả tin nhắn đến từ khách hàng",

    // Loading and error messages
    loadingMessage: "Đang tải hộp thư...",
    errorLoadingData: "Lỗi tải dữ liệu",
    tryAgain: "Thử lại",

    // Action buttons
    syncData: "Đồng bộ dữ liệu",
    syncing: "Đang đồng bộ...",
    refresh: "Làm mới",
    refreshing: "Đang làm mới...",

    // Stats section
    messageStats: "Thống kê tin nhắn",
    totalMessages: "Tổng tin nhắn",
    pageOfTotal: "Trang",

    // Message list
    messageList: "Danh sách tin nhắn",
    messagesCount: "tin nhắn",
    
    // Search functionality
    searchPlaceholder: "Nhập số điện thoại hoặc nội dung để tìm kiếm...",
    searchButton: "Tìm",
    searchResults: "Kết quả tìm kiếm cho:",
    results: "kết quả",
    clearSearchFilter: "Xóa bộ lọc tìm kiếm",

    // Empty states
    noMessages: "Không có tin nhắn nào",
    noSearchResults: "Không tìm thấy tin nhắn nào",
    newMessagesHere: "Tin nhắn mới sẽ hiển thị ở đây",
    noResultsFor: "Không có kết quả nào cho",

    // Message status and info
    received: "Đã nhận",
    receivedMessage: "Tin nhắn đã nhận",
    to: "đến",

    // Time formatting
    justNow: "Vừa xong",
    minutesAgo: "phút trước",
    hoursAgo: "giờ trước",

    // Pagination
    previousPage: "Trước",
    nextPage: "Sau",

    // Message detail
    selectMessage: "Chọn tin nhắn để xem chi tiết",
    clickMessage: "Nhấp vào một tin nhắn bên trái để xem nội dung đầy đủ",
    messageContent: "Nội dung tin nhắn:",

    // Message details section
    detailInfo: "Thông tin chi tiết",
    timeInfo: "Thời gian",
    senderId: "ID:",
    senderPhone: "Số gửi:",
    receiverPhone: "Số nhận:",
    direction: "Hướng:",
    incomingMessage: "Tin nhắn đến",
    receivedAt: "Nhận lúc:"
  },
  en: {
    // Page title and description
    pageTitle: "SMS Inbox",
    pageDescription: "Manage all incoming messages from customers",

    // Loading and error messages
    loadingMessage: "Loading inbox...",
    errorLoadingData: "Error loading data",
    tryAgain: "Try again",

    // Action buttons
    syncData: "Sync Data",
    syncing: "Syncing...",
    refresh: "Refresh",
    refreshing: "Refreshing...",

    // Stats section
    messageStats: "Message Statistics",
    totalMessages: "Total Messages",
    pageOfTotal: "Page",

    // Message list
    messageList: "Message List",
    messagesCount: "messages",
    
    // Search functionality
    searchPlaceholder: "Enter phone number or content to search...",
    searchButton: "Search",
    searchResults: "Search results for:",
    results: "results",
    clearSearchFilter: "Clear search filter",

    // Empty states
    noMessages: "No messages",
    noSearchResults: "No messages found",
    newMessagesHere: "New messages will appear here",
    noResultsFor: "No results for",

    // Message status and info
    received: "Received",
    receivedMessage: "Received message",
    to: "to",

    // Time formatting
    justNow: "Just now",
    minutesAgo: "minutes ago",
    hoursAgo: "hours ago",

    // Pagination
    previousPage: "Previous",
    nextPage: "Next",

    // Message detail
    selectMessage: "Select message to view details",
    clickMessage: "Click on a message on the left to view full content",
    messageContent: "Message content:",

    // Message details section
    detailInfo: "Detail Information",
    timeInfo: "Time Information",
    senderId: "ID:",
    senderPhone: "Sender:",
    receiverPhone: "Receiver:",
    direction: "Direction:",
    incomingMessage: "Incoming message",
    receivedAt: "Received at:"
  }
};

export type InboxTranslationKey = keyof typeof inboxTranslations.vi;
