import { jwtDecode, JwtPayload } from "jwt-decode";

export const formatDate = (dateInput?: string | number | Date | null) => {
  if (!dateInput) return "-";
  const d = new Date(dateInput as any);
  if (isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export const formatDelay = (delayMs: number) => {
  if (delayMs < 60000) return `${delayMs / 1000}s`;
  return `${delayMs / 60000}m`;
};
export const formatPhoneNumber = (phone_number: string) => {
    if (phone_number == null) return;
    let digits = String(phone_number).replace(/\D/g, "");
    if(digits.startsWith("+84")){
      digits = "0" + digits.slice(3);
    }
    if (digits.length === 10) {
      return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 10)}`;
    }
    return digits.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
  }

export const normalizePhoneNumber = (phone: string): string => {
    if (!phone) return "";
    const cleaned = phone.replace(/\s+/g, "").replace(/[^\d+]/g, "");
    if (cleaned.startsWith("+84")) {
      return "0" + cleaned.substring(3);
    }
    if (cleaned.startsWith("84") && cleaned.length === 11) {
      return "0" + cleaned.substring(2);
    }
    return cleaned;
  };
  export const getDisplayPhoneNumber = (phone: string): string => {
    const normalized = normalizePhoneNumber(phone);
    return normalized;
  };
  export const isValidPhoneNumber = (phone: string): boolean => {
    const normalized = normalizePhoneNumber(phone);
    const phoneRegex = /^[0-9]+$/;  // chỉ chấp nhận ký tự số
    return phoneRegex.test(normalized);
  };



export const formatTime_conversation = (date: Date) => {
    // Kiểm tra xem date có hợp lệ không
    if (!date || isNaN(date.getTime())) {
      return "Không xác định";
    }

    try {
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const daysDiff = Math.floor(diff / (24 * 60 * 60 * 1000));
      const yearsDiff = now.getFullYear() - date.getFullYear();

      // Nếu quá 1 năm, hiển thị năm
      if (yearsDiff >= 1) {
        return new Intl.DateTimeFormat("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(date);
      }

      // Nếu quá 1 ngày, hiển thị ngày
      if (daysDiff >= 1) {
        return new Intl.DateTimeFormat("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }).format(date);
      }

      // Trong ngày
      if (diff < 60 * 1000) return "Vừa xong";
      if (diff < 60 * 60 * 1000)
        return `${Math.floor(diff / (60 * 1000))} phút trước`;
      return `${Math.floor(diff / (60 * 60 * 1000))} giờ trước`;
    } catch (error) {
      console.error("Error formatting time:", error);
      return "Không xác định";
    }
  };

export const formatMessageTime = (date: Date) => {
    // Kiểm tra xem date có hợp lệ không
    if (!date || isNaN(date.getTime())) {
      return "Không xác định";
    }

    try {
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const daysDiff = Math.floor(diff / (24 * 60 * 60 * 1000));
      const yearsDiff = now.getFullYear() - date.getFullYear();

      // Nếu quá 1 năm, hiển thị năm
      if (yearsDiff >= 1) {
        return new Intl.DateTimeFormat("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(date);
      }

      // Nếu quá 1 ngày, hiển thị ngày
      if (daysDiff >= 1) {
        return new Intl.DateTimeFormat("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }).format(date);
      }

      // Trong ngày, chỉ hiển thị giờ
      return new Intl.DateTimeFormat("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch (error) {
      console.error("Error formatting message time:", error);
      return "Không xác định";
    }
  };

export const isTokenExpired = (token: string): boolean => {
  if (!token) return true;

  try {
    const decoded = jwtDecode<JwtPayload>(token);
    const exp = decoded.exp ? decoded.exp * 1000 : 0;
    return Date.now() >= exp;
  } catch (error) {
    console.error("Error decoding token:", error);
    return true;
  }
};

export const extractMessageFromError = (error: any): string => {
  if(!error) return "Đã có lỗi xảy ra";
  if (typeof error === "string") return error;
  if (error.message) return error.message;
  if (error.data) {
      // error có thể là string hoặc array
      if (Array.isArray(error.data)) return error.data.join(", ");
      return error.data;
  }
  if (typeof error === "object") {
      const firstKey = Object.keys(error)[0];
      const val = error[firstKey];
      if (Array.isArray(val)) return val.join(", ");
      return String(val);
  }
  return "Đã có lỗi xảy ra";
}