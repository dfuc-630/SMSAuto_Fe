import { useState, useEffect } from "react";
import { X, MessageCircle, Send, Phone, User } from "lucide-react";
import { toast } from "react-toastify";
import campaignApi from "../apis/campaign.api";
import { useSender } from "../hooks/useSender";
import { useContact } from "../hooks/useContact";
import { useQueryClient } from "@tanstack/react-query";
interface NewMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function NewMessageModal({ isOpen, onClose, onSuccess }: NewMessageModalProps) {
  const [selectedSender, setSelectedSender] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [carrierSearch, setCarrierSearch] = useState<string>("");
  const [debouncedCarrierSearch, setDebouncedCarrierSearch] = useState<string>("");
  const [contactsPage, setContactsPage] = useState(1);
  const [allContacts, setAllContacts] = useState<any[]>([]);
  const [hasMoreContacts, setHasMoreContacts] = useState(true);
  const [loadingMoreContacts, setLoadingMoreContacts] = useState(false);
  const queryClient = useQueryClient();
  // Debounce carrier search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCarrierSearch(carrierSearch);
      // Reset pagination when search term changes
      setContactsPage(1);
      setAllContacts([]);
      setHasMoreContacts(true);
    }, 100); // Wait 100ms after user stops typing

    return () => clearTimeout(timer);
  }, [carrierSearch]);

  // Get senders and contacts
  const { data: sendersData } = useSender({ current: 1, page_size: 100 }, true);
  const { data: contactsData } = useContact({current: contactsPage, page_size: 10, carrier: debouncedCarrierSearch}, debouncedCarrierSearch.length > 0);
  
  const senders = sendersData?.results || [];

  // Handle contacts data update
  useEffect(() => {
    if (contactsData?.results && debouncedCarrierSearch.length > 0) {
      if (contactsPage === 1) {
        // First page or new search - replace all contacts
        setAllContacts(contactsData.results);
      } else {
        // Additional pages - append to existing contacts
        setAllContacts(prev => [...prev, ...contactsData.results]);
      }
      
      // Check if there are more pages
      const hasMore = contactsPage < (contactsData.meta?.pages || 0);
      setHasMoreContacts(hasMore);
      setLoadingMoreContacts(false);
    }
  }, [contactsData, contactsPage, debouncedCarrierSearch]);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedSender("");
      setRecipientPhone("");
      setMessage("");
      setCarrierSearch("");
      setDebouncedCarrierSearch("");
      setContactsPage(1);
      setAllContacts([]);
      setHasMoreContacts(true);
      setLoadingMoreContacts(false);
    }
  }, [isOpen]);

  // Handle scroll to load more contacts
  const handleContactsScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    
    // Check if scrolled near bottom (within 50px)
    if (scrollHeight - scrollTop <= clientHeight + 50) {
      if (hasMoreContacts && !loadingMoreContacts && debouncedCarrierSearch.length > 0) {
        setLoadingMoreContacts(true);
        setContactsPage(prev => prev + 1);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!selectedSender) {
      toast.error("Vui lòng chọn số điện thoại gửi");
      return;
    }
    if (!recipientPhone.trim()) {
      toast.error("Vui lòng nhập số điện thoại nhận");
      return;
    }
    if (!message.trim()) {
      toast.error("Vui lòng nhập nội dung tin nhắn");
      return;
    }

    setSending(true);
    try {
      const body = {
        phone: recipientPhone.trim(),
        message: message.trim(),
        sender_phone: selectedSender,
      };
      
      const response = await campaignApi.sendOne(body);
      if (response?.data) {
        toast.success("🚀 Gửi tin nhắn thành công!");
        queryClient.invalidateQueries({queryKey: ["conversations", {current: 1, page_size: 10}]});
        onClose();
        if (onSuccess) onSuccess();
      } else {
        toast.error("❌ Gửi tin nhắn thất bại");
      }
    } catch (error: any) {
      console.error("Send message error:", error);
      toast.error(`❌ Lỗi gửi tin nhắn: ${error?.response?.data?.message || error.message}`);
    } finally {
      setSending(false);
    }
  };

  const handleContactSelect = (phone: string) => {
    setRecipientPhone(phone);
    setCarrierSearch("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
              <MessageCircle className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                Tin nhắn mới
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Soạn và gửi tin nhắn SMS
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={sending}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
            
            {/* Sender Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="inline h-4 w-4 mr-1" />
                Số điện thoại gửi <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedSender}
                onChange={(e) => setSelectedSender(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                disabled={sending}
                required
              >
                <option value="">Chọn số điện thoại gửi</option>
                {senders
                  .filter(sender => sender.is_active) // chỉ lấy sender active
                  .map((sender) => (
                    <option key={sender.id} value={sender.phone_number}>
                      {sender.phone_number} - {sender.name || "Chưa đặt tên"}
                    </option>
                ))}
              </select>
            </div>


            {/* Recipient Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="inline h-4 w-4 mr-1" />
                Số điện thoại nhận <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="Nhập số điện thoại hoặc tìm trong danh bạ"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  disabled={sending}
                  required
                />
              </div>
              
              {/* Carrier Search */}
              <div className="mt-2">
                <input
                  type="text"
                  value={carrierSearch}
                  onChange={(e) => setCarrierSearch(e.target.value)}
                  placeholder="Tìm kiếm theo nhà mạng (ví dụ: viettel, mobifone, vinaphone)..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-400 focus:border-transparent"
                  disabled={sending}
                />
                
                {/* Contact Suggestions */}
                {carrierSearch && allContacts.length > 0 && (
                  <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md bg-white shadow-lg" onScroll={handleContactsScroll}>
                    {allContacts.map((contact: any) => (
                      <button
                        key={contact.id}
                        type="button"
                        onClick={() => handleContactSelect(contact.phone)}
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
                        disabled={sending}
                      >
                        <div className="font-medium text-gray-900">{contact.phone}</div>
                        {contact.name && (
                          <div className="text-sm text-gray-500">
                            {contact.name} {contact.building && contact.floor && `- ${contact.building}/${contact.floor}/${contact.carrier}`}
                          </div>
                        )}
                      </button>
                    ))}
                    
                    {/* Loading indicator for more contacts */}
                    {loadingMoreContacts && (
                      <div className="px-3 py-2 text-center border-t border-gray-100">
                        <div className="flex items-center justify-center space-x-2">
                          <div className="animate-spin rounded-full h-3 w-3 border-2 border-blue-600 border-t-transparent"></div>
                          <span className="text-xs text-gray-500">Đang tải thêm...</span>
                        </div>
                      </div>
                    )}
                    
                    {/* End of results indicator */}
                    {!hasMoreContacts && allContacts.length > 0 && (
                      <div className="px-3 py-2 text-center border-t border-gray-100">
                        <span className="text-xs text-gray-400">Đã hiển thị tất cả kết quả</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Message Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MessageCircle className="inline h-4 w-4 mr-1" />
                Nội dung tin nhắn <span className="text-red-500">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập nội dung tin nhắn..."
                rows={4}
                maxLength={160}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                disabled={sending}
                required
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Tối đa 160 ký tự</span>
                <span className={message.length > 160 ? "text-red-500 font-medium" : ""}>
                  {message.length}/160
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-200 font-medium"
                disabled={sending}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="group flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 font-medium"
                disabled={sending || !selectedSender || !recipientPhone.trim() || !message.trim()}
              >
                {sending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2 group-hover:translate-x-1 transition-transform duration-200" />
                    Gửi tin nhắn
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
