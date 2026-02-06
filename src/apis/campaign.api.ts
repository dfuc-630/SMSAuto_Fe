import { SuccessResponseApi } from "../@types/utils.type";
import { Campaign, CampaignList, CampaignListConfig, CheckBalance } from "../types";
import http from "../utils/http";

const URL = "/campaign";
const campaignApi = {
  uploadCampaign: async (formData: FormData): Promise<SuccessResponseApi<Campaign>> => {
    const response = await http.post("/campaign/upload/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  sendOne: async (body: {
    phone: string;
    message: string;
    sender_phone: string;
  }) => {
    return http.post(`${URL}/send-one/`, body, {
      timeout: 60000, // 60 seconds timeout
    });
  },

  deleteCampaign: async (id: string) => {
    return http.delete(`${URL}/${id}/delete/`);
  },

  getCampaign: async (params: CampaignListConfig) => {
    return http.get<CampaignList>(`${URL}/list/`, {
      params,
    });
  },

  checkBalance: async (sender_phone: string) => {
    return http.post<CheckBalance>(`${URL}/check-balance/`, { sender_phone: sender_phone });
  },

  exportCampaign: async (campaign_id: string): Promise<Blob> => {
    const response = await http.get(`${URL}/${campaign_id}/export/`, {
      responseType: "blob",
    });
    return response.data;
  },
  retryCampaign: async (id: string) => {
    const response = await http.get(`${URL}/${id}/retry/`);
    return response;
  },
  cancelCampaign: async (id: string) => {
    const response = await http.post(`${URL}/${id}/cancel/`);
    return response;
  },
  suggestProspect: async (data: SuggestProspectRequest) => {
    return http.post(`${URL}/suggest/`, data);
  }
};
interface SuggestProspectRequest {
  name: string;
  sender_phone: string;
  status: string;
  delay_ms: number;
  message: string;
  stop_when_failed: boolean;
  continue_when_failed: boolean;
  allowed_carrier: string[];
  prospectlist_id: string;
  scheduled_at?: string;
}
export default campaignApi;
