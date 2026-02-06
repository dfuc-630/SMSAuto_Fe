/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { InboxListConfig } from "../types";
import inboxApi from "../apis/inbox.api";

export const useInbox = (params: InboxListConfig, enableQuery: any) => {
  return useQuery({
    queryKey: ["inbox", params],
    queryFn: () => inboxApi.getInbox(params),
    select: (data) => data.data,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: enableQuery ? 10000 : false,
  });
};

export const useInboxDatabase = (receivedPhone: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => inboxApi.getInboxDatabase(receivedPhone),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
    },
  });
};

export const useInboxCount = (received_phone: string) => {
  return useQuery({
    queryKey: ["inboxCount", received_phone],
    queryFn: () => inboxApi.getInboxCount(received_phone),
    select: (data) => data.data.count,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 3000,
  });
}