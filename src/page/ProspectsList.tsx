import { useEffect, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Users, Search, Filter, ChevronLeft, ChevronRight, CheckCircle, XCircle, Edit3, Trash2, Eye, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

import type { ProspectListItem, ProspectListSearchParams, ProspectListUpdateRequest } from "../types";
import { useProspectList } from "../hooks/useProspectList";
import { useApiError } from "../hooks/useApiError";
import prospectlistApi from "../apis/prospectlist.api";
import ProspectListUpdateModal, { type ProspectListUpdateForm } from "../components/ProspectsList/updateModal";
import { prospectslistTranslations, type ProspectsListTranslation } from "../config/prospectlist_i18n";

const DEFAULT_PAGE_SIZE = 10;


type ProspectFilters = {
  name: string;
  id: string;
  description: string;
};

export default function ProspectsList() {
  const [language, setLanguage] = useState<"vi" | "en">(() => {
    const savedLanguage = localStorage.getItem("language");
    return savedLanguage === "vi" || savedLanguage === "en" ? savedLanguage : "vi";
  });
  const t: ProspectsListTranslation = useMemo(() => prospectslistTranslations[language], [language]);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<ProspectFilters>({ name: "", id: "", description: "" });
  const [searchParams, setSearchParams] = useState<ProspectListSearchParams>({
    page: 1,
    page_size: DEFAULT_PAGE_SIZE,
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { handleError } = useApiError();
  const { data, isLoading, isFetching, error } = useProspectList(searchParams);
  const [selectedProspect, setSelectedProspect] = useState<ProspectListItem | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const deleteProspectMutation = useMutation({
    mutationFn: (id: string) => prospectlistApi.prospectlist_delete(id),
    onMutate: (id: string) => {
      setDeleteTargetId(id);
    },
    onSuccess: ({ data: responseData }) => {
      toast.success(responseData?.message ?? t.deleteSuccess);
      queryClient.invalidateQueries({ queryKey: ["prospect-lists"] });
    },
    onError: (mutationError: unknown) => {
      handleError(mutationError as Error);
    },
    onSettled: () => {
      setDeleteTargetId(null);
    },
  });

  const updateProspectMutation = useMutation({
    mutationFn: (payload: ProspectListUpdateRequest) => prospectlistApi.prospectlist_update(payload),
    onSuccess: ({ data: responseData }) => {
      toast.success(responseData?.message ?? t.updateSuccess);
      queryClient.invalidateQueries({ queryKey: ["prospect-lists"] });
      handleCloseUpdateModal();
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
      handleError(error as unknown as Error);
    }
  }, [error, handleError]);

  const lists = data?.results ?? [];
  const total = data?.total ?? 0;
  const currentPage = data?.page ?? searchParams.page ?? 1;
  const pageSize = data?.page_size ?? searchParams.page_size ?? DEFAULT_PAGE_SIZE;
  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const showingFrom = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = total === 0 ? 0 : Math.min(currentPage * pageSize, total);

  const handleApplyFilters = () => {
    setSearchParams({
      page: 1,
      page_size: pageSize,
      name: filters.name.trim() || undefined,
      id: filters.id.trim() || undefined,
      description: filters.description.trim() || undefined,
    });
  };

  const handleClearFilters = () => {
    setFilters({ name: "", id: "", description: "" });
    setShowFilters(false);
    setSearchParams({
      page: 1,
      page_size: DEFAULT_PAGE_SIZE,
    });
  };

  const handleInputChange = (key: keyof ProspectFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handlePrimaryInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleApplyFilters();
    }
  };

  const handlePageChange = (targetPage: number) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === currentPage) {
      return;
    }

    setSearchParams((prev) => ({
      ...prev,
      page: targetPage,
      page_size: prev.page_size ?? DEFAULT_PAGE_SIZE,
    }));
  };

  const handleDeleteProspect = (prospect: ProspectListItem) => {
    const confirmationMessage = t.deleteConfirm.replace("{name}", prospect.name);
    if (!window.confirm(confirmationMessage)) {
      return;
    }

    deleteProspectMutation.mutate(prospect.id);
  };

  const handleOpenUpdateModal = (prospect: ProspectListItem) => {
    setSelectedProspect(prospect);
    setShowUpdateModal(true);
  };

  function handleCloseUpdateModal() {
    setShowUpdateModal(false);
    setSelectedProspect(null);
  }

  const handleUpdateSubmit = (payload: ProspectListUpdateForm) => {
    updateProspectMutation.mutate({
      id: payload.id,
      name: payload.name,
      description: payload.description,
    });
  };

  const handleNavigateToDetail = (prospect: ProspectListItem) => {
    navigate(`/prospects/${prospect.id}`, { state: { prospect } });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
              <div className="absolute inset-0 h-16 w-16 animate-spin animate-pulse rounded-full border-4 border-transparent border-t-purple-600" />
            </div>
            <div className="text-center">
              <h3 className="mb-2 text-lg font-semibold text-gray-700">{t.loading}</h3>
              <p className="text-sm text-gray-500">{t.pleaseWait}</p>
            </div>
            <div className="flex space-x-1">
              <div className="h-2 w-2 animate-bounce rounded-full bg-blue-600" />
              <div className="h-2 w-2 animate-bounce rounded-full bg-blue-600" style={{ animationDelay: "0.1s" }} />
              <div className="h-2 w-2 animate-bounce rounded-full bg-blue-600" style={{ animationDelay: "0.2s" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        {/* Header Section */}
        <div className="mb-8">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center">
              <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {t.name}
                </h2>
                <p className="text-sm text-gray-600">{t.description}</p>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-4">
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                <input
                  type="text"
                  value={filters.name}
                  onChange={(event) => handleInputChange("name", event.target.value)}
                  onKeyDown={handlePrimaryInputKeyDown}
                  placeholder={t.searchByName}
                  className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {filters.name ? (
                  <button
                    type="button"
                    onClick={() => handleInputChange("name", "")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 transition hover:text-gray-600"
                  >
                    <XCircle className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

              {/* Filter Button */}
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`flex items-center px-4 py-2 border rounded-lg transition-all duration-200 ${
                  showFilters
                    ? "bg-blue-50 border-blue-300 text-blue-700"
                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Filter className="h-4 w-4 mr-2" />
                {t.filter}
              </button>

              {/* Apply Button */}
              <button
                type="button"
                onClick={handleApplyFilters}
                className="flex items-center px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                {t.apply}
              </button>
            </div>

            {/* Filter Options */}
            {showFilters ? (
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">{t.searchId}</label>
                  <input
                    type="text"
                    value={filters.id}
                    onChange={(event) => handleInputChange("id", event.target.value)}
                    placeholder={t.enterId}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">{t.searchDescription}</label>
                  <input
                    type="text"
                    value={filters.description}
                    onChange={(event) => handleInputChange("description", event.target.value)}
                    placeholder={t.enterDescription}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    {t.clearFilters}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{total}</div>
                <div className="text-sm text-gray-500">{t.totalLists}</div>
              </div>
            </div>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-gray-500">
                  {t.showing} {showingFrom} - {showingTo} {t.of} {total}
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {t.lists}
                  {isFetching ? <span className="ml-2 text-blue-500 text-sm">...</span> : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Prospect List Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">{t.tableHeaders.id}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">{t.tableHeaders.name}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">{t.tableHeaders.total}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">{t.tableHeaders.description}</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">{t.tableHeaders.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {lists.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                      {t.noResults}
                    </td>
                  </tr>
                ) : (
                  lists.map((list) => {
                    const isDeleting = deleteProspectMutation.isPending && deleteTargetId === list.id;
                    const isUpdating = updateProspectMutation.isPending && selectedProspect?.id === list.id;

                    return (
                      <tr
                        key={list.id}
                        className="hover:bg-gray-50 transition-colors duration-200"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div>
                              <div className="font-medium text-gray-900">{list.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <span className="font-semibold text-gray-900">{list.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                            {Array.isArray(list.list_id) 
                              ? list.list_id.length 
                              : (typeof list.list_id === 'string' ? JSON.parse(list.list_id).length : 0)
                            } {language === "vi" ? "liên hệ" : "contacts"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-500">{list.description || "-"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleNavigateToDetail(list);
                              }}
                              disabled={isDeleting || isUpdating}
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200 disabled:opacity-50"
                              title={t.view}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleOpenUpdateModal(list);
                              }}
                              disabled={isDeleting || isUpdating}
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200 disabled:opacity-50"
                              title={t.update}
                            >
                              <Edit3 className={`h-4 w-4 ${isUpdating ? "animate-pulse" : ""}`} />
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleDeleteProspect(list);
                              }}
                              disabled={isDeleting || isUpdating}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200 disabled:opacity-50"
                              title={t.delete}
                            >
                              <Trash2 className={`h-4 w-4 ${isDeleting ? "animate-spin" : ""}`} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  {t.showingDetails
                    .replace("{start}", String(showingFrom))
                    .replace("{end}", String(showingTo))
                    .replace("{total}", String(total))}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    {t.previous}
                  </button>
                  <span className="px-3 py-2 text-sm font-medium text-gray-700">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t.next}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ProspectListUpdateModal
        isOpen={showUpdateModal}
        onClose={handleCloseUpdateModal}
        onSubmit={handleUpdateSubmit}
        initialData={
          selectedProspect
            ? { id: selectedProspect.id, name: selectedProspect.name, description: selectedProspect.description }
            : null
        }
        isSubmitting={updateProspectMutation.isPending}
        t={t}
      />
    </>
  );
}
