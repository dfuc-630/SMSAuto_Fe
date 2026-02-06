/* eslint-disable @typescript-eslint/no-explicit-any */
import { AlertTriangle, Phone, Trash2 } from "lucide-react";

export const DeleteConfirmModal: React.FC<{
  sender: any;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: string) => void;
}> = ({ sender, isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Xác nhận xóa
            </h3>
            <p className="text-gray-600">Hành động này không thể hoàn tác</p>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3">
            <Phone className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">{sender?.name}</p>
              <p className="text-sm text-red-600 font-mono">
                {sender?.phoneNumber}
              </p>
            </div>
          </div>
        </div>

        <p className="text-gray-700 mb-6">
          Bạn có chắc chắn muốn xóa sender này không? Tất cả dữ liệu liên quan
          sẽ bị mất.
        </p>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
          >
            Hủy
          </button>
          <button
            onClick={() => onConfirm(sender.id)}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <Trash2 className="h-4 w-4" />
            <span>Xóa</span>
          </button>
        </div>
      </div>
    </div>
  );
};
