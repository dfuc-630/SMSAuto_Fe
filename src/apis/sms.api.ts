import { SuccessResponseApi } from "../@types/utils.type";
import { Sms, SmsList, SmsListConfig } from "../types";
import http from "../utils/http";

const URL = "/sms";
const smsApi = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createSMS: async (body: any) => {
    const response = await http.post(URL, body);
    return response;
  },

  deleteSMS: async (id: string) => {
    const response = await http.delete(`${URL}/${id}/`);
    return response;
  },

  updateSMS: async (id: string, body: Partial<Sms>) => {
    const response = await http.patch<SuccessResponseApi<Sms>>(`${URL}/${id}/`, body);
    return response;
  },

  // endPoint dùng cho dự án bên dưới
  getsms: async (params: SmsListConfig) => {
    const response = await http.get<SmsList>(`${URL}/list/`, {
      params,
    });
    return response;
  },

  getsmsDetail: async (id: string) => {
    const response = await http.get<SuccessResponseApi<Sms>>(`${URL}/${id}/`);
    return response;
  },

  retrySMS: async (id: string) => {
    const response = await http.post(`${URL}/${id}/retry/`);
    return response;
  }
};

export default smsApi;
