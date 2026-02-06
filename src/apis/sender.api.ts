import { SuccessResponseApi } from "../@types/utils.type";
import { Sender, SenderList, SenderListConfig } from "../types";
import http from "../utils/http";

const URL = "/senders";
const senderApi = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createSender(body: any) {
    return http.post(URL, body);
  },
  // endPoint dùng cho dự án bên dưới
  getsender(params: SenderListConfig) {
    return http.get<SenderList>(`${URL}/list/`, {
      params,
    });
  },

  getsenderDetail(id: string) {
    return http.get<SuccessResponseApi<Sender>>(`${URL}/${id}/`);
  },

  deleteSender(id: string) {
    return http.delete(`${URL}/${id}/delete/`);
  },

  updateSender(id: string, body: Partial<Sender>) {
    return http.patch<SuccessResponseApi<Sender>>(`${URL}/${id}/update/`, body);
  },
};

export default senderApi;
