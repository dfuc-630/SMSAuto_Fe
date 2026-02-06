import { useQuery } from "@tanstack/react-query";

import prospectlistApi from "../apis/prospectlist.api";
import type { ProspectList, ProspectListSearchParams } from "../types";

export const useProspectList = (params: ProspectListSearchParams) => {
  return useQuery<ProspectList>({
    queryKey: ["prospect-lists", params],
    queryFn: async () => {
      const response = await prospectlistApi.prospectlist_getall(params);
      return response.data;
    },
    staleTime: 60_000,
  });
};
