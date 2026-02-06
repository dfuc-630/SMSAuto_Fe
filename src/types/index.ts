export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  refreshToken: string;
  age: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Campaign {
  id: string;
  name: string;
  message: string;
  phone_numbers: string[];
  sender_phone: string;
  status: string;
  delay_ms: number;
  scheduled_at?: Date;
  created_at: string;
  updated_at: string;
  cancelled: boolean;
  stop_when_failed?: boolean;
  continue_when_failed?: boolean;
}

export interface CampaignList {
  message: string;
  meta: {
    current: number;
    page_size?: number;
    pages: number;
    total: number;
  };
  results: Campaign[];
}

export type CampaignStatusFilter =
  | "pending"
  | "running"
  | "done"
  | "failed"
  | "sent"
  | "precondition_failed"
  | "timeout";

export interface CampaignListConfig {
  current?: number | string;
  page_size?: number | string;
  sender_phone?: string;
  status?: CampaignStatusFilter | "all";
}

export interface Sms {
  id: string;
  campaign: string;
  phone_number: string;
  status: string;
  sender_phone: string;
  apartment_code?: string;
  message: string;
  sent_at: string;
  created_at: string;
  updated_at: string;
}

export interface SmsList {
  message: string;
  meta: {
      current: number;
      page_size?: number;
      pages: number;
      total: number;
      status_summary: {
        sent: number;
        failed: number;
        pending: number;
        precondition_failed: number;
      }
    };
    results: Sms[];
  
}
export interface Customer {
  id: string;
  name: string;
  phone_number: string;
  floor: string;
  building: string;
  room_number?: string;
  house_address?: string;
  carrier?: string; // Use carrier from BE directly
  created_at: string;
  updated_at: string;
}

export interface CustomerFilters {
  phone_search?: string;
  house_address?: string;
  floor?: string;
  building?: string;
  carrier?: string; // Use carrier instead of network
}



export interface SmsListConfig {
  current?: number | string;
  page_size?: number | string;
  campaign_id?: string;
  phone_number?: string;
  sender_phone?: string;
  status?: string;
  search?: string;
}
export type Filter_date = 'today' | 'week' | 'month' | 'all' | '';
export interface DashboardConfig {
  filter?: Filter_date; // today, week, month
  phone_sender?: string;
}
export interface DashboardPhoneNumberConfig extends DashboardConfig {
  current: number | 1;
  page_size: number | 10;
}
export interface DashboardList {
  data: {
    total_sms: number,
    total_inbox: number,
    total_contacts: number,
    success_rate: number,
    status_message: {
        success: number,
        failed: number,
        pending: number
    }
  }
}
export interface DashboardWeekly {
  date: string;
  day_name: string;
  total: number;
  sent: number;
  received: number;
}
export interface DashboardPhoneNumber {
  conversation_id: number;
  conversation__sms_sender: string;
  out_bound_count: number;
  in_bound_count: number;
  total: number;
  last_active: string;
}
export interface DashboardPhoneNumberResponse {
  meta: {
    total: number;
    current: number;
    page_size: number;
  }
  results: DashboardPhoneNumber[];
}
export interface DashboardWeeklyResponse {
  data: DashboardWeekly[];
}
export interface InboxMessage {
  id: string;
  phone: string;
  content: string;
  contact_name: string;
  received_phone: string;
  received_at: string;
  created_at: string;
  updated_at: string;
}

export interface InboxList {
  message: string;
  meta: {
    current: number;
    page_size: number;
    pages: number;
    total: number;
  };
  results: InboxMessage[];
}

export interface InboxListConfig {
  current?: number;
  page_size?: number;
  phone?: string;
  received_phone?: string;
}

export interface CreateCampaignDto {
  name: string;
  message: string;
  scheduled_at?: string;
  delay_ms?: number;
}

export interface CampaignCreateRequest {
  name: string;
  message: string;
  phoneNumbers: string[];
  scheduledTime?: string;
  messagesPerMinute: number;
}

export interface Sender {
  id: string;
  name: string;
  auto_renew?: boolean;
  switchboard?: string;
  switchboard_message?: string;
  promotion_add_external_sms?: number;
  promotion_add_internal_sms?: number;
  promotion_duration?: number;
  phone_number: string;
  ip_address: string;
  password: string;
  description: string;
  is_active: boolean;
  allow_internal: boolean;
  allow_external: boolean;
  createdAt: string;
  updatedAt: string;
  carrier: string;
  sender_type: string;
  promotion_internal_sms: number;
  promotion_external_sms: number;
  promotion_package: string | null;
  promotion_date?: string | null;
  promotion_time?: string | null;
}

export interface SenderList {
  message: string;
  meta: {
    current: number;
    page_size: number;
    pages: number;
    total: number;
  };
  results: Sender[];
}

export interface SenderListConfig {
  current?: number;
  page_size?: number;
}

export interface SendSMSRequest {
  phone_number: string;
  message: string;
}

export interface UploadFileResponse {
  success: boolean;
  phoneNumbers: string[];
  validCount: number;
  invalidCount: number;
  errors?: string[];
}

export interface CampaignStatusResponse {
  id: string;
  status: Campaign["status"];
  totalMessages: number;
  sentMessages: number;
  failedMessages: number;
  progress: number;
}

