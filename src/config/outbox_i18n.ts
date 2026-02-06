export const outboxTranslations = {
  vi: {
    // Header
    pageTitle: "Gửi tin nhắn",
    pageSubtitle: "Soạn và gửi tin nhắn SMS từ danh bạ",
    
    // Contact section
    contactsTitle: "Danh bạ liên hệ",
    searchPlaceholder: "Tìm theo tên, số điện thoại hoặc nhà mạng...",
    searchByPhone: "🔍 Tìm kiếm theo số điện thoại",
    searchByCarrier: "🔍 Tìm kiếm theo nhà mạng", 
    searchByName: "🔍 Tìm kiếm theo tên",
    
    // Loading states
    loadingContacts: "Đang tải danh bạ...",
    loadingContactsSubtext: "Vui lòng chờ trong giây lát",
    loadingMore: "Đang tải thêm...",
    
    // Empty states
    noContactsFound: "Không tìm thấy liên hệ",
    noContactsFoundSubtext: "Thử tìm kiếm với từ khóa khác",
    noContacts: "Chưa có danh bạ",
    noContactsSubtext: "Danh sách danh bạ trống",
    
    // Contact details
    unknownCarrier: "Không xác định",
    selectedContact: "Đã chọn:",
    unnamedSender: "Chưa đặt tên",
    
    // Message composition
    composeTitle: "Soạn tin nhắn",
    senderPhoneLabel: "Số điện thoại gửi",
    selectSenderPlaceholder: "Chọn số điện thoại gửi",
    recipientPhoneLabel: "Số điện thoại nhận",
    recipientPhonePlaceholder: "Nhập số điện thoại hoặc chọn từ danh bạ",
    messageContentLabel: "Nội dung tin nhắn",
    messageContentPlaceholder: "Nhập nội dung tin nhắn...",
    
    // Character limit
    maxCharacters: "Tối đa 160 ký tự",
    
    // Send button
    sendButton: "Gửi tin nhắn",
    sendingButton: "Đang gửi...",
    
    // Validation messages
    selectSenderError: "Vui lòng chọn số điện thoại gửi",
    enterPhoneError: "Vui lòng nhập số điện thoại nhận",
    enterMessageError: "Vui lòng nhập nội dung tin nhắn",
    
    // Success/Error messages
    sendSuccess: "🚀 Gửi tin nhắn thành công!",
    sendError: "❌ Gửi tin nhắn thất bại",
    sendErrorPrefix: "❌ Lỗi gửi tin nhắn:",
    
    // Static UI texts
    newConversation: "Hội thoại mới",
    enterPhoneNumber: "0347056383",
    selectContact: "Chọn từ danh bạ",
    chooseSIM: "Chọn SIM",
    sim: "SIM",
    typeMessage: "Nhập tin nhắn",
    maxCharactersInfo: "Tối đa 160 ký tự",
    selectedLabel: "Đã chọn:",
    addContactIcon: "+",
    
    // Required field indicator
    required: "*"
  },
  en: {
    // Header
    pageTitle: "Send Message",
    pageSubtitle: "Compose and send SMS from contacts",
    
    // Contact section
    contactsTitle: "Contact List",
    searchPlaceholder: "Search by name, phone number or carrier...",
    searchByPhone: "🔍 Search by phone number",
    searchByCarrier: "🔍 Search by carrier",
    searchByName: "🔍 Search by name",
    
    // Loading states
    loadingContacts: "Loading contacts...",
    loadingContactsSubtext: "Please wait a moment",
    loadingMore: "Loading more...",
    
    // Empty states
    noContactsFound: "No contacts found",
    noContactsFoundSubtext: "Try searching with different keywords",
    noContacts: "No contacts yet",
    noContactsSubtext: "Contact list is empty",
    
    // Contact details
    unknownCarrier: "Unknown",
    selectedContact: "Selected:",
    unnamedSender: "Unnamed",
    
    // Message composition
    composeTitle: "Compose Message",
    senderPhoneLabel: "Sender Phone",
    selectSenderPlaceholder: "Select sender phone",
    recipientPhoneLabel: "Recipient Phone",
    recipientPhonePlaceholder: "Enter phone number or select from contacts",
    messageContentLabel: "Message Content",
    messageContentPlaceholder: "Enter message content...",
    
    // Character limit
    maxCharacters: "Maximum 160 characters",
    
    // Send button
    sendButton: "Send Message",
    sendingButton: "Sending...",
    
    // Validation messages
    selectSenderError: "Please select sender phone",
    enterPhoneError: "Please enter recipient phone",
    enterMessageError: "Please enter message content",
    
    // Success/Error messages
    sendSuccess: "🚀 Message sent successfully!",
    sendError: "❌ Failed to send message",
    sendErrorPrefix: "❌ Send message error:",
    
    // Static UI texts
    newConversation: "New Conversation",
    enterPhoneNumber: "Enter phone number",
    selectContact: "Select from contacts",
    chooseSIM: "Choose SIM",
    sim: "SIM",
    typeMessage: "Type message",
    maxCharactersInfo: "Maximum 160 characters",
    selectedLabel: "Selected:",
    addContactIcon: "+",
    
    // Required field indicator
    required: "*"
  }
};

export type OutboxTranslationKey = keyof typeof outboxTranslations.vi;
