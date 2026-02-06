import http from "../utils/http";
import { ConversationDetailList, ConversationList} from "../types";

const ConversationUrl = '/conversation';
export interface ConversationConfig {
    current?: number;
    page_size?: number;
    search?: string;
    is_read?: string;
}
export interface ConversationDetailConfig {
    current?: number;
    page_size?: number;
    phone_sender: string;
    sms_sender: string;
}
export const ConversationAPI = {
    getConversation: async (params: ConversationConfig) => {
        const response = await http.get(`${ConversationUrl}/list/`, {
            params
        })
        return response.data as ConversationList;
    },

    getConversationDetail: async (params: ConversationDetailConfig) => {
        const response = await http.get(`${ConversationUrl}/detail/`, {
            params
        })
        return response.data as ConversationDetailList;
    }
}