import { useQuery } from "@tanstack/react-query";

import { ConversationAPI, ConversationConfig} from "../apis/conversation.api";

export const useConversation = (params: ConversationConfig) => {
    return useQuery({
        queryKey: ["conversations", params],
        queryFn: async () => {
            const response = await ConversationAPI.getConversation(params);
            return response;
        },
        staleTime: 1000 * 2, // 2 giây
        refetchInterval: 1000 * 3, // 3 giây
        retry: (failureCount, error: any) => {
            if (error?.response?.status === 400) {
                return false;
            }
            return failureCount < 3;
        }
    })
}

// export const useConversationDetail = (params: ConversationDetailConfig) => {
//     return useQuery({
//         queryKey: ["conversation-detail", params.phone_sender, params.sms_sender, params.current, params.page_size],
//         queryFn: async () => {
//             const response = await ConversationAPI.getConversationDetail(params);
//             return response;
//         },
//         staleTime: 1000 * 30, // 30 giây
//         refetchInterval: 1000 * 5, // 5 giây
//         retry: (failureCount, error: any) => {
//             if (error?.response?.status === 400) {
//                 return false;
//             }
//             return failureCount < 3;
//         },
//         enabled: !!params.phone_sender && !!params.sms_sender && params.phone_sender !== '' && params.sms_sender !== '', // Chỉ chạy khi có đủ params hợp lệ
//     })
// }


