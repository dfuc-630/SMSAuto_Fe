import React from "react";
import { Shield, ArrowLeft } from "lucide-react";

interface ForbiddenErrorProps {
  message?: string;
  onBack?: () => void;
}

const ForbiddenError: React.FC<ForbiddenErrorProps> = ({
  message = "Bạn không có quyền truy cập tính năng này",
  onBack,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
          <Shield className="w-10 h-10 text-white" />
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          Truy cập bị từ chối
        </h2>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800 font-medium">403 - Forbidden</p>
          <p className="text-red-700 text-sm mt-1">{message}</p>
        </div>

        <p className="text-gray-600 mb-6">
          Bạn cần có quyền phù hợp để truy cập tính năng này. Vui lòng liên hệ
          quản trị viên để được cấp quyền.
        </p>

        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại
          </button>
        )}
      </div>
    </div>
  );
};

export default ForbiddenError;
