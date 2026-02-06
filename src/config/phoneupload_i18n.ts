export const phoneUploadTranslations = {
  vi: {
    // Header
    createCampaign: "Tạo chiến dịch SMS",
    uploadDescription: "Tải lên file CSV/Excel và tạo chiến dịch gửi SMS hàng loạt",

    // Campaign Info Section
    campaignInfo: "Thông tin chiến dịch",
    campaignNameLabel: "Tên chiến dịch *",
    campaignNamePlaceholder: "Ví dụ: Khuyến mãi cuối tuần",
    senderPhoneLabel: "Số điện thoại gửi *",
    selectSenderPhone: "Chọn số điện thoại gửi",
    selectedPhones: "Đã chọn",
    phoneNumbers: "số điện thoại",
    noSenderAvailable: "Không có số điện thoại gửi",
    noSenderAdded: "Không có số điện thoại gửi. Vui lòng thêm sender trước.",
    selectedSenders: "Đã chọn",
    unnamed: "Chưa đặt tên",
    unknownCarrier: "Không rõ nhà mạng",
    active: "Hoạt động",
    paused: "Tạm dừng",
    unselectAll: "Bỏ chọn tất cả",
    separateCampaigns: "Sẽ tạo {count} chiến dịch riêng biệt cho mỗi số điện thoại",
    delayLabel: "Khoảng cách gửi tin",
    delayDescription: "Thời gian chờ giữa các tin nhắn:",
    seconds: "giây",
    minutes: "phút",

    // Message Content
    messageLabel: "Nội dung tin nhắn *",
    messagePlaceholder: "Ví dụ: Xin chào {name}, với SĐT {phone}, quý khách tại căn hộ {apartment_code}...",
    templateVariables: "Biến thay thế có thể sử dụng:",
    nameVariable: "Tên ngắn - (Mặc định: Quý Khách)",
    phoneVariable: "Số điện thoại",
    fullnameVariable: "Tên đầy đủ - (Mặc định: Quý Khách)",
    apartmentVariable: "Số căn hộ - (Mặc định: N/A)",
    variableDescription: "💡 Các biến sẽ được tự động thay thế bằng dữ liệu thực từ file CSV/Excel của bạn",
    maxCharacters: "Tối đa 2500 ký tự",
    smsCount: "Số lượng SMS",
    smsPerMessage: "{count} SMS/tin nhắn",


    // Schedule Settings
    scheduleSettings: "Lịch trình gửi",
    sendNow: "Gửi ngay sau khi tạo",
    scheduleTime: "Lên lịch gửi",
    scheduleLabel: "Thời gian gửi",

    // Campaign Type Settings
    campaignTypeLabel: "Cách thức chạy chiến dịch",
    campaignTypeDescription: "Chọn cách xử lý khi gặp lỗi:",
    stopWhenFailed: "Dừng khi có lỗi",
    continueWhenFailed: "Tiếp tục khi có lỗi",
    stopWhenFailedDesc: "Dừng chiến dịch khi gặp lỗi gửi tin",
    continueWhenFailedDesc: "Tiếp tục gửi tin khác khi gặp lỗi",

    // File Upload Section
    fileUploadTitle: "File danh sách số điện thoại",
    selectProspectListButton: "Chọn danh sách khách hàng tiềm năng",
    selectedProspectListLabel: "Đang sử dụng danh sách: {name}",
    prospectListSelectedToast: "Đã chọn danh sách: {name}",
    dragDropText: "Kéo thả file hoặc click để chọn",
    fileSupport: "Hỗ trợ file CSV và Excel (.csv, .xls, .xlsx) - Tối đa 10MB",
    selectFile: "Chọn file",
    downloadSample: "Tải file mẫu",
    fileAnalyzed: "Đã phân tích file thành công",
    validPhones: "số điện thoại hợp lệ",
    totalMessages: "Tổng tin nhắn sẽ gửi:",
    messages: "tin",

    // File Format Instructions
    fileFormat: "Định dạng file:",
    phoneColumn: '• Cột "phone" hoặc "Phone" hoặc "sdt" hoặc "SDT" chứa số điện thoại',
    phoneFormat: "• Định dạng số: 0xxxxxxxxx (10 chữ số, bắt đầu bằng 0)",
    phoneExample: "• Ví dụ: 0901234567, 0912345678",
    csvFormat: "• File CSV: có header, phân cách bằng dấu phẩy",
    excelFormat: "• File Excel: có header ở dòng đầu tiên",

    // Buttons
    cancel: "Hủy",
    createCampaignBtn: "Tạo chiến dịch",
    creating: "Đang tạo",
    creatingMultiple: "chiến dịch...",

    // Toast Messages 
    fileTypeError: "Chỉ hỗ trợ file CSV và Excel (.csv, .xls, .xlsx)",
    fileSizeError: "File không được vượt quá 10MB",
    fileSelected: "Đã chọn file:",
    phoneCount: "File có {count} số điện thoại",
    sampleDownloaded: "📥 Đã tải file mẫu",
    selectFileError: "Vui lòng chọn file CSV hoặc Excel",
    enterCampaignName: "Vui lòng nhập tên chiến dịch",
    enterMessage: "Vui lòng nhập nội dung tin nhắn",
    selectScheduleTime: "Vui lòng chọn thời gian gửi",
    selectSender: "Vui lòng chọn ít nhất một số điện thoại gửi",
    selectSourceError: "Vui lòng chọn file hoặc danh sách khách hàng tiềm năng",
    campaignSuccess: "Tạo chiến dịch thành công!",
    campaignMultipleSuccess: "Tạo thành công {success}/{total} chiến dịch!",
    campaignFailure: "Có {failure} chiến dịch tạo thất bại. Vui lòng kiểm tra lại.",
    campaignError: "Có lỗi xảy ra khi tạo chiến dịch",

    // File Info
    fileImported: "File được import có {count} số điện thoại"
  },
  en: {
    // Header
    createCampaign: "Create SMS Campaign",
    uploadDescription: "Upload CSV/Excel file and create bulk SMS campaign",

    // Campaign Info Section
    campaignInfo: "Campaign Information",
    campaignNameLabel: "Campaign Name *",
    campaignNamePlaceholder: "Example: Weekend Promotion",
    senderPhoneLabel: "Sender Phone Number *",
    selectSenderPhone: "Select sender phone number",
    selectedPhones: "Selected",
    phoneNumbers: "phone numbers",
    noSenderAvailable: "No sender phone available",
    noSenderAdded: "No sender phone numbers. Please add sender first.",
    selectedSenders: "Selected",
    unnamed: "Unnamed",
    unknownCarrier: "Unknown carrier",
    active: "Active",
    paused: "Paused",
    unselectAll: "Unselect all",
    separateCampaigns: "Will create {count} separate campaigns for each phone number",
    delayLabel: "Message Delay",
    delayDescription: "Delay between messages:",
    seconds: "seconds",
    minutes: "minutes",

    // Message Content
    messageLabel: "Message Content *",
    messagePlaceholder: "Example: Xin chào {name}, với SĐT {phone}, quý khách tại căn hộ {apartment_code}...",
    templateVariables: "Available template variables:",
    nameVariable: "Short name - (Default: Quý Khách)",
    phoneVariable: "Phone number",
    fullnameVariable: "Full name - (Default: Quý Khách)",
    apartmentVariable: "Apartment Code - (Default: N/A)",
    variableDescription: "💡 Variables will be automatically replaced with actual data from your CSV/Excel file",
    maxCharacters: "Maximum 2500 characters",
    smsCount: "SMS Count",
    smsPerMessage: "{count} SMS/message",

    // Schedule Settings
    scheduleSettings: "Schedule Settings",
    sendNow: "Send immediately after creation",
    scheduleTime: "Schedule send time",
    scheduleLabel: "Send time",

    // Campaign Type Settings
    campaignTypeLabel: "Send Method",
    campaignTypeDescription: "Choose how to handle errors:",
    stopWhenFailed: "Stop when failed",
    continueWhenFailed: "Continue when failed",
    stopWhenFailedDesc: "Stop campaign when encountering send error",
    continueWhenFailedDesc: "Continue sending other messages when encountering error",

    // File Upload Section
    fileUploadTitle: "Phone Number List File",
    selectProspectListButton: "Choose prospect list",
    selectedProspectListLabel: "Using prospect list: {name}",
    prospectListSelectedToast: "Selected list: {name}",
    dragDropText: "Drag and drop file or click to select",
    fileSupport: "Support CSV and Excel files (.csv, .xls, .xlsx) - Maximum 10MB",
    selectFile: "Select file",
    downloadSample: "Download sample",
    fileAnalyzed: "File analyzed successfully",
    validPhones: "valid phone numbers",
    totalMessages: "Total messages to send:",
    messages: "messages",

    // File Format Instructions
    fileFormat: "File format:",
    phoneColumn: '• Column "phone" or "Phone" or "sdt" or "SDT" contains phone numbers',
    phoneFormat: "• Number format: 0xxxxxxxxx (10 digits, starting with 0)",
    phoneExample: "• Example: 0901234567, 0912345678",
    csvFormat: "• CSV file: has header, comma separated",
    excelFormat: "• Excel file: has header in first row",

    // Buttons
    cancel: "Cancel",
    createCampaignBtn: "Create Campaign",
    creating: "Creating",
    creatingMultiple: "campaigns...",

    // Toast Messages
    fileTypeError: "Only support CSV and Excel files (.csv, .xls, .xlsx)",
    fileSizeError: "File size cannot exceed 10MB",
    fileSelected: "File selected:",
    phoneCount: "File contains {count} phone numbers",
    sampleDownloaded: "📥 Sample file downloaded",
    selectFileError: "Please select CSV or Excel file",
    enterCampaignName: "Please enter campaign name",
    enterMessage: "Please enter message content",
    selectScheduleTime: "Please select send time",
    selectSender: "Please select at least one sender phone number",
    selectSourceError: "Please select a file or a prospect list",
    campaignSuccess: "Campaign created successfully!",
    campaignMultipleSuccess: "Successfully created {success}/{total} campaigns!",
    campaignFailure: "{failure} campaigns failed to create. Please check again.",
    campaignError: "Error occurred while creating campaign",

    // File Info
    fileImported: "Imported file contains {count} phone numbers"
  }
};

export type PhoneUploadTranslationKey = keyof typeof phoneUploadTranslations.vi;
