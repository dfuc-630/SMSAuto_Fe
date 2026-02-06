import { SuccessResponseApi } from "../@types/utils.type";
import { Role } from "../types";
import http from "../utils/http";

const URL = "/roles";

export interface RoleList {
  meta: {
    current: number;
    pageSize: number;
    pages: number;
    total: number;
  };
  results: Role[];
}

export interface RoleListConfig {
  current?: number;
  pageSize?: number;
  name?: string;
}

const rolesApi = {
  getRoles(params: RoleListConfig) {
    return http.get<SuccessResponseApi<RoleList>>(URL, { params });
  },

  getRoleDetail(id: string) {
    return http.get<SuccessResponseApi<Role>>(`${URL}/${id}`);
  },

  createRole(body: { name: string; permissions: string[] }) {
    return http.post<SuccessResponseApi<Role>>(URL, body);
  },

  updateRole(id: string, body: { name?: string; permissions?: string[] }) {
    return http.patch<SuccessResponseApi<Role>>(`${URL}/${id}`, body);
  },

  deleteRole(id: string) {
    return http.delete(`${URL}/${id}`);
  },
};

export default rolesApi;
