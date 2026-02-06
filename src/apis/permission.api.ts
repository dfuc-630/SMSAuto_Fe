import { SuccessResponseApi } from "../@types/utils.type";
import { Permission } from "../types";
import http from "../utils/http";

const URL = "/permissions";

export interface PermissionList {
  meta: {
    current: number;
    pageSize: number;
    pages: number;
    total: number;
  };
  results: Permission[];
}

export interface PermissionListConfig {
  current?: number;
  pageSize?: number;
  name?: string;
  module?: string;
}

const permissionsApi = {
  getPermissions(params: PermissionListConfig) {
    return http.get<SuccessResponseApi<PermissionList>>(URL, { params });
  },

  getPermissionDetail(id: string) {
    return http.get<SuccessResponseApi<Permission>>(`${URL}/${id}`);
  },

  createPermission(body: {
    name: string;
    apiPath: string;
    method: string;
    module: string;
  }) {
    return http.post<SuccessResponseApi<Permission>>(URL, body);
  },

  updatePermission(id: string, body: Partial<Permission>) {
    return http.patch<SuccessResponseApi<Permission>>(`${URL}/${id}`, body);
  },

  deletePermission(id: string) {
    return http.delete(`${URL}/${id}`);
  },
};

export default permissionsApi;
