import http from "../utils/http";
import {
    ProspectList,
    ProspectListCreateRequest,
    ProspectListSearchParams,
    ProspectListUpdateRequest,
    ProspectMergeRequest,
    ProspectMergeResponse,
    ProspectSaveResponse,
} from "../types";
const URL = "/prospectlist";


const prospectlistApi = {
    prospectlist_create(data: ProspectListCreateRequest) {
        return http.post<ProspectSaveResponse>(`${URL}/save/`, data);
    },
    prospectlist_getall(params?: ProspectListSearchParams) {
        return http.get<ProspectList>(`${URL}/search/`, { params });
    },
    prospectlist_delete(id: string, delete_ids?: string[]) {
        return http.post<{message: string}>(`${URL}/delete/`, { id, delete_ids });
    },
    prospectlist_update(data: ProspectListUpdateRequest) {
        return http.post<{message: string}>(`${URL}/update/`, data);
    },
    prospectlist_merge(data: ProspectMergeRequest) {
        return http.post<ProspectMergeResponse>(`${URL}/merge/`, data);
    }
}

export default prospectlistApi;