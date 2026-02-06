export type ProspectDetailTranslation = {
  title: string;
  description: string;
  back: string;
  remove: string;
  save: string;
  import: string;
  saving: string;
  emptyState: string;
  statsContacts: string;
  statsRemoved: string;
  statsUpdated: string;
  notFound: string;
  confirmUnsavedShort: string;
  confirmUnsavedConfirm: string;
  deleteSelected: string;
  deleting: string;
  deleted: string;
  missingProspectId: string;
  missingProspectData: string;
  pagination: {
    perPage: string;
    showing: string;
    of: string;
    previous: string;
    next: string;
    page: string;
  };
  contactTable: {
    name: string;
    phone: string;
    building: string;
    floor: string;
    address: string;
    carrier: string;
    createdAt: string;
    updatedAt: string;
    actions: string;
  };
};

export const prospectDetailTranslations: Record<"vi" | "en", ProspectDetailTranslation> = {
  vi: {
    title: "Chi tiết danh sách tiềm năng",
    description: "Quản lý các liên hệ thuộc danh sách này và lưu lại những thay đổi của bạn",
    back: "Quay lại danh sách",
    remove: "Xoá khỏi danh sách",
    save: "Lưu thay đổi",
    saving: "Đang lưu...",
    import: "Tải danh sách tiềm năng",
    emptyState: "Danh sách này chưa có liên hệ nào",
    notFound: "Không tìm thấy thông tin danh sách tiềm năng.",
    confirmUnsavedShort: "Bạn có thay đổi chưa lưu. Nếu thoát thì sẽ mất các thay đổi.",
    confirmUnsavedConfirm: "Bạn có thay đổi chưa lưu. Nếu thoát thì sẽ mất các thay đổi. Bạn có chắc muốn thoát?",
    deleteSelected: "Xoá đã chọn",
    deleting: "Đang xóa...",
    deleted: "Đã xóa",
    missingProspectId: "Thiếu ID danh sách tiềm năng",
    missingProspectData: "Thiếu dữ liệu danh sách tiềm năng",
    pagination: {
      perPage: "Hiển thị mỗi trang",
      showing: "Hiển thị",
      of: "trong",
      previous: "Trước",
      next: "Tiếp",
      page: "Trang",
    },
    statsContacts: "Tổng số liên hệ",
    statsRemoved: "Đã xoá trong phiên",
    statsUpdated: "Cập nhật lần cuối",
    contactTable: {
      name: "Tên liên hệ",
      phone: "Số điện thoại",
      building: "Toà nhà",
      floor: "Tầng",
      address: "Địa chỉ",
      carrier: "Nhà mạng",
      createdAt: "Tạo lúc",
      updatedAt: "Cập nhật",
      actions: "Thao tác",
    },
  },
  en: {
    title: "Prospect list detail",
    description: "Manage contacts in this prospect list and save your changes",
    back: "Back to lists",
    remove: "Remove from list",
    import: "Import prospects list",
    save: "Save changes",
    saving: "Saving...",
    emptyState: "This list has no contacts yet",
    notFound: "Prospect list not found.",
    confirmUnsavedShort: "You have unsaved changes. If you leave, they will be lost.",
    confirmUnsavedConfirm: "You have unsaved changes. If you leave, they will be lost. Are you sure you want to leave?",
    deleteSelected: "Delete selected",
    deleting: "Deleting...",
    deleted: "Deleted",
    missingProspectId: "Missing prospect list id",
    missingProspectData: "Missing prospect list data",
    pagination: {
      perPage: "Per page",
      showing: "Showing",
      of: "of",
      previous: "Previous",
      next: "Next",
      page: "Page",
    },
    statsContacts: "Total contacts",
    statsRemoved: "Removed this session",
    statsUpdated: "Last updated",
    contactTable: {
      name: "Name",
      phone: "Phone",
      building: "Building",
      floor: "Floor",
      address: "Address",
      carrier: "Carrier",
      createdAt: "Created",
      updatedAt: "Updated",
      actions: "Actions",
    },
  },
};
