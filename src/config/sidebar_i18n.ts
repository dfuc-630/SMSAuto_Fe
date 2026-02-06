export const sidebarTranslations = {
  vi: {
    // Main menu groups
    dashboard: "Tổng quan",
    management: "Quản lý",
    campaigns: "Chiến dịch",
    conversation: "Hội thoại",
    messages: "Tin nhắn",
    settings: "Cài đặt",

    // Management sub-items
    phoneNumbers: "Quản lý SIM",
    contacts: "Danh bạ",
    prospects: "Khách hàng tiềm năng",

    // Campaign sub-items
    createCampaign: "Tạo chiến dịch",
    smsCampaigns: "Chiến dịch SMS",

    // Message sub-items
    status: "Trạng thái",
    incomingMessages: "Tin nhắn đến",
    outgoingMessages: "Tin nhắn đi",

    // Settings sub-items
    systemSettings: "Cài đặt hệ thống"
  },
  en: {
    // Main menu groups
    dashboard: "Dashboard",
    management: "Management",
    campaigns: "Campaigns",
    conversation: "Conversation",
    messages: "Messages",
    settings: "Settings",


    phoneNumbers: "SIM management",
    contacts: "Contacts",
    prospects: "Prospects List",
    // Campaign sub-items
    createCampaign: "Create Campaign",
    smsCampaigns: "SMS Campaigns",

    // Message sub-items
    status: "Status",
    incomingMessages: "Incoming Messages",
    outgoingMessages: "Outgoing Messages",

    // Settings sub-items
    systemSettings: "System Settings"
  }
};

export type SidebarTranslationKey = keyof typeof sidebarTranslations.vi;
