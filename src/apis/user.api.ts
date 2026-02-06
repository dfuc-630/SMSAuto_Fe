import { SuccessResponseApi } from "../@types/utils.type";
import { User } from "../types";
import http from "../utils/http";

const URL = "/users";
const URL_USER_DETAIL = "/api/v1/user/get_user_details"
export interface UserList {
  meta: {
    current: number;
    pageSize: number;
    pages: number;
    total: number;
  };
  results: User[];
}

export interface UserListConfig {
  current?: number;
  pageSize?: number;
  name?: string;
  email?: string;
}

const usersApi = {
  getUsers(params: UserListConfig) {
    return http.get<SuccessResponseApi<UserList>>(URL, { params });
  },

  getUserDetail(id: string) {
    return http.get<SuccessResponseApi<User>>(`${URL}/${id}/`);
  },

  createUser(body: {
    email: string;
    name: string;
    password: string;
    age: number;
  }) {
    return http.post<SuccessResponseApi<User>>(URL, body);
  },

  updateUser(id: string, body: Partial<User> & { roleId?: string }) {
    return http.patch<SuccessResponseApi<User>>(`${URL}/${id}/`, body);
  },

  deleteUser(id: string) {
    return http.delete(`${URL}/${id}/`);
  },
  getUserDetails() {
    return http.get<User>(URL_USER_DETAIL);
  },
};

export default usersApi;
