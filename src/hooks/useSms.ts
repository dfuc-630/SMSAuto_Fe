/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { SmsListConfig } from "../types";
import smsApi from "../apis/sms.api";

export const useSms = (params: SmsListConfig) => {
  return useQuery({
    queryKey: ["sms", params],
    queryFn: () => smsApi.getsms(params),
    select: (data) => data?.data,
    staleTime: 0, // Always fetch fresh data
    refetchInterval: 10 * 1000, // 10 seconds
  });
};

export const useSmsDetail = (id: string) => {
  return useQuery({
    queryKey: ["sms", id],
    queryFn: () => smsApi.getsmsDetail(id),
    select: (data) => data.data.data,
    enabled: !!id,
  });
};
