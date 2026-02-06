
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { Lock, Mail, MessageSquare, AlertCircle, User, Calendar} from "lucide-react";
import { toast } from "react-toastify";
import { omit } from "lodash";
import { registerSchema, RegisterSchema } from "../utils/rules";
import authApi from "../apis/auth.api";
import { isAxiosBadRequestError } from "../utils/utils";
import { ErrorResponseApi } from "../@types/utils.type";

interface RegisterFormProps {
  onSwitchToLogin?: () => void;
}

export default function RegisterForm({
  onSwitchToLogin,
}: RegisterFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
    reset,
  } = useForm<RegisterSchema>({
    resolver: yupResolver(registerSchema),
  });

  const registerAccountMutation = useMutation({
    mutationFn: (body: Omit<RegisterSchema, "confirm_password">) =>
      authApi.registerAccount(body),
  });

  const onSubmit = handleSubmit((data) => {
    const body = omit(data, ["confirm_password"]);
    registerAccountMutation.mutate(body, {
      onSuccess: () => {
        reset();
        toast.success("Đăng ký thành công");
        if (onSwitchToLogin) {
          onSwitchToLogin();
        }
      },
      onError: (error) => {
        if (isAxiosBadRequestError<ErrorResponseApi>(error)) {
          const formError = error.response?.data;
          setError("email", {
            message:
              formError?.message || "Đăng ký thất bại. Vui lòng thử lại.",
            type: "Server",
          });
        }
      },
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
          <p className="text-blue-100">Đăng ký tài khoản mới</p>
        </div>

        {/* Form */}
        <div className="px-8 py-8">
          <form onSubmit={onSubmit} className="space-y-6">
            {errors.email && errors.email.type === "Server" && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0" />
                <span className="text-red-700">{errors.email.message}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.email ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập địa chỉ email"
                  disabled={registerAccountMutation.isPending}
                />
              </div>
              {errors.email && errors.email.type !== "Server" && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Họ và tên
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="name"
                  type="text"
                  {...register("name")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.name ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập họ và tên"
                  disabled={registerAccountMutation.isPending}
                />
              </div>
              {errors.name && errors.name.type !== "Server" && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.name.message}
                </p>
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
                  disabled={registerAccountMutation.isPending}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm_password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Nhập lại mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="confirm_password"
                  type="password"
                  {...register("confirm_password")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.confirm_password
                      ? "border-red-300"
                      : "border-gray-300"
                  }`}
                  placeholder="Nhập lại mật khẩu"
                  disabled={registerAccountMutation.isPending}
                />
              </div>
              {errors.confirm_password && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.confirm_password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerAccountMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {registerAccountMutation.isPending
                ? "Đang đăng ký..."
                : "Đăng ký"}
            </button>
          </form>

          {onSwitchToLogin && (
            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-600">
                Đã có tài khoản?{" "}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Đăng nhập ngay
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
