export const smsTranslations = {
  vi: {
    // Page title and description
    pageTitle: "Trạng thái tin nhắn",
    pageDescription: "Theo dõi trạng thái gửi tin nhắn của từng số điện thoại",

    // Loading and error messages
    loadingMessage: "Đang tải trạng thái tin nhắn...",
    errorLoadingData: "Lỗi tải dữ liệu",
    tryAgain: "Thử lại",

    // Status labels
    statusPending: "Chờ gửi",
    statusSent: "Đã gửi",
    statusFailed: "Thất bại",
    statusPreconditionFailed: "Yêu cầu điều kiện không hợp lệ",
    statusUnknown: "Không xác định",

    // Filter options
    allSenders: "Tất cả số gửi",
    allStatuses: "Tất cả trạng thái",

    // Table headers
    phoneNumber: "Số điện thoại",
    message: "Tin nhắn",
    status: "Trạng thái",
    time: "Thời gian",
    actions: "Hành động",

    // Table content
    sentFrom: "gửi từ",
    viewDetails: "Chi tiết",
    retry: "Gửi lại",
    retrying: "Đang gửi...",
    retrySuccess: "🔄 Gửi lại tin nhắn thành công!",
    retryError: "❌ Lỗi gửi lại tin nhắn:",

    // Pagination
    showingResults: "Hiển thị",
    to: "đến",
    of: "của",
    results: "kết quả",
    previousPage: "Trước",
    nextPage: "Sau",

    // Comments in code (for reference)
    resetPageOnSenderChange: "Reset page khi thay đổi sender",
    resetPageOnStatusChange: "Reset page khi thay đổi filter status",
    searchFunctionality: "Search functionality can be uncommented when needed"
  },
  en: {
    // Page title and description
    pageTitle: "Message Status",
    pageDescription: "Track SMS sending status for each phone number",

    // Loading and error messages
    loadingMessage: "Loading message status...",
    errorLoadingData: "Error loading data",
    tryAgain: "Try again",

    // Status labels
    statusPending: "Pending",
    statusSent: "Sent",
    statusFailed: "Failed",
    statusPreconditionFailed: "Precondition not met",
    statusUnknown: "Unknown",

    // Filter options
    allSenders: "All senders",
    allStatuses: "All statuses",

    // Table headers
    phoneNumber: "Phone Number",
    message: "Message",
    status: "Status",
    time: "Time",
    actions: "Actions",

    // Table content
    sentFrom: "sent from",
    viewDetails: "Details",
    retry: "Retry",
    retrying: "Retrying...",
    retrySuccess: "🔄 Message retry successful!",
    retryError: "❌ Error retrying message:",

    // Pagination
    showingResults: "Showing",
    to: "to",
    of: "of",
    results: "results",
    previousPage: "Previous",
    nextPage: "Next",

    // Comments in code (for reference)
    resetPageOnSenderChange: "Reset page when changing sender",
    resetPageOnStatusChange: "Reset page when changing filter status",
    searchFunctionality: "Search functionality can be uncommented when needed"
  }
};

export type SMSTranslationKey = keyof typeof smsTranslations.vi;
