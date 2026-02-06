import { useQuery } from "@tanstack/react-query";

import { CampaignListConfig } from "../types";

import campaignApi from "../apis/campaign.api";

export const useCampaign = (params: CampaignListConfig, enableQuery: boolean) => {
    return useQuery({
        queryKey: ["campaigns", params],
        queryFn: async () => {
            const response = await campaignApi.getCampaign(params);
            return response.data;
        },
        staleTime: 1000 * 60, // 1 phút,
        refetchInterval: 2 * 1000, // 2 giây
        enabled: enableQuery,
    })
}