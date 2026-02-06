import React, { useState } from "react";
import { X, Database, Phone, Check } from "lucide-react";

interface SyncConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (senderPhone: string) => void;
  senders: any[];
  isLoading?: boolean;
}

export const SyncConfirmModal: React.FC<SyncConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  senders,
  isLoading = false,
}) => {
  const [selectedSender, setSelectedSender] = useState<string>("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedSender) {
      onConfirm(selectedSender);
      setSelectedSender("");
    }
  };

  const handleClose = () => {
    setSelectedSender("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
              <Database className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Đồng bộ dữ liệu
            </h3>
          </div>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              Chọn sender để đồng bộ tin nhắn từ cơ sở dữ liệu:
            </p>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {senders?.filter(sender => sender.is_active === true).map((sender) => (
                
                <div
                  key={sender.id}
                  onClick={() => setSelectedSender(sender.phone_number)}
                  className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedSender === sender.phone_number
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center mr-3">
                        <Phone className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {sender.name}
                        </div>
                        <div className="text-sm text-gray-500 font-mono">
                          {sender.phone_number}
                        </div>
                      </div>
                    </div>
                    {selectedSender === sender.phone_number && (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <Check className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {(!senders || senders.filter(sender => sender.is_active === true).length === 0) && (
              <div className="text-center py-8 text-gray-500">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Phone className="h-6 w-6 text-gray-300" />
                </div>
                <p>Không có sender nào đang hoạt động</p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedSender || isLoading}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Đang đồng bộ...
              </>
            ) : (
              <>
                <Database className="h-4 w-4 mr-2" />
                Đồng bộ
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
