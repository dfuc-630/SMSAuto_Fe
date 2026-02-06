import { useQuery } from "@tanstack/react-query";

import ContactAPI from "../apis/contact.api";
import type { ProspectBulkSearchResponse } from "../types";

export const useProspectDetail = (prospectListId?: string, current?: number, page_size?: number) => {
  const queryKey = prospectListId ? ["prospect-list-detail", prospectListId, current ?? 1, page_size ?? 25] : ["prospect-list-detail"];

  return useQuery<ProspectBulkSearchResponse>({
    queryKey,
    queryFn: async () => {
      if (!prospectListId) {
        return { message: "", result: [] } satisfies ProspectBulkSearchResponse;
      }

  const response = await ContactAPI.contact_bulksearch(prospectListId, { current, page_size, per_page: page_size });
      return response.data;
    },
    enabled: Boolean(prospectListId),
    staleTime: 60_000,
  });
};
