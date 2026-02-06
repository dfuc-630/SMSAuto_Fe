import { AuthLoginResponse, AuthRegisterResponse } from "../@types/auth.type";
import http from "../utils/http";

export const URL_LOGIN = "/user/login";
export const URL_REGISTER = "/user/register";
export const URL_LOGOUT = "/user/logout";
export const URL_REFRESH_TOKEN = "/user/refresh_token";

const authApi = {
  registerAccount(body: { email: string; password: string, name: string, age: number }) {
    return http.post<AuthRegisterResponse>(URL_REGISTER, body);
  },

  login(body: { username: string; password: string }) {
    return http.post<AuthLoginResponse>(URL_LOGIN, body);
  },

  logout() {
    return http.post(URL_LOGOUT);
  },

  getAccount() {
        return http.get("/api/v1/user/get_user_details");
      },
};

export default authApi;
