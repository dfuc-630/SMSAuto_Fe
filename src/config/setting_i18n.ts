export const settingTranslations = {
  vi: {
    // Page title and description
    pageTitle: "Cài đặt hệ thống",
    pageDescription: "Cấu hình thời gian gửi tin nhắn và các tùy chọn khác",

    // Time configuration section
    timeConfigTitle: "Cấu hình thời gian gửi",
    addNewTimeTitle: "Thêm thời gian mới",
    enterNumber: "Nhập số",
    seconds: "Giây",
    minutes: "Phút",
    hours: "Giờ",
    currentOptionsTitle: "Các tùy chọn hiện tại:",
    defaultLabel: "Mặc định",
    deleteOption: "Xóa tùy chọn",

    // Time units in formatDelayLabel function
    secondsUnit: "giây",
    minutesUnit: "phút", 
    hoursUnit: "giờ",

    // Settings info section
    settingsInfoTitle: "Thông tin cài đặt",
    defaultTimeLabel: "Thời gian mặc định:",
    optionsCountLabel: "Số tùy chọn:",
    optionsText: "tùy chọn",
    statusLabel: "Trạng thái:",
    unsavedChanges: "Có thay đổi chưa lưu",
    saved: "Đã lưu",

    // Actions section
    actionsTitle: "Thao tác",
    saveSettings: "Lưu cài đặt",
    discardChanges: "Hủy thay đổi", 
    resetToDefault: "Khôi phục mặc định",

    // Usage instructions
    usageInstructionsTitle: "Hướng dẫn sử dụng",
    addNewTimeInstructions: "Thêm thời gian mới:",
    instructionEnterValue: "• Nhập giá trị số (có thể là số thập phân)",
    instructionSelectUnit: "• Chọn đơn vị: giây hoặc phút",
    instructionClickAdd: "• Nhấn nút \"+\" để thêm",
    instructionAutoSort: "• Thời gian sẽ được sắp xếp tự động",
    
    manageSettingsInstructions: "Quản lý cài đặt:",
    instructionSelectDefault: "• Chọn radio button để đặt thời gian mặc định",
    instructionDeleteOption: "• Nhấn nút thùng rác để xóa tùy chọn",
    instructionMinOption: "• Phải có ít nhất 1 tùy chọn",
    instructionRememberSave: "• Nhớ lưu cài đặt sau khi thay đổi",

    // Toast messages
    toastEnterValidValue: "Vui lòng nhập giá trị hợp lệ",
    toastTimeExists: "Thời gian này đã tồn tại",
    toastTimeAdded: "Đã thêm thời gian mới",
    toastMinOneOption: "Phải có ít nhất một tùy chọn thời gian",
    toastTimeDeleted: "Đã xóa thời gian",
    toastSettingsSaved: "Đã lưu cài đặt thành công!",
    toastChangesDiscarded: "Đã hủy thay đổi",
    toastDefaultRestored: "Đã khôi phục cài đặt mặc định",

    // Confirm dialog
    confirmResetMessage: "Bạn có chắc chắn muốn khôi phục cài đặt mặc định?"
  },
  en: {
    // Page title and description
    pageTitle: "System Settings",
    pageDescription: "Configure message sending time and other options",

    // Time configuration section
    timeConfigTitle: "Send Time Configuration",
    addNewTimeTitle: "Add New Time",
    enterNumber: "Enter number",
    seconds: "Seconds",
    minutes: "Minutes",
    hours: "Hours",
    currentOptionsTitle: "Current Options:",
    defaultLabel: "Default",
    deleteOption: "Delete option",

    // Time units in formatDelayLabel function
    secondsUnit: "seconds",
    minutesUnit: "minutes",
    hoursUnit: "hours",

    // Settings info section
    settingsInfoTitle: "Settings Information",
    defaultTimeLabel: "Default Time:",
    optionsCountLabel: "Number of Options:",
    optionsText: "options",
    statusLabel: "Status:",
    unsavedChanges: "Unsaved changes",
    saved: "Saved",

    // Actions section
    actionsTitle: "Actions",
    saveSettings: "Save Settings",
    discardChanges: "Discard Changes",
    resetToDefault: "Reset to Default",

    // Usage instructions
    usageInstructionsTitle: "Usage Instructions",
    addNewTimeInstructions: "Add New Time:",
    instructionEnterValue: "• Enter numeric value (can be decimal)",
    instructionSelectUnit: "• Select unit: seconds or minutes",
    instructionClickAdd: "• Click \"+\" button to add",
    instructionAutoSort: "• Time will be sorted automatically",
    
    manageSettingsInstructions: "Manage Settings:",
    instructionSelectDefault: "• Select radio button to set default time",
    instructionDeleteOption: "• Click trash button to delete option",
    instructionMinOption: "• Must have at least 1 option",
    instructionRememberSave: "• Remember to save settings after changes",

    // Toast messages
    toastEnterValidValue: "Please enter a valid value",
    toastTimeExists: "This time already exists",
    toastTimeAdded: "New time added successfully",
    toastMinOneOption: "Must have at least one time option",
    toastTimeDeleted: "Time deleted successfully",
    toastSettingsSaved: "Settings saved successfully!",
    toastChangesDiscarded: "Changes discarded",
    toastDefaultRestored: "Default settings restored",

    // Confirm dialog
    confirmResetMessage: "Are you sure you want to restore default settings?"
  }
};

export type SettingTranslationKey = keyof typeof settingTranslations.vi;
