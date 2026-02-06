export const conversationTranslations = {
  vi: {
    // Page Title and Header
    pageTitle: "Hội thoại",
    pageDescription: "Quản lý tin nhắn và hội thoại",
    
    // Toast Messages
    loadMessageError: "Lỗi khi tải tin nhắn: {error}",
    loadMoreMessageError: "Lỗi khi tải thêm tin nhắn: {error}",
    sendMessageSuccess: "Gửi tin nhắn thành công!",
    enterMessageContent: "Vui lòng nhập nội dung tin nhắn",
    selectConversation: "Vui lòng chọn hội thoại",
    
    // Conversation List
    conversations: "Hội thoại",
    searchConversations: "Tìm kiếm hội thoại...",
    loadingConversations: "Đang tải hội thoại...",
    noConversations: "Không có hội thoại nào",
    
    // Conversation Item
    unknownApartment: "Chưa rõ căn hộ",
    noMessages: "Chưa có tin nhắn",
    outbound: "↗ Gửi",
    inbound: "↙ Nhận",
    unread: "Chưa đọc",
    
    // Pagination
    page: "Trang {current} / {total}",
    previous: "‹ Trước",
    next: "Sau ›",
    
    // Message Area
    selectConversationTitle: "Chọn một hội thoại",
    selectConversationDescription: "Chọn một hội thoại từ danh sách để xem tin nhắn",
    messagesCount: "tin nhắn",
    loadingMessages: "Đang tải tin nhắn...",
    
    // Contact Info
    contactName: "Tên",
    apartmentCode: "Mã căn hộ",
    
    // Message Form
    messageInput: "Nhập tin nhắn...",
    sending: "Đang gửi...",
    send: "Gửi",
    maxCharacters: "Tối đa 160 ký tự",
    characterCount: "{current}/160",

    sentFrom: "gửi từ"
  },
  en: {
    // Page Title and Header
    pageTitle: "Conversations",
    pageDescription: "Manage messages and conversations",
    
    // Toast Messages
    loadMessageError: "Error loading messages: {error}",
    loadMoreMessageError: "Error loading more messages: {error}",
    sendMessageSuccess: "Message sent successfully!",
    enterMessageContent: "Please enter message content",
    selectConversation: "Please select a conversation",
    
    // Conversation List
    conversations: "Conversations",
    searchConversations: "Search conversations...",
    loadingConversations: "Loading conversations...",
    noConversations: "No conversations found",
    
    // Conversation Item
    unknownApartment: "Unknown apartment",
    noMessages: "No messages yet",
    outbound: "↗ Sent",
    inbound: "↙ Received",
    unread: "Unread",
    
    // Pagination
    page: "Page {current} / {total}",
    previous: "‹ Previous",
    next: "Next ›",
    
    // Message Area
    selectConversationTitle: "Select a conversation",
    selectConversationDescription: "Select a conversation from the list to view messages",
    messagesCount: "messages",
    loadingMessages: "Loading messages...",
    
    // Contact Info
    contactName: "Name",
    apartmentCode: "Apartment Code",
    
    // Message Form
    messageInput: "Type a message...",
    sending: "Sending...",
    send: "Send",
    maxCharacters: "Maximum 160 characters",
    characterCount: "{current}/160",

    sentFrom: "sent from"
  }
};

export type ConversationTranslationKey = keyof typeof conversationTranslations.vi;
