export const senderI18n = {
  vi: {
    // Header và tiêu đề
    header: {
      title: "Quản lý số điện thoại",
    },

    // Thông báo và trạng thái
    messages: {
      noPhoneAvailable: "Không có số điện thoại nào khả dụng hoặc bạn chưa được cấp quyền sử dụng",
      updateSenderFailed: "Cập nhật sender thất bại!",
      deleteSenderSuccess: "Xóa sender thành công!",
      deleteSenderFailed: "Xóa sender thất bại!",
      noData: "Không có dữ liệu",
      cannotGetBalance: "Không lấy được số dư",
      noBalanceInfo: "Chưa kiểm tra số dư",
      noPackageInfo: "Không có thông tin",
      savePackageInfoSuccess: "Đã lưu thông tin gói SMS!",
      applyConfigSuccess: "Đã áp dụng cấu hình",
    },

    // Nhãn và mô tả
    labels: {
      description: "Mô tả:",
      noDescription: "Không có",
      checking: "Đang kiểm tra...",
      wait: "Chờ",
      edit: "Chỉnh sửa",
      delete: "Xóa",
      checkBalance: "Kiểm tra số dư",
      seconds: "s",
      waitToCheck: "để kiểm tra lại",
    },

    // Trạng thái hoạt động
    status: {
      active: "Đang hoạt động",
      inactive: "Tạm dừng hoạt động",
      loading: "Đang kiểm tra số dư...",
      errorCheckingBalance: "Lỗi kiểm tra số dư",
      waitPlease: "Vui lòng chờ",
    },

    // Loại mạng
    networkType: {
      internal: "Nội mạng",
      external: "Ngoại mạng",
      notConfigured: "Không cấu hình",
    },

    // Nhà mạng
    carrier: {
      unknown: "Không rõ nhà mạng",
    },

    // Loại sender
    senderType: {
      unknown: "Không rõ cấu hình",
    },

    // Thông tin số dư
    balance: {
      title: "Thông tin số dư",
      mainAccount: "Tài khoản chính:",
      debtAccount: "Tài khoản nợ:",
      expiryDate: "Hạn sử dụng:",
      details: "Chi tiết:",
      lastCheck: "Kiểm tra cuối:",
      noInfo: "Không có thông tin",
      lastCheckLabel: "Kiểm tra cuối:",
      notCheckedYet: "Chưa kiểm tra số dư",
    },

    // Gói SMS
    package: {
      title: "Gói SMS",
      name: "Tên gói",
      enterPackageName: "Nhập tên gói",
      expiryDate: "Hạn sử dụng",
      externalSMS: "SMS Liên mạng",
      internalSMS: "SMS Nội mạng",
      otherInfo: "Thông tin khác",
      time: "Giờ",
      timeZoneNote: "Giờ hiển thị theo múi giờ +07:00",
      saveInfo: "Lưu thông tin",
      packagePlans: "Gói cước:",
      autoRenewal: "Tự động gia hạn",
    },

    // Placeholder texts
    placeholders: {
      enterPackageName: "Nhập tên gói",
      otherInfo: "Thông tin khác",
      zero: "0",
    },

    // Abbreviations
    abbreviations: {
      external: "L:", // Liên mạng
      internal: "N:", // Nội mạng
      mainAccountShort: "TKC:", // Tài khoản chính
      debtAccountShort: "TKN:", // Tài khoản nợ
    },

    // Console messages (for developers)
    console: {
      errorLoadingBalance: "Error loading balance data:",
      errorSavingLastCheck: "Error saving last check data:",
      failedToUpdateSender: "Failed to update sender:",
      failedToDeleteSender: "Failed to delete sender:",
      balanceCheckError: "Balance check error:",
    },

    // Toast descriptions for package application
    packageTooltips: {
      applyPackage: "Áp dụng gói",
      externalSMSCount: "SMS liên mạng",
      internalSMSCount: "SMS nội mạng",
    },

    // Cooldown and timing
    timing: {
      waitPlease: "Vui lòng chờ",
      toCheckAgain: "để kiểm tra lại",
    },

    // Static UI texts
    staticTexts: {
      mainAccount: "Tài khoản chính:",
      debtAccount: "Tài khoản nợ:",
      expiryDate: "Hạn sử dụng:",
      details: "Chi tiết:",
    },

    // Renew Modal
    renewModal: {
      title: "Xác nhận gia hạn tự động",
      phoneNumber: "Số điện thoại:",
      instruction: "Vui lòng điền thông tin cấu hình gia hạn tự động",
      switchboard: "Tổng đài sử dụng",
      switchboardPlaceholder: "Nhập tổng đài sử dụng",
      switchboardMessage: "Tin nhắn gửi tổng đài",
      switchboardMessagePlaceholder: "Nhập tin nhắn gửi tổng đài",
      externalSmsAdd: "Số lượng SMS ngoại mạng được thêm khi gia hạn",
      internalSmsAdd: "Số lượng SMS nội mạng được thêm khi gia hạn",
      promotionDuration: "Thời gian khuyến mại (ngày)",
      cancel: "Hủy",
      save: "Lưu cấu hình",
      saving: "Đang lưu...",
    },
  },

  en: {
    // Header and titles
    header: {
      title: "Phone Number Management",
    },

    // Messages and notifications
    messages: {
      noPhoneAvailable: "No phone numbers available or you don't have permission to use them",
      updateSenderFailed: "Failed to update sender!",
      deleteSenderSuccess: "Sender deleted successfully!",
      deleteSenderFailed: "Failed to delete sender!",
      noData: "No data available",
      cannotGetBalance: "Cannot retrieve balance",
      noBalanceInfo: "Balance not checked yet",
      noPackageInfo: "No information available",
      savePackageInfoSuccess: "SMS package information saved!",
      applyConfigSuccess: "Configuration applied",
    },

    // Labels and descriptions
    labels: {
      description: "Description:",
      noDescription: "None",
      checking: "Checking...",
      wait: "Wait",
      edit: "Edit",
      delete: "Delete",
      checkBalance: "Check Balance",
      seconds: "s",
      waitToCheck: "to check again",
    },

    // Activity status
    status: {
      active: "Active",
      inactive: "Inactive",
      loading: "Checking balance...",
      errorCheckingBalance: "Error checking balance",
      waitPlease: "Please wait",
    },

    // Network types
    networkType: {
      internal: "Internal Network",
      external: "External Network",
      notConfigured: "Not Configured",
    },

    // Carriers
    carrier: {
      unknown: "Unknown Carrier",
    },

    // Sender types
    senderType: {
      unknown: "Unknown Configuration",
    },

    // Balance information
    balance: {
      title: "Balance Information",
      mainAccount: "Main Account:",
      debtAccount: "Debt Account:",
      expiryDate: "Expiry Date:",
      details: "Details:",
      lastCheck: "Last Check:",
      noInfo: "No information available",
      lastCheckLabel: "Last Check:",
      notCheckedYet: "Balance not checked yet",
    },

    // SMS Package
    package: {
      title: "SMS Package",
      name: "Package Name",
      enterPackageName: "Enter package name",
      expiryDate: "Expiry Date",
      externalSMS: "External SMS",
      internalSMS: "Internal SMS",
      otherInfo: "Other Information",
      time: "Time",
      timeZoneNote: "Time displayed in GMT+07:00 timezone",
      saveInfo: "Save Information",
      packagePlans: "Package Plans:",
      autoRenewal: "Auto Renewal",
    },

    // Placeholder texts
    placeholders: {
      enterPackageName: "Enter package name",
      otherInfo: "Other information",
      zero: "0",
    },

    // Abbreviations
    abbreviations: {
      external: "E:", // External
      internal: "I:", // Internal
      mainAccountShort: "MA:", // Main Account
      debtAccountShort: "DA:", // Debt Account
    },

    // Console messages (for developers)
    console: {
      errorLoadingBalance: "Error loading balance data:",
      errorSavingLastCheck: "Error saving last check data:",
      failedToUpdateSender: "Failed to update sender:",
      failedToDeleteSender: "Failed to delete sender:",
      balanceCheckError: "Balance check error:",
    },

    // Toast descriptions for package application
    packageTooltips: {
      applyPackage: "Apply Package",
      externalSMSCount: "External SMS",
      internalSMSCount: "Internal SMS",
    },

    // Cooldown and timing
    timing: {
      waitPlease: "Please wait",
      toCheckAgain: "to check again",
    },

    // Static UI texts
    staticTexts: {
      mainAccount: "Main Account:",
      debtAccount: "Debt Account:",
      expiryDate: "Expiry Date:",
      details: "Details:",
    },

    // Renew Modal
    renewModal: {
      title: "Confirm Auto Renewal",
      phoneNumber: "Phone Number:",
      instruction: "Please fill in the auto renewal configuration information",
      switchboard: "Switchboard",
      switchboardPlaceholder: "Enter switchboard",
      switchboardMessage: "Switchboard Message",
      switchboardMessagePlaceholder: "Enter switchboard message",
      externalSmsAdd: "External SMS count added during renewal",
      internalSmsAdd: "Internal SMS count added during renewal",
      promotionDuration: "Promotion Duration (days)",
      cancel: "Cancel",
      save: "Save Configuration",
      saving: "Saving...",
    },
  },
};


// Default to Vietnamese
export type SenderTranslationKey = keyof typeof senderI18n.vi;

// Function to get translations based on language
export const getSenderText = (language: 'vi' | 'en' = 'vi') => {
  return senderI18n[language] || senderI18n.vi;
};

