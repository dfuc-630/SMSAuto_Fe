import { Edit3, Save, X } from "lucide-react";
import { useEffect, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const EditSenderModal: React.FC<{
  sender: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, data: any) => void;
}> = ({ sender, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: sender?.name || "",
    phone_number: sender?.phone_number || "",
    ip_address: sender?.ip_address || "",
    description: sender?.description || "",
    is_active: sender?.is_active ?? true,
    allow_internal: sender?.allow_internal ?? true,
    allow_external: sender?.allow_external ?? true,
  });

  useEffect(() => {
    if (sender) {
      setFormData({
        name: sender.name || "",
        phone_number: sender.phone_number || "",
        ip_address: sender.ip_address || "",
        description: sender.description || "",
        is_active: sender.is_active ?? true,
        allow_internal: sender.allow_internal ?? true,
        allow_external: sender.allow_external ?? true,
      });
    }
  }, [sender]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(sender.id, formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
              <Edit3 className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Chỉnh sửa Sender
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Số điện thoại
            </label>
            <input
              type="tel"
              value={formData.phone_number}
              disabled
              onChange={(e) =>
                setFormData({ ...formData, phone_number: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Địa chỉ IP
            </label>
            <input
              type="text"
              value={formData.ip_address}
              disabled
              onChange={(e) =>
                setFormData({ ...formData, ip_address: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          {/* Network Type Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Loại mạng gửi tin
            </label>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="allow_internal"
                  checked={formData.allow_internal}
                  onChange={(e) =>
                    setFormData({ ...formData, allow_internal: e.target.checked })
                  }
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label
                  htmlFor="allow_internal"
                  className="text-sm font-medium text-gray-700"
                >
                  Cho phép gửi nội mạng
                </label>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="allow_external"
                  checked={formData.allow_external}
                  onChange={(e) =>
                    setFormData({ ...formData, allow_external: e.target.checked })
                  }
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label
                  htmlFor="allow_external"
                  className="text-sm font-medium text-gray-700"
                >
                  Cho phép gửi ngoại mạng
                </label>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Chọn loại mạng mà sender này có thể gửi tin nhắn
            </p>
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>Lưu</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
