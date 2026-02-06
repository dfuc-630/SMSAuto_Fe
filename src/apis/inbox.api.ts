import { SuccessResponseApi } from "../@types/utils.type";
import { InboxList, InboxListConfig, InboxMessage } from "../types";
import http from "../utils/http";

const URL = "/inbox";
const inboxApi = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createSender(body: any) {
    return http.post(URL, body);
  },

  getsenderDetail(id: string) {
    return http.get<SuccessResponseApi<InboxMessage>>(`${URL}/${id}/`);
  },

  deleteSender(id: string) {
    return http.delete(`${URL}/${id}/delete/`);
  },

  updateSender(id: string, body: Partial<InboxMessage>) {
    return http.patch<SuccessResponseApi<InboxMessage>>(`${URL}/${id}/update/`, body);
  },

  // endPoint dùng cho dự án bên dưới
  getInbox(params: InboxListConfig) {
    return http.get<InboxList>(`${URL}/list/`, {
      params,
    });
  },

  getInboxDatabase(receivedPhone: string) {
    return http.post(`${URL}/fetch/`, { received_phone: receivedPhone });
  },

  getInboxCount(received_phone: string) {
    return http.post<{count: number}>(`${URL}/count/`, {received_phone: received_phone});
  },
  deleteInboxCount(received_phone: string, count: number) {
    return http.post(`${URL}/delete/`, {received_phone, count});
  }
}

export default inboxApi;
