import axios, {AxiosError,AxiosInstance,HttpStatusCode,InternalAxiosRequestConfig,} from "axios";
import {clearLS,getAccessTokenFromLS,setAccessTokenToLS, getRefreshTokenFromLS, setRefreshTokenToLS} from "./auth";
import { RefreshTokenReponse } from "../@types/auth.type";
import { URL_LOGIN, URL_LOGOUT, URL_REFRESH_TOKEN } from "../apis/auth.api";
import { toast } from "react-toastify";
import { ErrorResponseApi } from "../@types/utils.type";
import { isAxiosUnauthorizedError } from "./utils";
import { isTokenExpired } from "./library";
import { extractMessageFromError } from "./library";

// Add a utility function to strip HTML tags
const stripHtmlTags = (str: string): string => {
  return str.replace(/<[^>]*>/g, '');
};

class Http {
  instance: AxiosInstance;
  private accessToken: string;
  private refreshToken: string;
  private refreshTokenRequest: Promise<string> | null;
  constructor() {
    this.accessToken = getAccessTokenFromLS();
    this.refreshToken = getRefreshTokenFromLS();
    this.refreshTokenRequest = null;
    this.instance = axios.create({
      baseURL:  (import.meta.env.VITE_BACKEND_URL as string) + (import.meta.env.VITE_PREFIX_V1 as string),
      timeout: 60 * 1000 * 5,
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    this.instance.interceptors.request.use(
      async (config) => {
        if (this.accessToken && config.headers) {
          if (isTokenExpired(this.accessToken)) {
            this.refreshTokenRequest = this.refreshTokenRequest
              ? this.refreshTokenRequest
              : this.handleRefreshToken().finally(() => {
                  setTimeout(() => {
                    this.refreshTokenRequest = null;
                  }, 10000);
                });
            const newAccessToken = await this.refreshTokenRequest;
            config.headers.Authorization = newAccessToken;
          } else {
            config.headers.Authorization = `Bearer ${this.accessToken}`;
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.instance.interceptors.response.use(
      (response) => {
        const { url, method } = response.config;
        if ((url === URL_LOGIN || url?.endsWith(URL_LOGIN)) && method?.toLowerCase() === 'post') {
          const data = response.data;
          if (data?.token && data?.refresh_token) {
            this.accessToken = data.token;
            this.refreshToken = data.refresh_token;
            setAccessTokenToLS(this.accessToken);
            setRefreshTokenToLS(this.refreshToken);
          }
        } else if ((url === URL_LOGOUT || url?.endsWith(URL_LOGOUT)) && method?.toLowerCase() === 'post') {
          this.accessToken = "";
          this.refreshToken = "";
          clearLS();
        }
        return response;
      },
      async (error: AxiosError) => {
        if (error.response?.status === HttpStatusCode.BadRequest) {
          const rawMessage = extractMessageFromError(error.response?.data) || "Yêu cầu không hợp lệ";
          toast.error(stripHtmlTags(rawMessage));
          return Promise.reject(error);
        }
        if (isAxiosUnauthorizedError<ErrorResponseApi>(error)) {
          const config =
            error.response?.config ||
            ({ headers: {} } as InternalAxiosRequestConfig);
          const { url } = config;
          if (url !== URL_REFRESH_TOKEN) {
            this.refreshTokenRequest = this.refreshTokenRequest
              ? this.refreshTokenRequest
              : this.handleRefreshToken().finally(() => {
                  setTimeout(() => {
                    this.refreshTokenRequest = null;
                  }, 10000);
                });
            return this.refreshTokenRequest.then((access_token) => {
              return this.instance({
                ...config,
                headers: { ...config.headers, Authorization: access_token },
              });
            });
          }
          clearLS();
          this.accessToken = "";
          this.refreshToken = "";
          const rawMessage = error.response?.data.message || "Unauthorized";
          toast.error(stripHtmlTags(rawMessage));
          // window.location.reload()
        }
        const data: any | undefined = error.response?.data;
        const rawMessage = extractMessageFromError(data) || error.message;
        toast.error(stripHtmlTags(rawMessage));
        return Promise.reject(error);
      }
    );
  }

  private async handleRefreshToken() {
    return axios
      .post<RefreshTokenReponse>(
        (import.meta.env.VITE_BACKEND_URL as string) + (import.meta.env.VITE_PREFIX_V1 as string) + URL_REFRESH_TOKEN,
        { refresh: this.refreshToken },
        { headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${this.refreshToken}`
          }
        }
      )
      .then((res) => {
        const access = res.data.access;
        console.log("New access token:", access);
        setAccessTokenToLS(access);
        this.accessToken = access;
        return `Bearer ${access}`;
      })
      .catch((error) => {
        clearLS();
        this.accessToken = "";
        throw error;
      })  
  }
}
const http = new Http().instance;
export default http;
