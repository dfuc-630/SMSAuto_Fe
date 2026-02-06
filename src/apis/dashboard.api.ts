
import { DashboardList, DashboardConfig, DashboardWeeklyResponse, DashboardPhoneNumberConfig, DashboardPhoneNumberResponse} from "../types";
import http from "../utils/http";
const URL = "/dashboard";
const dashboardApi = {
    getDashboardList(params: DashboardConfig) {
        return http.get<DashboardList>(`${URL}/list/`, {
        params,
        });
    },
    getDashboardWeekly(params: DashboardConfig) {
        return http.get<DashboardWeeklyResponse>(`${URL}/week/`, {
            params,
        });
    },
    getDashboardPhoneNumber(params: DashboardPhoneNumberConfig) {
        return http.get<DashboardPhoneNumberResponse>(`${URL}/phonenumber/`, {
            params,
        })
    }
};

export default dashboardApi;
