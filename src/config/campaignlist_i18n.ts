export const campaignListTranslations = {
  vi: {
    // Toast Messages
    deleteSuccess: "🗑️ Xóa chiến dịch thành công!",
    deleteError: "❌ Lỗi xóa chiến dịch: {error}",
    exportError: "Có lỗi xảy ra khi xuất dữ liệu",
    
    // Confirmation Messages
    confirmDelete: "Bạn có chắc chắn muốn xóa chiến dịch này?",
    confirmRetry: "Bạn có chắc chắn muốn chạy lại chiến dịch này?",
    
    // Cancel Campaign
    cancelCampaign: "Hủy chiến dịch",
    cancelConfirmTitle: "Xác nhận hủy chiến dịch",
    cancelConfirmMessage: "Bạn có chắc chắn muốn hủy chiến dịch '{campaignName}'? Hành động này không thể hoàn tác.",
    confirmCancel: "Xác nhận hủy",
    canceling: "Đang hủy...",
    cancelSuccess: "🚫 Hủy chiến dịch thành công!",
    cancelError: "❌ Lỗi hủy chiến dịch: {error}",
    
    // Status Labels
    pending: "Chờ xử lý",
    running: "Đang chạy",
    done: "Hoàn thành",
    failed: "Thất bại",
    sent: "Đã gửi",
    timeout: "Hết thời gian",
    preconditionFailed: "Yêu cầu điều kiện không hợp lệ",
    cancelled: "Đã hủy",
    
    // Error Messages
    errorLoading: "Lỗi tải dữ liệu: {error}",
    noPermission: "Bạn không có quyền truy cập tính năng này",
    smsLoadError: "Lỗi tải dữ liệu SMS: {error}",
    
    // Page Title and Headers
    pageTitle: "Chiến dịch SMS",
    pageDescription: "Quản lý tất cả các chiến dịch gửi tin nhắn",
    pageDescriptionWithSender: "Quản lý các chiến dịch gửi tin nhắn từ {phoneNumber}",
    campaignCount: " ({count} chiến dịch)",
    smsDetailTitle: "Chi tiết SMS chiến dịch",
    smsCount: "{count} tin nhắn",
    
    // Dropdown and Buttons
    allPhoneNumbers: "Tất cả số điện thoại",
  allStatuses: "Tất cả trạng thái",
    refresh: "Làm mới",
    retry: "Thử lại",
    retryBtn: "Retry",
    runningBtn: "Đang chạy...",
    export: "Export",
    cancel: "Hủy",
    
    // Loading Messages
    loadingCampaigns: "Đang tải chiến dịch...",
    loadingSms: "Đang tải SMS...",
    processing: "Đang xử lý...",
    processingStatus: "Đang xử lý...",
    sending: "Đang gửi...",
    
    // Empty States
    noCampaigns: "Chưa có chiến dịch nào",
    createFirstCampaign: "Tạo chiến dịch SMS đầu tiên để bắt đầu gửi tin nhắn",
    noSmsInCampaign: "Không có SMS nào trong chiến dịch này",
    
    // Table Headers
    campaignName: "Tên chiến dịch",
    phoneSender: "Số gửi",
    status: "Trạng thái",
    phoneNumber: "Số điện thoại",
    createdTime: "Thời gian tạo",
    delay: "Delay",
    campaignType: "Loại chiến dịch",
    actions: "Thao tác",
    apartmentCode: "Mã căn hộ",
    message: "Tin nhắn",
    sentTime: "Thời gian gửi",
    
    // Campaign Details
    phoneCount: "{count} số",
    
    // Campaign Types
    stopWhenFailed: "Dừng khi lỗi",
    continueWhenFailed: "Tiếp tục khi lỗi",
    
    // Tooltips and Titles
    viewDetails: "Xem chi tiết",
    deleteCampaign: "Xóa chiến dịch",
    cannotDeletePending: "Không thể xóa chiến dịch đang xử lý",
    campaignProcessingTooltip: "Chiến dịch đang được xử lý và sẽ được gửi theo thời gian đã lên lịch",
  retryFailedTooltip: "Chạy lại SMS thất bại",
    retryPendingSmsTooltip: "Chạy lại SMS chưa gửi",
    
    // SMS Statistics
    pendingSms: "Chờ gửi",
    sentSms: "Đã gửi",
    failedSms: "Thất bại",
    totalSms: "Tổng cộng",
    
    // Pagination
    previous: "Trước",
    next: "Sau",
    
    // Summary Text
    showingCampaigns: "Hiển thị {start} - {end} trong tổng số {total} chiến dịch",
    showingSms: "Hiển thị {start} - {end} trong tổng số {total} SMS"
  },
  en: {
    // Toast Messages
    deleteSuccess: "🗑️ Campaign deleted successfully!",
    deleteError: "❌ Error deleting campaign: {error}",
    exportError: "An error occurred while exporting data",
    
    // Confirmation Messages
    confirmDelete: "Are you sure you want to delete this campaign?",
    confirmRetry: "Are you sure you want to retry this campaign?",
    
    // Cancel Campaign
    cancelCampaign: "Cancel Campaign",
    cancelConfirmTitle: "Confirm Campaign Cancellation",
    cancelConfirmMessage: "Are you sure you want to cancel the campaign '{campaignName}'? This action cannot be undone.",
    confirmCancel: "Confirm Cancel",
    canceling: "Canceling...",
    cancelSuccess: "🚫 Campaign canceled successfully!",
    cancelError: "❌ Error canceling campaign: {error}",
    
    // Status Labels
    pending: "Pending",
    running: "Running",
    done: "Completed",
    failed: "Failed",
    sent: "Sent",
    timeout: "Timeout",
    preconditionFailed: "Precondition not met",
    cancelled: "Cancelled",
    
    // Error Messages
    errorLoading: "Error loading data: {error}",
    noPermission: "You don't have permission to access this feature",
    smsLoadError: "Error loading SMS data: {error}",
    
    // Page Title and Headers
    pageTitle: "SMS Campaigns",
    pageDescription: "Manage all SMS campaigns",
    pageDescriptionWithSender: "Manage SMS campaigns from {phoneNumber}",
    campaignCount: " ({count} campaigns)",
    smsDetailTitle: "Campaign SMS Details",
    smsCount: "{count} messages",
    
    // Dropdown and Buttons
    allPhoneNumbers: "All phone numbers",
  allStatuses: "All statuses",
    refresh: "Refresh",
    retry: "Retry",
    retryBtn: "Retry",
    runningBtn: "Running...",
    export: "Export",
    cancel: "Cancel",
    
    // Loading Messages
    loadingCampaigns: "Loading campaigns...",
    loadingSms: "Loading SMS...",
    processing: "Processing...",
    processingStatus: "Processing...",
    sending: "Sending...",
    
    // Empty States
    noCampaigns: "No campaigns yet",
    createFirstCampaign: "Create your first SMS campaign to start sending messages",
    noSmsInCampaign: "No SMS in this campaign",
    
    // Table Headers
    campaignName: "Campaign Name",
    status: "Status",
    phoneSender: "Phone Sender",
    phoneNumber: "Phone Number",
    createdTime: "Created Time",
    delay: "Delay",
    campaignType: "Campaign Type",
    actions: "Actions",
    apartmentCode: "Apartment Code",
    message: "Message",
    sentTime: "Sent Time",
    
    // Campaign Details
    phoneCount: "{count} numbers",
    
    // Campaign Types
    stopWhenFailed: "Stop on Error",
    continueWhenFailed: "Continue on Error",
    
    // Tooltips and Titles
    viewDetails: "View details",
    deleteCampaign: "Delete campaign",
    cannotDeletePending: "Cannot delete pending campaign",
    campaignProcessingTooltip: "Campaign is being processed and will be sent according to schedule",
  retryFailedTooltip: "Retry failed SMS",
    retryPendingSmsTooltip: "Retry unsent SMS",
    
    // SMS Statistics
    pendingSms: "Pending",
    sentSms: "Sent",
    failedSms: "Failed",
    totalSms: "Total",
    
    // Pagination
    previous: "Previous",
    next: "Next",
    
    // Summary Text
    showingCampaigns: "Showing {start} - {end} of {total} campaigns",
    showingSms: "Showing {start} - {end} of {total} SMS"
  }
};

export type CampaignListTranslationKey = keyof typeof campaignListTranslations.vi;
