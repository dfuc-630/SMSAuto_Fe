import { useQuery } from "@tanstack/react-query";

import { SenderListConfig } from "../types";

import senderApi from "../apis/sender.api";

export const useSender = (params: SenderListConfig, enableQuery: boolean) => {
    return useQuery({
        queryKey: ["senders", params],
        queryFn: async () => {
            const response = await senderApi.getsender(params);
            return response.data;
        },
        staleTime: 1000 * 60, // 29 giây
        refetchInterval: 1000 * 10,
        refetchIntervalInBackground: true,
        enabled: enableQuery,
    })
}