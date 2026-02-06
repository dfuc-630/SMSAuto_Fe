/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  BarChart3,
  TrendingUp,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import { useSms } from "../hooks/useSms";
import { Sms, SmsListConfig } from "../types";
import { useSender } from "../hooks/useSender";
import { smsTranslations } from "../config/sms_i18n";
import smsApi from "../apis/sms.api";
import { toast } from "react-toastify";

interface MessageStatusProps {
  onSelectSms?: (sms: Sms) => void;
}

export default function MessageStatusComponent({}: MessageStatusProps) {
  const [searchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<Sms["status"] | "all">(
    "all"
  );
  const [page, setPage] = useState(1);
  const {data: senders} = useSender({current: 1, page_size: 100}, true);
  const [selectedSenderId, setSelectedSenderId] = useState<string>("");
  const [retryingIds, setRetryingIds] = useState<Set<string>>(new Set());
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  })
  const t = smsTranslations[language];
  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage === 'vi' || savedLanguage === 'en') {
        setLanguage(savedLanguage);
      }
    };

    window.addEventListener('storage', handleLanguageChange);
    window.addEventListener('languageChanged', handleLanguageChange);

    return () => {
      window.removeEventListener('storage', handleLanguageChange);
      window.removeEventListener('languageChanged', handleLanguageChange);
    };
  }, []);
  // Normalize phone number  function
  const normalizePhoneNumber = (phone: string): string => {
    if (!phone) return "";

    // Remove all spaces and special characters
    const cleaned = phone.replace(/\s+/g, "").replace(/[^\d+]/g, "");

    // Convert +84 to 0
    if (cleaned.startsWith("+84")) {
      return "0" + cleaned.substring(3);
    }

    // If it starts with 84 (without +), convert to 0
    if (cleaned.startsWith("84") && cleaned.length === 11) {
      return "0" + cleaned.substring(2);
    }

    return cleaned;
  };
  
  const selectedSender = senders?.results.find(s => String(s.id) === selectedSenderId);
  console.log(selectedSender, "selectedSender");

  const queryParams: SmsListConfig = {
    current: page,
    page_size: 10,
    ...(selectedSender?.phone_number && { 
      sender_phone: normalizePhoneNumber(selectedSender.phone_number) 
    }),
    ...(filterStatus !== "all" && { status: filterStatus }),
    ...(searchTerm && { search: searchTerm }),
  };

  const {data: smsData,isLoading,error,refetch} = useSms(queryParams);
  useEffect(() => {
    if ((error as any)?.status === 403) {
      // Handle 403 error
    }
  }, [error]);

  const getStatusIcon = (status: Sms["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "failed":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case "precondition_failed":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: Sms["status"]) => {
    const labels = {
      pending: t.statusPending,
      sent: t.statusSent,
      failed: t.statusFailed,
      precondition_failed: t.statusPreconditionFailed,
    } as const;
    return labels[status as keyof typeof labels] || t.statusUnknown;
  };

  const getStatusBadge = (status: Sms["status"]) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      sent: "bg-green-100 text-green-800 border-green-200",
      failed: "bg-red-100 text-red-800 border-red-200",
      precondition_failed: "bg-red-100 text-gray-800 border-gray-200",
    } as const;

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles]}`}
      >
        {getStatusLabel(status)}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const handleRetrySMS = async (smsId: string) => {
    if (retryingIds.has(smsId)) return; // Prevent double clicks

    setRetryingIds(prev => new Set(prev).add(smsId));
    
    try {
      await smsApi.retrySMS(smsId);
      toast.success(t.retrySuccess);
      
      // Refresh the SMS list to get updated status
      refetch();
    } catch (error: any) {
      console.error("Retry SMS error:", error);
      toast.error(`${t.retryError} ${error?.response?.data?.message || error.message}`);
    } finally {
      setRetryingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(smsId);
        return newSet;
      });
    }
  };

  const canRetry = (status: Sms["status"]) => {
    return status === "failed" || status === "precondition_failed";
  };

  const handleSelectSms = (sms: Sms) => {
    // Navigate to MessageDetail page
    window.location.href = `/sms/${sms.id}`;
  };

  // List View
  if (isLoading) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
            <span className="text-gray-600 font-medium">
              {t.loadingMessage}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if ((error as any )?.status === 403) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-red-800 font-semibold">
                {t.errorLoadingData}: {error?.message}
              </p>
              <button
                onClick={() => {
                  refetch();
                }}
                className="mt-2 text-red-600 hover:text-red-800 underline font-medium"
              >
                {t.tryAgain}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    // <PermissionGuard
    //   module="SMS"
    //   // fallback={
    //   //   <ForbiddenError message="Bạn không có quyền truy cập tính năng SMS" />
    //   // }
    // >
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {t.pageTitle}
              </h2>
              <p className="text-gray-600">
                {t.pageDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {Object.entries({
            pending: {
              label: t.statusPending,
              value: smsData?.meta?.status_summary?.pending || 0,
              color: "from-yellow-500 to-yellow-600",
              bgColor: "from-yellow-50 to-yellow-100",
              icon: <Clock className="h-6 w-6 text-white" />,
            },
            sent: {
              label: t.statusSent,
              value: smsData?.meta?.status_summary?.sent || 0,
              color: "from-green-500 to-green-600",
              bgColor: "from-green-50 to-green-100",
              icon: <CheckCircle className="h-6 w-6 text-white" />,
            },
            failed: {
              label: t.statusFailed,
              value: smsData?.meta?.status_summary?.failed || 0,
              color: "from-red-500 to-red-600",
              bgColor: "from-red-50 to-red-100",
              icon: <XCircle className="h-6 w-6 text-white" />,
            },
            precondition_failed: {
              label: t.statusPreconditionFailed,
              value: smsData?.meta?.status_summary?.precondition_failed || 0,
              color: "from-red-500 to-red-600",
              bgColor: "from-gray-50 to-gray-100",
              icon: <XCircle className="h-6 w-6 text-white" />,
            }
          }).map(([status, config]) => (
            <div
              key={status}
              className={`bg-gradient-to-br ${config.bgColor} rounded-xl p-6 shadow-lg border border-white/50 hover:shadow-xl transform hover:scale-105 transition-all duration-200`}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`p-3 rounded-xl bg-gradient-to-r ${config.color} shadow-lg`}
                >
                  {config.icon}
                </div>
                <TrendingUp className="h-5 w-5 text-gray-400" />
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">
                {config.label}
              </h3>
              <p className="text-3xl font-bold text-gray-900">
                {config.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-6 hover:shadow-xl transition-shadow duration-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                {/* Search functionality can be uncommented when needed */}
              </div>
            </div>
            
            {/* Sender Dropdown */}
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-2">
                <MessageCircle className="h-4 w-4 text-green-600" />
              </div>
              <select
                value={selectedSenderId}
                onChange={(e) => {
                  console.log(e.target.value, "selectedSenderId");
                  setSelectedSenderId(e.target.value);
                  setPage(1); // Reset page khi thay đổi sender
                }}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 mr-4 min-w-[200px]"
              >
                <option value="">{t.allSenders}</option>
                {senders?.results.map((sender) => (
                  <option key={sender.id} value={sender.id}>
                    {sender.phone_number} - {sender.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-2">
                <Filter className="h-4 w-4 text-blue-600" />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value as Sms["status"] | "all");
                  setPage(1); // Reset page khi thay đổi filter status
                }}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="all">{t.allStatuses}</option>
                <option value="pending">{t.statusPending}</option>
                <option value="sent">{t.statusSent}</option>
                <option value="failed">{t.statusFailed}</option>
                <option value="precondition_failed">{t.statusPreconditionFailed}</option>
              </select>
            </div>
          </div>
        </div>

        {/* SMS Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    {t.phoneNumber}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    {t.message}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    {t.status}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    {t.time}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    {t.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {smsData?.results?.map((sms: Sms) => (
                  <tr
                    key={sms.id}
                    className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-mono text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">
                          {sms.phone_number}
                        </span>
                        {sms.sender_phone && (
                          <span className="text-xs text-blue-600 mt-1 ml-1">
                            {t.sentFrom} {sms.sender_phone}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-900 line-clamp-2">
                        {sms.message.length > 50
                          ? `${sms.message.substring(0, 50)}...`
                          : sms.message}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {retryingIds.has(sms.id) ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent mr-3"></div>
                        ) : (
                          getStatusIcon(sms.status)
                        )}
                        <span className="ml-3">
                          {retryingIds.has(sms.id) ? (
                            // <span className="px-3 py-1 rounded-full text-xs font-medium border bg-blue-100 text-blue-800 border-blue-200">
                            //   {t.retrying}...
                            // </span>
                            <span></span>
                          ) : (
                            getStatusBadge(sms.status)
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-900">
                        {sms.sent_at  
                          ? formatDate(sms.sent_at)
                          : formatDate(sms.created_at)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {/* View Details Button */}
                        {/* <PermissionGuard apiPath="/api/v1/sms/:id" method="GET"> */}
                          <button
                            onClick={() => handleSelectSms(sms)}
                            className="group inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 shadow-md hover:shadow-lg"
                          >
                            <CheckCircle className="h-4 w-4 mr-1 group-hover:scale-110 transition-transform duration-200" />
                            {t.viewDetails}
                          </button>
                        {/* </PermissionGuard> */}

                        {/* Retry Button - Only show for failed or precondition_failed */}
                        {canRetry(sms.status) && (
                          <button
                            onClick={() => handleRetrySMS(sms.id)}
                            disabled={retryingIds.has(sms.id)}
                            className="group inline-flex items-center px-3 py-2 border border-orange-300 rounded-lg text-sm font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <RotateCcw className={`h-4 w-4 mr-1 transition-transform duration-200 ${
                              retryingIds.has(sms.id) ? 'animate-spin' : 'group-hover:scale-110'
                            }`} />
                            {retryingIds.has(sms.id) ? t.retrying : t.retry}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {smsData && smsData.results.length > 0 && smsData.meta.pages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  {t.showingResults} {(page - 1) * 10 + 1} {t.to} {Math.min(page * 10, smsData.meta.total)} {t.of}{" "}
                  {smsData.meta.total} {t.results}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t.previousPage}
                  </button>

                  {/* Smart pagination display */}
                  {(() => {
                    const currentPage = page;
                    const totalPages = smsData.meta.pages;
                    const pages = [];

                    if (totalPages <= 7) {
                      // Show all pages if 7 or fewer
                      for (let i = 1; i <= totalPages; i++) {
                        pages.push(i);
                      }
                    } else {
                      // Always show first page
                      pages.push(1);
                      
                      if (currentPage <= 3) {
                        // Near beginning: 1 2 3 4 ... last
                        pages.push(2, 3, 4);
                        if (totalPages > 5) {
                          pages.push('...');
                          pages.push(totalPages);
                        } else if (totalPages === 5) {
                          pages.push(5);
                        }
                      } else if (currentPage >= totalPages - 2) {
                        // Near end: 1 ... (last-3) (last-2) (last-1) last
                        pages.push('...');
                        for (let i = totalPages - 3; i <= totalPages; i++) {
                          if (i > 1) pages.push(i);
                        }
                      } else {
                        // Middle: 1 ... (current-1) current (current+1) ... last
                        pages.push('...');
                        pages.push(currentPage - 1, currentPage, currentPage + 1);
                        pages.push('...');
                        pages.push(totalPages);
                      }
                    }

                    return pages.map((pageNum, index) => (
                      pageNum === '...' ? (
                        <span key={`ellipsis-${index}`} className="px-3 py-2 text-gray-400">
                          ...
                        </span>
                      ) : (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum as number)}
                          className={`px-3 py-2 rounded-lg transition-all duration-200 ${
                            pageNum === currentPage
                              ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg"
                              : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      )
                    ));
                  })()}

                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page >= smsData.meta.pages}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t.nextPage}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    // </PermissionGuard>
  );
};
