export const dashboardTranslations = {
  vi: {
    // Page Title and Headers
    pageTitle: "Thống kê SMS",
    pageDescription: "Phân tích chi tiết hoạt động tin nhắn và số điện thoại",
    pageDescriptionWithSender: "Phân tích chi tiết cho số",
    
    // Selected Sender Info
    statisticsFor: "Thống kê cho:",
    activeStatus: "Đang hoạt động",
    inactiveStatus: "Tạm dừng hoạt động",
    noDescription: "Không có mô tả",
    
    // Filter Labels
    senderLabel: "Sender:",
    allSenders: "Tất cả sender",
    
    // Time Range Filter
    today: "Hôm nay",
    thisWeek: "Tuần này",
    thisMonth: "Tháng này",
    all: "Tất cả",
    
    // Stats Cards
    totalMessagesSent: "Tổng tin nhắn gửi",
    messagesReceived: "Tin nhắn nhận",
    phoneNumbers: "Số điện thoại",
    successRate: "Tỷ lệ thành công",
    todayLabel: "hôm nay",
    failedLabel: "thất bại",
    
    // Message Status Breakdown
    messageStatusTitle: "Trạng thái tin nhắn",
    sentSuccessfully: "Đã gửi thành công",
    failed: "Thất bại",
    pending: "Đang chờ",
    
    // Daily Activity Chart
    dailyActivityTitle: "Hoạt động 7 ngày qua",
    messagesLabel: "tin nhắn",
    sentLabel: "Gửi:",
    receivedLabel: "Nhận:",

  // Daily Table
  dailyTableTitle: "Bảng thống kê 30 ngày",
  dailyTableSubtitle: "Cập nhật theo từng ngày trong 30 ngày gần nhất",
  lastUpdatedLabel: "Cập nhật",
  tableDateColumn: "Ngày",
  tableSentColumn: "Tin nhắn gửi",
  tableReceivedColumn: "Tin nhắn nhận",
  tableSuccessColumn: "Tin nhắn thành công",
  tableFailedColumn: "Tin nhắn thất bại",
  tableUniqueSentColumn: "Số điện thoại gửi",
  tableUniqueRepliedColumn: "Số điện thoại phản hồi",
  tableNoData: "Chưa có dữ liệu để hiển thị",
  mockDataNote: "Dữ liệu mô phỏng nhằm mục đích minh hoạ UI",
    
    // Phone Numbers Table
    phoneNumbersTitle: "Danh sách số điện thoại",
    relatedToSender: "(Liên quan đến",
    showing: "Hiển thị",
    ofTotal: "/",
    phoneNumbersUnit: "số điện thoại",
    
    // Table Headers
    phoneNumberColumn: "Số điện thoại",
    sentMessagesColumn: "Tin gửi",
    receivedMessagesColumn: "Tin nhận",
    totalColumn: "Tổng",
    lastActivityColumn: "Hoạt động cuối",
    
    // Pagination
    page: "Trang",
    previousButton: "Trước",
    nextButton: "Sau",
    
    // Loading States
    loadingDashboardStats: "Đang tải thống kê dashboard...",
    loading: "Đang tải...",
    
    // Error Messages
    noAccessTitle: "Bạn không có quyền truy cập trang này",
    tryAgain: "Thử lại",
    noPhoneNumberData: "Không có dữ liệu số điện thoại",
    
    // Units and Formatting
    percent: "%",
    messages: "tin nhắn"
  },
  en: {
    // Page Title and Headers
    pageTitle: "SMS Statistics",
    pageDescription: "Detailed analysis of messaging and phone number activity",
    pageDescriptionWithSender: "Detailed analysis for number",
    
    // Selected Sender Info
    statisticsFor: "Statistics for:",
    activeStatus: "Active",
    inactiveStatus: "Inactive",
    noDescription: "No description",
    
    // Filter Labels
    senderLabel: "Sender:",
    allSenders: "All senders",
    
    // Time Range Filter
    today: "Today",
    thisWeek: "This Week", 
    thisMonth: "This Month",
    all: "All Time",
    
    // Stats Cards
    totalMessagesSent: "Total Messages Sent",
    messagesReceived: "Messages Received",
    phoneNumbers: "Phone Numbers",
    successRate: "Success Rate",
    todayLabel: "today",
    failedLabel: "failed",
    
    // Message Status Breakdown
    messageStatusTitle: "Message Status",
    sentSuccessfully: "Sent Successfully",
    failed: "Failed",
    pending: "Pending",
    
    // Daily Activity Chart
    dailyActivityTitle: "Activity Last 7 Days",
    messagesLabel: "messages",
    sentLabel: "Sent:",
    receivedLabel: "Received:",

  // Daily Table
  dailyTableTitle: "Last 30 Days Overview",
  dailyTableSubtitle: "Daily metrics for the most recent 30 days",
  lastUpdatedLabel: "Updated",
  tableDateColumn: "Date",
  tableSentColumn: "Messages Sent",
  tableReceivedColumn: "Messages Received",
  tableSuccessColumn: "Successful Messages",
  tableFailedColumn: "Failed Messages",
  tableUniqueSentColumn: "Unique Numbers Sent",
  tableUniqueRepliedColumn: "Unique Numbers Replied",
  tableNoData: "No data available yet",
  mockDataNote: "Mock data for UI demonstration purposes",
    
    // Phone Numbers Table
    phoneNumbersTitle: "Phone Numbers List",
    relatedToSender: "(Related to",
    showing: "Showing",
    ofTotal: "/",
    phoneNumbersUnit: "phone numbers",
    
    // Table Headers
    phoneNumberColumn: "Phone Number",
    sentMessagesColumn: "Sent",
    receivedMessagesColumn: "Received", 
    totalColumn: "Total",
    lastActivityColumn: "Last Activity",
    
    // Pagination
    page: "Page",
    previousButton: "Previous",
    nextButton: "Next",
    
    // Loading States
    loadingDashboardStats: "Loading dashboard statistics...",
    loading: "Loading...",
    
    // Error Messages
    noAccessTitle: "You don't have permission to access this page",
    tryAgain: "Try Again",
    noPhoneNumberData: "No phone number data available",
    
    // Units and Formatting
    percent: "%",
    messages: "messages"
  }
};

export type DashboardTranslationKey = keyof typeof dashboardTranslations.vi;
