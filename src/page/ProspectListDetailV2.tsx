import { useEffect, useMemo, useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Users,
  Trash2,
  FileText,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { prospectDetailTranslations, type ProspectDetailTranslation } from "../config/prospectdetail_i18n";
import { useProspectDetail } from "../hooks/useProspectDetail";
import { useApiError } from "../hooks/useApiError";
import type { Customer, ProspectBulkSearchResponse, ProspectListItem } from "../types";
import prospectlistApi from "../apis/prospectlist.api";
import { formatDate, formatPhoneNumber } from "../utils/library";
import ProspectModal from "../components/Campaign/ProspectModal";

const formatDateTime = (value?: string) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString();
};

type BulkSearchContact = ProspectBulkSearchResponse["result"][number];

const mapToCustomer = (contact: BulkSearchContact): Customer => {
  return {
    id: String(contact.id ?? ""),
    name: contact.name ?? "",
    phone_number: contact.phone ?? "",
    floor: contact.floor ?? "",
    building: contact.building ?? "",
    house_address: contact.house_address ?? "",
    carrier: contact.carrier ?? undefined,
    created_at: contact.created_at ?? "",
    updated_at: contact.updated_at ?? "",
  };
};

export default function ProspectListDetailV2() {
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();
    const [isProspectModalOpen, setIsProspectModalOpen] = useState(false);
    const prospect = (location.state as { prospect?: ProspectListItem } | null)?.prospect;
    const prospectListId = useMemo(() => {
        if (!prospect) return undefined;
        return prospect.id ? String(prospect.id) : undefined;
    }, [prospect]);

    const DEFAULT_PAGE_SIZE = 10;
    const [page, setPage] = useState<number>(1);
    const [pageSize] = useState<number>(DEFAULT_PAGE_SIZE);

    const [language, setLanguage] = useState<"vi" | "en">(() => {
        const savedLanguage = localStorage.getItem("language");
        return savedLanguage === "vi" || savedLanguage === "en" ? savedLanguage : "vi";
    });
    
    const t: ProspectDetailTranslation = useMemo(
        () => prospectDetailTranslations[language],
        [language],
    );

  const { handleError } = useApiError();
  const { data, isLoading, error } = useProspectDetail(prospectListId, page, pageSize);
  const [contacts, setContacts] = useState<Customer[]>([]);
  
  const deleteMutation = useMutation({
        mutationFn: (payload: { id: string; delete_ids: string[] }) =>
        prospectlistApi.prospectlist_delete(payload.id, payload.delete_ids),
        onSuccess: ({ data: responseData }) => {
        toast.success(responseData?.message ?? t.deleted);
        if (prospectListId) {
            queryClient.invalidateQueries({
            queryKey: ["prospect-list-detail", prospectListId, page, pageSize],
            });
        }
        },
        onError: (mutationError: unknown) => {
        handleError(mutationError as Error);
        },
    });

    const mergeMutation = useMutation({
        mutationFn: (mergeListIds: string[]) =>
            prospectlistApi.prospectlist_merge({
                id: String(prospect?.id),
                merge_list_id: mergeListIds,
            }),
        onSuccess: ({ data: responseData }) => {
            toast.success(
                responseData?.message ??
                    (language === "vi" ? "Merge danh sách thành công!" : "Lists merged successfully!")
            );
            setIsProspectModalOpen(false);
            // Refresh data
            if (prospectListId) {
                queryClient.invalidateQueries({
                    queryKey: ["prospect-list-detail", prospectListId, page, pageSize],
                });
            }
        },
        onError: (mutationError: unknown) => {
            handleError(mutationError as Error);
        },
    });

    useEffect(() => {
        const handleLanguageChange = () => {
        const savedLanguage = localStorage.getItem("language");
        if (savedLanguage === "vi" || savedLanguage === "en") {
            setLanguage(savedLanguage);
        }
        };

        window.addEventListener("storage", handleLanguageChange);
        window.addEventListener("languageChanged", handleLanguageChange);

        return () => {
        window.removeEventListener("storage", handleLanguageChange);
        window.removeEventListener("languageChanged", handleLanguageChange);
        };
    }, []);

    useEffect(() => {
        if (error) {
        handleError(error as Error);
        }
    }, [error, handleError]);

  useEffect(() => {
    if (data?.result) {
      setContacts(data.result.map(mapToCustomer));
    }
  }, [data]);    const handleDeleteContact = (contactId: string) => {
        if (!prospect?.id) {
        toast.error(t.missingProspectId);
        return;
        }

        const confirmDelete = window.confirm(
        language === "vi"
            ? "Bạn có chắc muốn xóa liên hệ này?"
            : "Are you sure you want to delete this contact?",
        );
        if (!confirmDelete) return;

    deleteMutation.mutate({ id: prospect.id, delete_ids: [contactId] });
  };    const handleNavigateBack = () => navigate(-1);

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const getCarrierDisplay = (carrier: string) => {
        return carrier || (language === "vi" ? "Chưa xác định" : "Unknown");
    };

    if (!prospect) {
        return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center space-y-4 text-center">
                <Users className="h-10 w-10 text-gray-400" />
                <p className="text-gray-600">{t.notFound}</p>
                <button
                type="button"
                onClick={handleNavigateBack}
                className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t.back}
                </button>
            </div>
            </div>
        </div>
        );
    }

    if (isLoading && contacts.length === 0) {
        return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-pulse"></div>
                </div>
                <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    {language === "vi" ? "Đang tải danh sách..." : "Loading list..."}
                </h3>
                <p className="text-sm text-gray-500">
                    {language === "vi" ? "Vui lòng đợi" : "Please wait"}
                </p>
                </div>
                <div className="flex space-x-1">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                </div>
            </div>
            </div>
        </div>
        );
    }

    const meta = (data as any)?.pagination ?? (data as any)?.meta;
    const total = meta?.total ?? meta?.total_items ?? 0;
    const currentPage = meta?.current_page ?? page;
    const perPage = meta?.per_page ?? meta?.page_size ?? pageSize;
    const totalPages = meta?.total_pages ?? (perPage ? Math.max(1, Math.ceil(total / perPage)) : 1);

    return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        {/* Header Section */}
        <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
            <button
                type="button"
                onClick={handleNavigateBack}
                className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t.back}
      </button>
    </div>            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
                        <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            {prospect.name}
                        </h2>
                        <p className="text-gray-600">{prospect.description || t.description}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setIsProspectModalOpen(true)}
                    className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                    <Users className="mr-2 h-4 w-4" />
                    {t.import}
                </button>
            </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
                <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                <div className="text-2xl font-bold text-gray-900">{total}</div>
                <div className="text-sm text-gray-500">{t.statsContacts}</div>
                </div>
            </div>
            <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <FileText className="h-5 w-5 text-white" />
                </div>
                <div>
                <div className="text-sm text-gray-500">{t.statsUpdated}</div>
                <div className="text-lg font-semibold text-gray-900">{formatDateTime(prospect.updated_at)}</div>
                </div>
            </div>
            <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center mr-3">
                <FileText className="h-5 w-5 text-white" />
                </div>
                <div>
                <div className="text-sm text-gray-500">
                    {language === "vi" ? "Trang" : "Page"} {currentPage}/{totalPages}
                </div>
                <div className="text-sm text-gray-500">
                    {language === "vi" ? "Hiển thị" : "Showing"} {contacts.length}
                </div>
                </div>
            </div>
            </div>
        </div>

        {/* Customer Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.name}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.phone}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.floor}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.building}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.address}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.carrier}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    {t.contactTable.createdAt}
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                    {t.contactTable.actions}
                    </th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                {contacts.length === 0 ? (
                    <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-sm text-gray-500">
                        {t.emptyState}
                    </td>
                    </tr>
                ) : (
                    contacts.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors duration-200">
                        <td className="px-6 py-4">
                        <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center mr-3">
                            <User className="h-5 w-5 text-white" />
                            </div>
                            <div>
                            <div className="font-medium text-gray-900">{customer.name}</div>
                            <div className="text-sm text-gray-500">ID: {customer.id}</div>
                            </div>
                        </div>
                        </td>
                        <td className="px-6 py-4">
                        <div className="flex items-center">
                            <span className="font-mono text-gray-900">{formatPhoneNumber(customer.phone_number)}</span>
                        </div>
                        </td>
                        <td className="px-6 py-4">
                        <div className="flex items-center">
                            <span className="font-mono text-gray-900">{customer.floor}</span>
                        </div>
                        </td>
                        <td className="px-6 py-4">
                        <div className="flex items-center">
                            <span className="font-mono text-gray-900">{customer.building}</span>
                        </div>
                        </td>
                        <td className="px-6 py-4">
                        <div className="flex items-center">
                            <span className="font-mono text-gray-900">{customer.house_address}</span>
                        </div>
                        </td>
                        <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {getCarrierDisplay(customer.carrier || "")}
                        </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{formatDate(customer.created_at)}</td>
                        <td className="px-6 py-4">
                        <div className="flex items-center justify-center space-x-2">
                            <button
                            onClick={() => handleDeleteContact(customer.id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200"
                            title={t.remove}
                            >
                            <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                        </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                    {t.pagination.showing} {(currentPage - 1) * perPage + 1} -{" "}
                    {Math.min(currentPage * perPage, total)} {t.pagination.of} {total}
                </div>

                <div className="flex items-center space-x-2">
                    <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    {t.pagination.previous}
                    </button>

                    <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                        pageNum = i + 1;
                        } else if (currentPage <= 3) {
                        pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                        } else {
                        pageNum = currentPage - 2 + i;
                        }

                        return (
                        <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                            currentPage === pageNum
                                ? "bg-blue-600 text-white shadow-lg"
                                : "text-gray-600 hover:bg-gray-100"
                            }`}
                        >
                            {pageNum}
                        </button>
                        );
                    })}
                    </div>

                    <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    {t.pagination.next}
                    <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                </div>
                </div>
            </div>
            )}
        </div>
            <ProspectModal
                isOpen={isProspectModalOpen}
                onClose={() => setIsProspectModalOpen(false)}
                onSelect={(selected) => {
                    // For now just notify selection. Future: implement import/copy logic.
                    toast.info(
                        language === "vi"
                            ? `Đã chọn danh sách: ${selected.name}`
                            : `Selected list: ${selected.name}`,
                    );
                    setIsProspectModalOpen(false);
                }}
                onMerge={(mergeListIds: string[]) => {
                    if (mergeListIds.length === 0) {
                        toast.warning(
                            language === "vi"
                                ? "Vui lòng chọn ít nhất 1 danh sách để merge"
                                : "Please select at least 1 list to merge"
                        );
                        return;
                    }
                    const confirmMerge = window.confirm(
                        language === "vi"
                            ? `Bạn có chắc muốn merge ${mergeListIds.length} danh sách vào danh sách hiện tại?`
                            : `Are you sure you want to merge ${mergeListIds.length} list(s) into the current list?`
                    );
                    if (confirmMerge) {
                        mergeMutation.mutate(mergeListIds);
                    }
                }}
                selectedProspectId={String(prospect.id)}
                excludeId={String(prospect.id)}
                language={language}
            />             
        </div>
    );
}
