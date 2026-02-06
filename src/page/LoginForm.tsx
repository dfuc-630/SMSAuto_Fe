import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { Lock, User, MessageSquare, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";
import { loginSchema, LoginSchema } from "../utils/rules";
import authApi from "../apis/auth.api";
import { isAxiosBadRequestError } from "../utils/utils";
import { ErrorResponseApi } from "../@types/utils.type";

interface LoginFormProps {
  onSwitchToRegister?: () => void;
}

export default function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { setIsAuthenticated } = useAuth();
  
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm<LoginSchema>({
    resolver: yupResolver(loginSchema)
  });

  const loginAccountMutation = useMutation({
    mutationFn: (body: LoginSchema) => authApi.login(body)
  });

  const onSubmit = handleSubmit((data) => {
    loginAccountMutation.mutate(data, {
      onSuccess: () => {
        // console.log("Login response:", response.data);
        // Sau khi login thành công, token đã được lưu trong http interceptor
        // Gọi setIsAuthenticated để trigger checkAndSetUser
        setIsAuthenticated(true);
        toast.success('Đăng nhập thành công', { autoClose: 1000 });
      },
      onError: (error) => {
        if (isAxiosBadRequestError<ErrorResponseApi>(error)) {
          const formError = error.response?.data;
          setError('username', {
            message: formError?.message || 'Tên đăng nhập hoặc mật khẩu không đúng',
            type: 'Server'
          });
        }
      }
    });
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 px-8 py-6 text-center">
          <div className="flex justify-center items-center mb-4">
            <MessageSquare className="h-10 w-10 text-white mr-3" />
            <h1 className="text-2xl font-bold text-white">SMSAuto</h1>
          </div>
          <p className="text-blue-100">Hệ thống quản lý tin nhắn tự động</p>
        </div>

        {/* Form */}
        <div className="px-8 py-8">
          <form onSubmit={onSubmit} className="space-y-6">
            {errors.username && errors.username.type === 'Server' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0" />
                <span className="text-red-700">{errors.username.message}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Tên đăng nhập
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="username"
                  type="text"
                  {...register("username")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.username ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập tên đăng nhập"
                  disabled={loginAccountMutation.isPending}
                />
              </div>
              {errors.username && errors.username.type !== 'Server' && (
                <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  {...register("password")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.password ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập mật khẩu"
                  disabled={loginAccountMutation.isPending}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loginAccountMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loginAccountMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          {onSwitchToRegister && (
            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-600">
                Chưa có tài khoản?{" "}
                <button
                  type="button"
                  onClick={onSwitchToRegister}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Đăng ký ngay
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};