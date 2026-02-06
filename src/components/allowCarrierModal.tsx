import { useState, useEffect } from 'react';
import { X, Save, Phone, AlertCircle, CheckCircle } from 'lucide-react';
import { Sender } from '../types';

const AVAILABLE_CARRIERS = ["Viettel", "Vinaphone", "Mobifone", "Vietnamobile", "Gmobile"];

const normalizeCarrierName = (carrier?: string | null) => {
  if (!carrier) return null;
  const trimmed = carrier.trim().toLowerCase();
  return AVAILABLE_CARRIERS.find(option => option.toLowerCase() === trimmed) || null;
};

const getDefaultCarriersForSender = (sender: Sender): string[] => {
  const normalizedCarrier = normalizeCarrierName(sender?.carrier);

  if (sender.allow_internal && sender.allow_external) {
    return [...AVAILABLE_CARRIERS];
  }

  if (sender.allow_internal) {
    if (normalizedCarrier) {
      return [normalizedCarrier];
    }
    return [...AVAILABLE_CARRIERS];
  }

  if (sender.allow_external) {
    if (normalizedCarrier) {
      return AVAILABLE_CARRIERS.filter(carrier => carrier !== normalizedCarrier);
    }
    return [...AVAILABLE_CARRIERS];
  }

  return [];
};

interface AllowCarrierModalProps {
  isOpen: boolean;
  onClose: () => void;
  senders: Sender[];
  selectedSenderIds: string[];
  allowCarrierBySender: Record<string, string[]>;
  onSave: (newAllowCarrierBySender: Record<string, string[]>) => void;
  language: 'vi' | 'en';
}

