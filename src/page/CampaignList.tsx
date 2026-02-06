import  { useEffect, useState } from "react";
import {Trash2,Clock,Users,RefreshCw,Eye,X,CheckCircle,XCircle,AlertCircle,MessageCircle,BarChart3, Download} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Campaign, CampaignListConfig, CampaignStatusFilter, RetryCampaign} from "../types";
import { toast } from "react-toastify";
import campaignApi from "../apis/campaign.api";
import { useSender } from "../hooks/useSender";
import { useSms } from "../hooks/useSms";
import { useCampaign } from "../hooks/useCampaign";
import { formatDate, formatDelay } from "../utils/library";
import { normalizePhoneNumber } from "../utils/library";
import LoadingSpinner from "../components/LoadingSpinner";
import { campaignListTranslations } from "../config/campaignlist_i18n";
import CancelConfirmModal from "../components/cancelConfirmModal";
export default function CampaignList() {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null
  );
  const [smsPage, setSmsPage] = useState(1);
  const [enableQuery, setEnableQuery] = useState(true);
  const [selectedSenderId, setSelectedSenderId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<CampaignStatusFilter | "all">("all");
  const {data: senders} = useSender({current: 1, page_size: 100}, enableQuery);
  const [pagination, setPagination] = useState<CampaignListConfig>({
    current: 1,
    page_size: 10,
    sender_phone: "",
    status: undefined,
  });
  const queryClient = useQueryClient();
  const {data: campaignResponse, isPending,isSuccess,refetch,error} = useCampaign(pagination, enableQuery);
  const selectedSender = senders?.results.find(sender => sender.id.toString() === selectedSenderId);
  const {data: smsResponse, isPending: smsLoading,error: smsError} = useSms(
    {current: smsPage, page_size:10, campaign_id: selectedCampaignId || ""}
  );
  const[isLoading, setIsLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelCampaignId, setCancelCampaignId] = useState<string>("");
  const [cancelCampaignName, setCancelCampaignName] = useState<string>("");
  const smsData = smsResponse?.results || [];
  const failedSmsCount = smsData.filter((sms) => sms.status === "failed" || sms.status === "precondition_failed").length;
  const smsMeta = smsResponse?.meta;
  const campaigns = campaignResponse?.results || [];
  const meta = campaignResponse?.meta;
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = campaignListTranslations[language];
  const statusOptions: { value: CampaignStatusFilter | "all"; label: string }[] = [
    { value: "all", label: t.allStatuses },
    { value: "done", label: t.done },
    { value: "running", label: t.running },
    { value: "failed", label: t.failed },
  ];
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

  const handleSenderChange = (senderId: string) => {
    setSelectedSenderId(senderId);
    const sender = senders?.results.find(s => s.id.toString() === senderId);
    const normalizedSenderPhone = normalizePhoneNumber(sender?.phone_number || "") || "";
    setPagination((prev) => ({
      ...prev,
      current: 1,
      page_size: prev.page_size ?? 10,
      sender_phone: normalizedSenderPhone,
      status: statusFilter === "all" ? undefined : statusFilter,
    }));
  };

  const handleStatusChange = (value: CampaignStatusFilter | "all") => {
    setStatusFilter(value);
    setPagination((prev) => ({
      ...prev,
      current: 1,
      page_size: prev.page_size ?? 10,
      status: value === "all" ? undefined : value,
      sender_phone:
        selectedSender?.phone_number
          ? normalizePhoneNumber(selectedSender.phone_number) || ""
          : prev.sender_phone || "",
    }));
  };
  useEffect(() => {
    console.log("Pagination changed, refetching...", pagination);
    refetch();
  }, [pagination]); 
  useEffect(() => {
    if ((error as any)?.status === 403) {
      setEnableQuery(false);
    }
  }, [error]);

  // Mutation để xóa campaign
  const deleteMutation = useMutation({
    mutationFn: campaignApi.deleteCampaign,
    onSuccess: () => {
      toast.success(t.deleteSuccess);
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
    onError: (error: Error) => {
      toast.error(t.deleteError.replace('{error}', error.message));
    },
  });

  // Mutation để hủy campaign
  const cancelMutation = useMutation({
    mutationFn: campaignApi.cancelCampaign,
    onSuccess: () => {
      toast.success(t.cancelSuccess);
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      setShowCancelModal(false);
      setCancelCampaignId("");
      setCancelCampaignName("");
    },
    onError: (error: Error) => {
      toast.error(t.cancelError.replace('{error}', error.message));
    },
  });

  const handleDelete = async (campaign_id: string) => {
    if (!confirm(t.confirmDelete)) return;
    deleteMutation.mutate(campaign_id);
  };

  const handleCancelClick = (campaign: Campaign) => {
    setCancelCampaignId(campaign.id);
    setCancelCampaignName(campaign.name);
    setShowCancelModal(true);
  };

  const handleCancelConfirm = () => {
    cancelMutation.mutate(cancelCampaignId);
  };

  const handleCancelModalClose = () => {
    setShowCancelModal(false);
    setCancelCampaignId("");
    setCancelCampaignName("");
  };

  const handleRetry = async (campaign_id: string) => {
    if (failedSmsCount <= 1) {
      return;
    }
    if (!confirm(t.confirmRetry)) return;
    setIsLoading(true);
    try {
      const response = await campaignApi.retryCampaign(campaign_id);
      console.log(response);
      const res: RetryCampaign = response.data;
      if (response && response.status === 500) {
        toast.error(`${res.error}`);
      }
      toast.success(`${res.data.message}`);
      await queryClient.invalidateQueries({ queryKey: ["sms"] });
    } catch (error: any) {
      console.error("Retry campaign error:", error);
    } finally {
      setIsLoading(false);
      queryClient.invalidateQueries({ queryKey: ["campaigns", pagination] });
    }
  };
  const handleExport = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      const exportData = await campaignApi.exportCampaign(selectedCampaignId || "");
      
      // Add UTF-8 BOM to fix Vietnamese character encoding
      const BOM = '\uFEFF';
      const csvContent = await exportData.text();
      const blob = new Blob([BOM + csvContent], { 
        type: 'text/csv;charset=utf-8;' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `campaignlist_${new Date().toISOString().split('T')[0]}.csv`; 
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert(t.exportError);
    }
    return;
  };
  const handleViewSms = (campaign_id: string) => {
    console.log("Viewing SMS for campaign:", campaign_id);
    setSelectedCampaignId(campaign_id);
    setSmsPage(1);
    queryClient.invalidateQueries({ 
      queryKey: ["sms", {current: 1, page_size: 10, campaign_id: campaign_id}] 
    });
  };

  const handleCloseSmsModal = () => {
    setSelectedCampaignId(null);
    setSmsPage(1);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200 animate-pulse",
      running: "bg-green-100 text-green-800 border-green-200",
      done: "bg-blue-100 text-blue-800 border-blue-200",
      failed: "bg-red-100 text-red-800 border-red-200",
      sent: "bg-green-100 text-green-800 border-green-200",
      precondition_failed: "bg-red-100 text-red-800 border-red-200",
    };

    const labels = {
      pending: t.pending,
      running: t.running,
      done: t.done,
      failed: t.failed,
      sent: t.sent,
      timeout: t.timeout,
      precondition_failed: t.preconditionFailed,
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${
          styles[status as keyof typeof styles] ||
          "bg-gray-100 text-gray-800 border-gray-200"
        }`}
      >
        {labels[status as keyof typeof labels] || status}
        {status === 'pending' && (
          <span className="ml-1 inline-flex">
            <span className="w-1 h-1 bg-yellow-600 rounded-full animate-bounce"></span>
            <span className="w-1 h-1 bg-yellow-600 rounded-full animate-bounce ml-0.5" style={{animationDelay: '0.1s'}}></span>
            <span className="w-1 h-1 bg-yellow-600 rounded-full animate-bounce ml-0.5" style={{animationDelay: '0.2s'}}></span>
          </span>
        )}
      </span>
    );
  };

  const getSmsStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "timeout":
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case "precondition_failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  // Generate unique background color for each phone number
  const getPhoneColorClass = (phoneNumber: string) => {
    const colors = [
      'bg-blue-100 text-blue-800 border-blue-200',
      'bg-green-100 text-green-800 border-green-200',
      'bg-purple-100 text-purple-800 border-purple-200',
      'bg-orange-100 text-orange-800 border-orange-200',
      'bg-pink-100 text-pink-800 border-pink-200',
      'bg-indigo-100 text-indigo-800 border-indigo-200',
      'bg-yellow-100 text-yellow-800 border-yellow-200',
      'bg-teal-100 text-teal-800 border-teal-200',
      'bg-cyan-100 text-cyan-800 border-cyan-200',
    ];
    
    // Simple hash function to generate consistent index for phone number
    let hash = 0;
    for (let i = 0; i < phoneNumber.length; i++) {
      const char = phoneNumber.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, current: newPage }));
  };

  const handleSmsPageChange = (newPage: number) => {
    setSmsPage(newPage);
  };

  // console.log(error);

  if ((error as any)?.status === 403) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-red-800 font-semibold">
                {t.errorLoading.replace('{error}', error?.message || t.noPermission)}
              </p>
              <button
                onClick={() => {
                  setEnableQuery(true);
                  refetch();
                }}
                className="mt-2 text-red-600 hover:text-red-800 underline font-medium"
              >
                {t.retry}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {t.pageTitle}
                  {selectedSender && (
                    <span className="text-lg font-normal text-gray-600 ml-2">
                      - {selectedSender.phone_number}
                    </span>
                  )}
                </h2>
                <p className="text-gray-600">
                  {selectedSender 
                    ? t.pageDescriptionWithSender.replace('{phoneNumber}', selectedSender.phone_number)
                    : t.pageDescription
                  }
                  {meta && t.campaignCount.replace('{count}', meta.total.toString())}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              {/* Sender Selection Dropdown */}
              <select
                value={selectedSenderId}
                onChange={(e) => handleSenderChange(e.target.value)}
                className="px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-md"
              >
                <option value="">{t.allPhoneNumbers}</option>
                {senders?.results.map((sender) => (
                  <option key={sender.id} value={sender.id}>
                    {sender.name} ({sender.phone_number})
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => handleStatusChange(e.target.value as CampaignStatusFilter | "all")}
                className="px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-md"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => refetch()}
                disabled={isPending}
                className="group flex items-center px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-5 w-5 mr-2 group-hover:rotate-180 transition-transform duration-300 ${
                    isPending ? "animate-spin" : ""
                  }`}
                />
                <span className="font-medium">{t.refresh}</span>
              </button>
            </div>
          </div>
        </div>

        {isPending ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
              <span className="text-gray-600 font-medium">
                {t.loadingCampaigns}
              </span>
            </div>
          </div>
        ) : isSuccess && campaigns.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {t.noCampaigns}
            </h3>
            <p className="text-gray-600 mb-6">
              {t.createFirstCampaign}
            </p>
          </div>
        ) : (
          <>
            {/* Campaign Table */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-200">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.campaignName}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.phoneSender}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.status}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.phoneNumber}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.createdTime}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.delay}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.campaignType}
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        {t.actions}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {campaigns
                    .filter((campaign: Campaign) => campaign.id)
                    .map((campaign: Campaign) => (
                      <tr
                        key={campaign.id}
                        className={`hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all duration-200 ${
                          campaign.status === 'pending' ? 'bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-400' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {campaign.name}
                            </h3>
                            <div className="text-sm text-gray-600 mt-1 max-w-52 truncate">
                              {campaign.message}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center text-sm text-gray-600">
                              <span className={`font-mono text-sm font-medium px-3 py-1 rounded-lg border ${getPhoneColorClass(campaign.sender_phone)}`}>
                                {campaign.sender_phone}
                              </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(campaign.status)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center text-sm text-gray-600">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-2">
                              <Users className="h-4 w-4 text-blue-600" />
                            </div>
                            <span className="font-medium">
                              {t.phoneCount.replace('{count}', campaign.phone_numbers.length.toString())}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-4 w-4 mr-2 text-gray-400" />
                            {formatDate(
                              campaign.scheduled_at ?? campaign.created_at ?? campaign.updated_at ?? campaign.created_at
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-sm font-medium">
                            {formatDelay(campaign.delay_ms)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                            campaign.stop_when_failed
                              ? 'bg-orange-100 text-orange-800 border-orange-200'
                              : campaign.continue_when_failed
                              ? 'bg-yellow-100 text-white-800 border-yellow-200'
                              : 'bg-gray-100 text-gray-800 border-gray-200'
                          }`}>
                            {campaign.stop_when_failed 
                              ? t.stopWhenFailed 
                              : campaign.continue_when_failed 
                              ? t.continueWhenFailed 
                              : '-'
                            }
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            {/* Show loading spinner for pending campaigns */}
                            {campaign.status === 'pending' && (
                              <div 
                                className="flex items-center mr-3 px-2 py-1 bg-blue-50 rounded-lg border border-blue-200"
                                title={t.campaignProcessingTooltip}
                              >
                                <LoadingSpinner variant="inline" message={t.processing} />
                              </div>
                            )}
                              <button
                                onClick={() => handleViewSms(campaign.id)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 hover:scale-110"
                                title={t.viewDetails}
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            {/* </PermissionGuard> */}
                              <button
                                onClick={() => handleDelete(campaign.id)}
                                disabled={deleteMutation.isPending || campaign.status === 'pending' || campaign.status === 'running'}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                                title={(campaign.status === 'pending' || campaign.status === 'running') ? t.cannotDeletePending : t.deleteCampaign}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                                                          
                              {/* Cancel button - only show for running or pending campaigns and not cancelled */}
                              {(campaign.status === 'running' || campaign.status === 'pending') && !campaign.cancelled && (
                                <button
                                  onClick={() => handleCancelClick(campaign)}
                                  disabled={cancelMutation.isPending}
                                  className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                                  title={t.cancelCampaign}
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              )}
                              {/* Show cancelled badge if campaign is cancelled */}
                              {campaign.cancelled && (
                                <span className="px-3 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-800 border-gray-200">
                                  {t.cancelled}
                                </span>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {meta && meta.pages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(meta.current - 1)}
                    disabled={meta.current <= 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t.previous}
                  </button>

                  {/* Smart pagination display */}
                  {(() => {
                    const currentPage = meta.current;
                    const totalPages = meta.pages;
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

                    return pages.map((page, index) => (
                      page === '...' ? (
                        <span key={`ellipsis-${index}`} className="px-3 py-2 text-gray-400">
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page as number)}
                          className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                            page === currentPage
                              ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg"
                              : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    ));
                  })()}

                  <button
                    onClick={() => handlePageChange(meta.current + 1)}
                    disabled={meta.current >= meta.pages}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t.next}
                  </button>
                </div>
              </div>
            )}

            {/* Summary */}
            {isSuccess && meta && (
              <div className="text-center text-sm text-gray-500 mt-4">
                {t.showingCampaigns
                  .replace('{start}', ((meta.current - 1) * (meta.page_size || 10) + 1).toString())
                  .replace('{end}', Math.min(meta.current * (meta.page_size || 10), meta.total).toString())
                  .replace('{total}', meta.total.toString())}
              </div>
            )}
          </>
        )}

        {/* SMS Detail Modal */}
        {selectedCampaignId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                    <BarChart3 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {t.smsDetailTitle}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {smsMeta && t.smsCount.replace('{count}', smsMeta.total.toString())}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseSmsModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                {smsLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
                      <span className="text-gray-600 font-medium">
                        {t.loadingSms}
                      </span>
                    </div>
                  </div>
                ) : smsError ? (
                  <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-lg p-4">
                    <p className="text-red-700">
                      {t.smsLoadError.replace('{error}', (smsError as Error).message)}
                    </p>
                  </div>
                ) : smsData.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageCircle className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600">
                      {t.noSmsInCampaign}
                    </p>
                  </div>
                ) : (
                  <>
                    {smsMeta && (
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                        {(() => {
                          const statusCounts = smsData.reduce((acc, sms) => {
                            acc[sms.status] = (acc[sms.status] || 0) + 1;
                            return acc;
                          }, {} as Record<string, number>);

                          return Object.entries({
                            pending: {
                              label: t.pendingSms,
                              color: "from-yellow-500 to-yellow-600",
                            },
                            sent: {
                              label: t.sentSms,
                              color: "from-green-500 to-green-600",
                            },
                            failed: {
                              label: t.failedSms,
                              color: "from-red-500 to-red-600",
                            },
                            precondition_failed: {
                              label: t.preconditionFailed,
                              color: "from-orange-500 to-orange-600",
                            },
                            total: {
                              label: t.totalSms,
                              color: "from-blue-500 to-blue-600",
                            },
                          }).map(([status, config]) => (
                            <div
                              key={status}
                              className="bg-white rounded-lg p-4 shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div
                                  className={`p-2 rounded-lg bg-gradient-to-r ${config.color}`}
                                >
                                  {status === "total" ? (
                                    <Users className="h-4 w-4 text-white" />
                                  ) : (
                                    getSmsStatusIcon(status)
                                  )}
                                </div>
                              </div>
                              <h4 className="text-sm font-medium text-gray-600">
                                {config.label}
                              </h4>
                              <p className="text-xl font-bold text-gray-900">
                                {status === "total"
                                  ? smsMeta.total
                                  : statusCounts[status] || 0}
                              </p>
                            </div>
                          ));
                        })()}
                      </div>
                    )}
                    <div className="mb-4 flex justify-end gap-3">
                      {failedSmsCount > 1 && selectedCampaignId && (
                        <button
                          onClick={() => handleRetry(selectedCampaignId)}
                          disabled={isLoading}
                          className="flex items-center px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title={t.retryFailedTooltip}
                        >
                          {isLoading ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          ) : (
                            <RefreshCw className="h-4 w-4 mr-2" />
                          )}
                          {isLoading ? t.runningBtn : t.retryBtn}
                        </button>
                      )}
                      <button
                        onClick={handleExport}
                        disabled={!selectedCampaignId || campaigns.find(c => c.id === selectedCampaignId)?.status === 'running'}
                        className="group flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {t.export}
                      </button>
                    </div>
                    {/* SMS Table */}
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-lg">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                            <tr>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t.phoneNumber}
                              </th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t.apartmentCode}
                              </th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t.message}
                              </th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t.status}
                              </th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t.sentTime}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {smsData.map((sms) => (
                              <tr
                                key={sms.id}
                                className={`hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all duration-200 ${
                                  sms.status === 'pending' ? 'bg-gradient-to-r from-orange-50 to-orange-100 border-l-4 border-orange-400' : ''
                                }`}
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center space-x-2">
                                    <span className="font-mono text-sm text-gray-900 bg-gray-100 px-2 py-1 rounded">
                                      {sms.phone_number}
                                    </span>
                                    {/* Show loading spinner for pending SMS */}
                                    {sms.status === 'pending' && (
                                      <div className="flex items-center px-2 py-1 bg-orange-50 rounded-lg border border-orange-200">
                                        <LoadingSpinner variant="inline" message={t.sending} />
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="font-mono text-sm text-gray-900 bg-gray-100 px-2 py-1 rounded">
                                    {sms.apartment_code || "-"}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="max-w-xs">
                                    <p className="text-sm text-gray-900 truncate">
                                      {sms.message}
                                    </p>
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center">
                                    {getSmsStatusIcon(sms.status)}
                                    <span className="ml-2">
                                      {getStatusBadge(sms.status)}
                                    </span>
                                    {/* Additional loading indicator for pending status */}
                                    {sms.status === 'pending' && (
                                      <div className="ml-2 flex items-center">
                                        <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                                        <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse ml-1" style={{animationDelay: '0.2s'}}></div>
                                        <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse ml-1" style={{animationDelay: '0.4s'}}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="text-sm text-gray-900">
                                    {sms.sent_at ? formatDate(sms.sent_at) : (
                                      sms.status === 'pending' ? (
                                        <span className="text-orange-600 font-medium animate-pulse">
                                          {t.processingStatus}
                                        </span>
                                      ) : "-"
                                    )}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* SMS Pagination */}
                    {smsMeta && smsMeta.pages > 1 && (
                      <div className="flex justify-center mt-6">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() =>
                              handleSmsPageChange(smsMeta.current - 1)
                            }
                            disabled={smsMeta.current <= 1}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                          >
                            {t.previous}
                          </button>

                          {/* Smart pagination display for SMS */}
                          {(() => {
                            const currentPage = smsMeta.current;
                            const totalPages = smsMeta.pages;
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

                            return pages.map((page, index) => (
                              page === '...' ? (
                                <span key={`sms-ellipsis-${index}`} className="px-3 py-2 text-gray-400">
                                  ...
                                </span>
                              ) : (
                                <button
                                  key={page}
                                  onClick={() => handleSmsPageChange(page as number)}
                                  className={`px-3 py-2 rounded-lg transition-all duration-200 ${
                                    page === currentPage
                                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg"
                                      : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                                  }`}
                                >
                                  {page}
                                </button>
                              )
                            ));
                          })()}

                          <button
                            onClick={() =>
                              handleSmsPageChange(smsMeta.current + 1)
                            }
                            disabled={smsMeta.current >= smsMeta.pages}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                          >
                            {t.next}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SMS Summary */}
                    {smsMeta && (
                      <div className="text-center text-sm text-gray-500 mt-4">
                        {t.showingSms
                          .replace('{start}', ((smsMeta.current - 1) * (smsMeta.page_size || 10) + 1).toString())
                          .replace('{end}', Math.min(smsMeta.current * (smsMeta.page_size || 10), smsMeta.total).toString())
                          .replace('{total}', smsMeta.total.toString())}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        <CancelConfirmModal
          isOpen={showCancelModal}
          onClose={handleCancelModalClose}
          onConfirm={handleCancelConfirm}
          campaignName={cancelCampaignName}
          isLoading={cancelMutation.isPending}
          translations={{
            cancelCampaign: t.cancelCampaign,
            cancelConfirmTitle: t.cancelConfirmTitle,
            cancelConfirmMessage: t.cancelConfirmMessage,
            cancel: t.cancel,
            confirmCancel: t.confirmCancel,
            canceling: t.canceling,
          }}
        />
      </div>
    // </PermissionGuard>
  );
};