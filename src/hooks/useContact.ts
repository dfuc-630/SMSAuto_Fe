import { useQuery } from "@tanstack/react-query";

import { ContactSearchConfig } from "../types";

import ContactAPI from "../apis/contact.api";

export const useContact = (params: ContactSearchConfig, enableQuery: boolean) => {
    return useQuery({
        queryKey: ["contacts", params],
        queryFn: async () => {
            const response = await ContactAPI.searchContacts(params);
            return response.data;
        },
        staleTime: 1000 * 60, // 1 phút
        enabled: enableQuery,
    })
}