export default function AllowCarrierModal({
  isOpen,
  onClose,
  senders,
  selectedSenderIds,
  allowCarrierBySender,
  onSave,
  language
}: AllowCarrierModalProps) {
  const [localAllowCarrier, setLocalAllowCarrier] = useState<Record<string, string[]>>({});
  const availableCarriers = AVAILABLE_CARRIERS;

  // Initialize local state when modal opens
  useEffect(() => {
    if (isOpen) {
      const updatedState: Record<string, string[]> = { ...allowCarrierBySender };

      selectedSenderIds.forEach((id) => {
        const sender = senders.find((s) => s.id.toString() === id);
        if (!sender) {
          return;
        }

        const existing = updatedState[id];
        if (!existing || existing.length === 0) {
          const defaultCarriers = getDefaultCarriersForSender(sender);
          updatedState[id] = defaultCarriers.length > 0 ? defaultCarriers : [...AVAILABLE_CARRIERS];
        }
      });

      setLocalAllowCarrier(updatedState);
    }
  }, [isOpen, allowCarrierBySender, selectedSenderIds, senders]);

  const handleSave = () => {
    // Validate: check if all senders have at least one carrier selected
    const sendersWithNoCarrier = selectedSenderIds.filter(id => {
      const carriers = localAllowCarrier[id] || [];
      return carriers.length === 0;
    });

    if (sendersWithNoCarrier.length > 0) {
      return; // Don't save if validation fails
    }

    onSave(localAllowCarrier);
    onClose();
  };

  const handleClose = () => {
    // Reset to original values
    setLocalAllowCarrier({ ...allowCarrierBySender });
    onClose();
  };

  const toggleCarrier = (senderId: string, carrier: string) => {
    const currentCarriers = localAllowCarrier[senderId] || [];
    const newCarriers = currentCarriers.includes(carrier)
      ? currentCarriers.filter(c => c !== carrier)
      : [...currentCarriers, carrier];

    setLocalAllowCarrier({
      ...localAllowCarrier,
      [senderId]: newCarriers
    });
  };

  const selectAllCarriers = (senderId: string) => {
    setLocalAllowCarrier({
      ...localAllowCarrier,
      [senderId]: [...availableCarriers]
    });
  };

  const deselectAllCarriers = (senderId: string) => {
    setLocalAllowCarrier({
      ...localAllowCarrier,
      [senderId]: []
    });
  };

  if (!isOpen) return null;

  const carrierColors = {
    "Viettel": "border-green-300 bg-green-50 text-green-700 hover:bg-green-100",
    "Vinaphone": "border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100",
    "Mobifone": "border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100",
    "Vietnamobile": "border-red-300 bg-red-50 text-red-700 hover:bg-red-100",
    "Gmobile": "border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
  };

  const hasAnyError = selectedSenderIds.some(id => {
    const carriers = localAllowCarrier[id] || [];
    return carriers.length === 0;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {language === 'vi' ? 'Cấu hình nhà mạng được phép' : 'Configure Allowed Carriers'}
                </h3>
                <p className="text-sm text-blue-100">
                  {language === 'vi' 
                    ? `${selectedSenderIds.length} số điện thoại đã chọn`
                    : `${selectedSenderIds.length} phone numbers selected`}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-1 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {selectedSenderIds.map((id) => {
              const sender = senders.find(s => s.id.toString() === id);
              if (!sender) return null;

              const senderCarriers = localAllowCarrier[id] || [];
              const hasError = senderCarriers.length === 0;

              return (
                <div 
                  key={id} 
                  className={`bg-gradient-to-r  border-2 rounded-xl p-4 shadow-sm transition-all duration-200`}
                >
                  {/* Sender Info Header */}
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center shadow-md">
                        <Phone className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-base font-semibold text-gray-900">
                          {sender.phone_number}
                        </p>
                        <p className="text-sm text-gray-600">
                          {sender.name || (language === 'vi' ? 'Chưa đặt tên' : 'Unnamed')} • {sender.carrier || (language === 'vi' ? 'Không rõ nhà mạng' : 'Unknown carrier')}
                        </p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      sender.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {sender.is_active 
                        ? (language === 'vi' ? 'Hoạt động' : 'Active')
                        : (language === 'vi' ? 'Tạm dừng' : 'Paused')}
                    </span>
                  </div>

                  {/* Carrier Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-medium text-gray-700">
                        {language === 'vi' ? 'Nhà mạng được phép:' : 'Allowed Carriers:'}
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => selectAllCarriers(id)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
                        >
                          {language === 'vi' ? 'Chọn tất cả' : 'Select All'}
                        </button>
                        <span className="text-gray-400">|</span>
                        <button
                          type="button"
                          onClick={() => deselectAllCarriers(id)}
                          className="text-xs text-red-600 hover:text-red-800 font-medium hover:underline"
                        >
                          {language === 'vi' ? 'Bỏ chọn tất cả' : 'Deselect All'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {availableCarriers.map((carrier) => {
                        const isChecked = senderCarriers.includes(carrier);

                        return (
                          <label
                            key={carrier}
                            className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                              isChecked 
                                ? carrierColors[carrier as keyof typeof carrierColors]
                                : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleCarrier(id, carrier)}
                              className="mr-2 text-blue-600 focus:ring-blue-500 rounded"
                            />
                            <span className="text-sm font-medium">{carrier}</span>
                          </label>
                        );
                      })}
                    </div>

                    {/* Warning if no carrier selected */}
                    {hasError && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                        {language === 'vi' 
                          ? 'Vui lòng chọn ít nhất 1 nhà mạng' 
                          : 'Please select at least 1 carrier'}
                      </div>
                    )}

                    {/* Success indicator */}
                    {!hasError && senderCarriers.length > 0 && (
                      <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800 flex items-center">
                        <CheckCircle className="h-3 w-3 mr-1 flex-shrink-0" />
                        {language === 'vi' 
                          ? `Đã chọn ${senderCarriers.length} nhà mạng`
                          : `${senderCarriers.length} carriers selected`}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
          {hasAnyError && (
            <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
              {language === 'vi' 
                ? 'Một số số điện thoại chưa chọn nhà mạng. Vui lòng chọn ít nhất 1 nhà mạng cho mỗi số.'
                : 'Some phone numbers have no carriers selected. Please select at least 1 carrier for each number.'}
            </div>
          )}
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              {language === 'vi' ? 'Hủy' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={hasAnyError}
              className="flex-1 flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <Save className="h-4 w-4 mr-2" />
              {language === 'vi' ? 'Lưu cấu hình' : 'Save Configuration'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
