import { useQuery } from "@tanstack/react-query";
import dashboardApi from "../apis/dashboard.api";
import { DashboardConfig, DashboardPhoneNumberConfig } from "../types";

export const useDashboard = (params: DashboardConfig) => {
    return useQuery({
        queryKey: ["dashboard", params],
        queryFn: () => dashboardApi.getDashboardList(params),
        select: (data) => data.data,
        staleTime: 10 * 1000, // 1 minute
        refetchInterval: 15 * 1000, // 1 minute
    })
}
export const useDashboardWeekly = (params: DashboardConfig) => {
    return useQuery({
        queryKey: ["dashboardWeekly", params],
        queryFn: () => dashboardApi.getDashboardWeekly(params),
        select: (data) => data.data,
        staleTime: 10 * 1000, // 1 minute
        refetchInterval: 15 * 1000, // 1 minute
    })
}
export const useDashboardPhoneNumber = (params: DashboardPhoneNumberConfig) => {
    return useQuery({
        queryKey: ["dashboardPhoneNumber", params],
        queryFn: () => dashboardApi.getDashboardPhoneNumber(params),
        select: (data) => data.data,
        staleTime: 10 * 1000, // 1 minute
        refetchInterval: 15 * 1000, 
    })
}