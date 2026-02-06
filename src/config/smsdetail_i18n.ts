export const smsdetailTranslations = {
  vi: {
    // Status labels
    statusPending: "Chờ gửi",
    statusSent: "Đã gửi",
    statusFailed: "Thất bại",
    statusUnknown: "Không xác định",
    statusPreconditionFailed: "Yêu cầu điều kiện không hợp lệ",
    // Loading and error messages
    loadingMessage: "Đang tải chi tiết SMS...",
    errorLoadingData: "Lỗi tải dữ liệu",
    smsNotFound: "Không tìm thấy SMS",
    backToList: "Quay lại danh sách",

    // Navigation
    backButton: "Quay lại",

    // Page header
    pageTitle: "Chi tiết SMS",
    pageDescription: "Thông tin chi tiết về tin nhắn SMS",

    // Information section
    smsInformation: "Thông tin SMS",
    phoneNumber: "Số điện thoại",
    messageContent: "Nội dung tin nhắn",
    status: "Trạng thái",

    // Timeline section
    historyAndDetails: "Lịch sử & Chi tiết",
    createdAt: "Thời gian tạo",
    sentAt: "Thời gian gửi",
    lastUpdated: "Cập nhật lần cuối"
  },
  en: {
    // Status labels
    statusPending: "Pending",
    statusSent: "Sent",
    statusFailed: "Failed",
    statusUnknown: "Unknown",
    statusPreconditionFailed: "Precondition not met",

    // Loading and error messages
    loadingMessage: "Loading SMS details...",
    errorLoadingData: "Error loading data",
    smsNotFound: "SMS not found",
    backToList: "Back to list",

    // Navigation
    backButton: "Back",

    // Page header
    pageTitle: "SMS Details",
    pageDescription: "Detailed information about the SMS message",

    // Information section
    smsInformation: "SMS Information",
    phoneNumber: "Phone Number",
    messageContent: "Message Content",
    status: "Status",

    // Timeline section
    historyAndDetails: "History & Details",
    createdAt: "Created At",
    sentAt: "Sent At",
    lastUpdated: "Last Updated"
  }
};

export type SmsDetailTranslationKey = keyof typeof smsdetailTranslations.vi;
