import { useCallback } from "react";
import { AxiosError } from "axios";

interface ApiError {
  message: string;
  error: string;
  statusCode: number;
}

export const useApiError = () => {
  const handleError = useCallback((error: unknown) => {
    if (error instanceof AxiosError) {
      const apiError = error.response?.data as ApiError;

      if (error.response?.status === 403) {
        return {
          isForbidden: true,
          message:
            apiError?.message || "Bạn không có quyền truy cập endpoint này!!!",
          statusCode: 403,
        };
      }

      return {
        isForbidden: false,
        message: apiError?.message || "Có lỗi xảy ra",
        statusCode: error.response?.status || 500,
      };
    }

    return {
      isForbidden: false,
      message: "Có lỗi không xác định xảy ra",
      statusCode: 500,
    };
  }, []);

  return { handleError };
};