export interface MessageStatus {
  id: string;
  campaign_id: string;
  phone_number: string;
  status: "pending" | "sent" | "failed";
  sent_at?: Date;
  delivered_at?: Date;
  errorMessage?: string;
}

export interface Permission {
  id: string;
  name: string;
  apiPath: string;
  method: string;
  module: string;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}


export interface StatisticsData {
  totalSentMessages: number;
  totalReceivedMessages: number;
  uniquePhoneNumbers: number;
  successRate: number;
  failedMessages: number;
  activeCampaigns: number;
  todayMessages: number;
  todayReceivedMessages: number;
  thisWeekSentMessages: number;
  thisWeekReceivedMessages: number;
  phone_number_stats: Array<{
    phone_number: string;
    sentCount: number;
    receivedCount: number;
    lastActivity: Date;
  }>;
  messageStatusBreakdown: {
    sent: number;
    delivered: number;
    failed: number;
    pending: number;
  };
  dailyStats: Array<{
    date: string;
    sent: number;
    received: number;
  }>;
}


export interface SenderWithStatus extends Sender {
  status?: "running" | "idle";
}

export interface SenderContextType {
  selectedSender: SenderWithStatus | null;
  setSelectedSender: (sender: SenderWithStatus | null) => void;
  senders: SenderWithStatus[];
  setSenders: (senders: SenderWithStatus[]) => void;
  isLoadingSenders: boolean;
  error: string | null;
  refreshSenders: () => void;
}

// Contact/Customer interfaces
export interface Contact {
  id: string;
  name: string;
  phone: string;
  carrier: string;
  house_address?: string;
  floor: string;
  building: string;
  created_at: string;
  updated_at: string;
  user_id?: string;
}

export interface ContactList {
  message: string;
  meta: {
    current: number;
    page_size: number;
    pages: number;
    total: number;
    total_building: number;
    total_house: number;
    total_phone: number;
  };
  results: Contact[];
}

export interface ProspectListItem {
  id: string;
  name: string;
  description?: string;
  list_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProspectList {
  message: string;
  total: number;
  page: number;
  page_size: number;
  results: ProspectListItem[];
}

export interface ContactSearchConfig {
  name?: string;
  phone?: string;
  carrier?: string;
  house_address?: string;
  floor?: string;
  building?: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
  current?: number;
  page_size?: number;
}

export interface ContactCreateRequest {
  name: string;
  phone: string;
  house_address?: string;
  floor: string;
  building: string;
}

export interface ContactUpdateRequest {
  name?: string;
  phone?: string;
  house_address?: string;
  floor?: string;
  building?: string;
}

export interface ContactImportResponse {
  message: string;
  meta: {
    total_imported: number;
    total_failed: number;
    failed_records?: Array<{
      row: number;
      error: string;
      data: any;
    }>;
  };
}
export interface CheckBalance {
  message: string;
  data: {
    balance: {
      raw: {
        message: string;
      },
      tkc_balance: number;
      tk_no_balance: number;
      hsd: string;
    }
  }
}
export interface SearchableDropdownProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}


export interface Conversation {
  sms_sender: string;
  phone_sender: string;
  apartment_code: string;
  contact_name: string;
  is_read: boolean;
  unread_count: number;
  ip_address?: string;
  password?: string;
  last_message: {
    content: string;
    timestamp: Date;
    type: 'inbound' | 'outbound';
    status: string;
  }
}
export interface ConversationList {
  message: string;
  meta: {
    current: number;
    page_size: number;
    pages: number;
    total: number;
  }
  results: Conversation[];
}
export interface ConversationDetail {
  id: string;
  content: string;
  timestamp: Date;
  type: 'inbound' | 'outbound';
  status: string;
}
export interface ConversationDetailList {
  message: string;
  meta: {
    current: number;
    page_size: number;
    pages: number;
    total: number;
    phone_sender: string;
    sms_sender: string;
  }
  results: ConversationDetail[];
}

export interface RetryCampaign {
  message: string;
  error?: string;
  data: {
      message: string;
      success_count: number;
      failed_count: number;
  }
}
export enum CreateCaimpaignType {
  STOP_WHEN_FAILED = "stop_when_failed",
  CONTINUE_WHEN_FAILED = "continue_when_failed"
}


export interface ProspectListCreateRequest {
  name: string;
  list_id: string;
  description?: string;
}
export interface ProspectSaveResponse {
  message: string;
}

export interface ProspectListSearchParams {
  page?: number;
  page_size?: number;
  name?: string;
  id?: string;
  description?: string;
  current_page?: number;
}

export interface ProspectListUpdateRequest {
  id: string;
  name: string;
  description?: string;
  list_id?: string;
}

export interface ProspectBulkSearchResponse {
  message: string;
  result: Contact[];
}

export interface ProspectFilterSaveRequest {
  name: string;
  description?: string;
  phone?: string;
  carrier?: string;
  floor?: string;
  building?: string;
  house_address?: string;
}

export interface ProspectMergeRequest {
  id: string;
  merge_list_id: string[];
}
export interface ProspectMergeResponse {
  message: string;
}