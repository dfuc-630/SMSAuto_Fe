/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit3, Phone, Settings, Trash2, User, AlertTriangle, Wallet, Package, Calendar, Smartphone, MessageSquare, ChevronDown, ChevronUp, Info, Clock, Eye } from "lucide-react";
import { EditSenderModal } from "../components/Sender/events/EditSenderModal";
import { DeleteConfirmModal } from "../components/Sender/events/DeleteConfirmModal";
import RenewConfirmModal from "../components/Sender/events/RenewConfirmModal";
import PermissionGuard from "../PermissionGuard/PermissionGuard";
import { useSender } from "../hooks/useSender";
import senderApi from "../apis/sender.api";
import campaignApi from "../apis/campaign.api";
import { toast } from "react-toastify";
import { Sender } from "../types";
import { Viettel_3N, MobiFone_S30P } from "../config/config";
import { getSenderText } from "../config/sender_i18n";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSimCard } from "@fortawesome/free-solid-svg-icons";
export default function SenderSelector() {
  const { data: senders, isLoading } = useSender({ current: 1, page_size: 10 }, true);
  const [editingSender, setEditingSender] = useState<any>(null);
  const [deletingSender, setDeletingSender] = useState<any>(null);
  const [renewingSender, setRenewingSender] = useState<any>(null);
  const [balanceData, setBalanceData] = useState<Record<string, {
    message: string;
    loading: boolean;
    error: string | null;
    cooldown: number;
    lastCheck?: Date;
    tkcBalance?: number;
    tkNoBalance?: number;
    hsd?: string;
  }>>({});

  const [packageData, setPackageData] = useState<Record<string, {
    promotion_package: string;
    promotion_date: string;
    promotion_external_sms: string;
    promotion_internal_sms: string;
    promotion_time: string;
    auto_renewal: boolean;
  }>>({});

  // State để quản lý việc expand/collapse package info cho từng sender
  const [expandedPackages, setExpandedPackages] = useState<Record<string, boolean>>({});

  // State để quản lý việc hiển thị các sender inactive
  const [showInactiveSenders, setShowInactiveSenders] = useState<boolean>(false);

  const [expiryTime, setExpiryTime] = useState<string>("23:59");
  const queryClient = useQueryClient();

  // Language state management similar to Dashboard
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });

  // Get translations for current language
  const t = getSenderText(language);

  // Listen for language changes from other components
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getCarrierColor = (carrier: string) => {
    const carrierLower = carrier?.toLowerCase() || '';
    if (carrierLower.includes('viettel')) {
      return {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200'
      };
    } else if (carrierLower.includes('mobifone') || carrierLower.includes('mobi')) {
      return {
        bg: 'bg-orange-100',
        text: 'text-orange-800',
        border: 'border-orange-200'
      };
    } else if (carrierLower.includes('vinaphone') || carrierLower.includes('vina')) {
      return {
        bg: 'bg-purple-100',
        text: 'text-purple-800',
        border: 'border-purple-200'
      };
    } else if (carrierLower.includes('vietnamobile')) {
      return {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200'
      };
    } else if (carrierLower.includes('gmobile')) {
      return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200'
      };
    } else {
      return {
        bg: 'bg-gray-100',
        text: 'text-gray-800',
        border: 'border-gray-200'
      };
    }
  };

  const getSenderTypeColor = (senderType: string) => {
    const typeLower = senderType?.toLowerCase() || '';
    if (typeLower.includes('dcom')) {
      return {
        bg: 'bg-cyan-100',
        text: 'text-cyan-800',
        border: 'border-cyan-200'
      };
    } else if (typeLower.includes('http') || typeLower.includes('https')) {
      return {
        bg: 'bg-indigo-100',
        text: 'text-indigo-800',
        border: 'border-indigo-200'
      };
    } else {
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-800',
        border: 'border-slate-200'
      };
    }
  };

  useEffect(() => {
    const loadBalanceData = () => {
      const stored = localStorage.getItem('sms_balance_last_check');
      if (stored) {
        try {
          const parsedData = JSON.parse(stored);
          const updatedBalanceData: typeof balanceData = {};

          Object.keys(parsedData).forEach(senderId => {
            updatedBalanceData[senderId] = {
              message: '',
              loading: false,
              error: null,
              cooldown: 0,
              lastCheck: parsedData[senderId].lastCheck ? new Date(parsedData[senderId].lastCheck) : undefined,
              tkcBalance: parsedData[senderId].tkcBalance,
              tkNoBalance: parsedData[senderId].tkNoBalance,
              hsd: undefined
            };
          });

          setBalanceData(updatedBalanceData);
        } catch (error) {
          console.error(t.console.errorLoadingBalance, error);
        }
      }
    };

    loadBalanceData();
  }, []);

  const saveLastCheckToStorage = (senderId: string, balanceInfo: {
    lastCheck: Date;
    tkcBalance?: number;
    tkNoBalance?: number;
  }) => {
    try {
      const stored = localStorage.getItem('sms_balance_last_check');
      const existingData = stored ? JSON.parse(stored) : {};
      existingData[senderId] = {
        lastCheck: balanceInfo.lastCheck.toISOString(),
        tkcBalance: balanceInfo.tkcBalance,
        tkNoBalance: balanceInfo.tkNoBalance
      };
      localStorage.setItem('sms_balance_last_check', JSON.stringify(existingData));
    } catch (error) {
      console.error(t.console.errorSavingLastCheck, error);
    }
  };


  const updateSenderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Sender> }) =>
      senderApi.updateSender(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["senders"] });
      setEditingSender(null);
    },
    onError: (error) => {
      console.error(t.console.failedToUpdateSender, error);
      alert(t.messages.updateSenderFailed);
    },
  });


  const deleteSenderMutation = useMutation({
    mutationFn: (id: string) => senderApi.deleteSender(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["senders"] });
      setDeletingSender(null);
      toast.success(t.messages.deleteSenderSuccess);
    },
    onError: (error) => {
      console.error(t.console.failedToDeleteSender, error);
      toast.error(t.messages.deleteSenderFailed);
    },
  });

  const handleUpdateSender = (id: string, data: Partial<Sender>) => {
    updateSenderMutation.mutate({ id, data });
  };

  const handleDeleteSender = (id: string) => {
    deleteSenderMutation.mutate(id);
  };

  const handleCheckBalance = (sender: any) => {
    const senderId = sender.id;
    const now = new Date();

    // Cập nhật trạng thái loading
    setBalanceData(prev => ({
      ...prev,
      [senderId]: {
        ...prev[senderId],
        loading: true,
        error: null,
        message: prev[senderId]?.message || '',
        cooldown: prev[senderId]?.cooldown || 0,
        lastCheck: prev[senderId]?.lastCheck,
        tkcBalance: prev[senderId]?.tkcBalance,
        tkNoBalance: prev[senderId]?.tkNoBalance,
        hsd: prev[senderId]?.hsd
      }
    }));

    campaignApi
      .checkBalance(sender.phone_number)
      .then((res) => {
        const responseData = res.data;
        const rawMessage = responseData?.data?.balance?.raw?.message || t.messages.noData;
        const tkcBalance = responseData?.data?.balance?.tkc_balance;
        const tkNoBalance = responseData?.data?.balance?.tk_no_balance;
        const hsd = responseData?.data?.balance?.hsd;
        // console.log('Balance check response:', responseData);
        // console.log(rawMessage);

        // Lưu chỉ lastCheck + số dư vào localStorage
        saveLastCheckToStorage(senderId, {
          lastCheck: now,
          tkcBalance,
          tkNoBalance
        });

        setBalanceData(prev => ({
          ...prev,
          [senderId]: {
            ...prev[senderId],
            message: rawMessage,
            loading: false,
            error: null,
            cooldown: 30,
            lastCheck: now,
            tkcBalance,
            tkNoBalance,
            hsd
          }
        }));

        // Xóa thông tin chi tiết sau 30 giây (chỉ giữ lại lastCheck + số dư)
        setTimeout(() => {
          setBalanceData(prev => ({
            ...prev,
            [senderId]: {
              ...prev[senderId],
              message: '',
              hsd: undefined
            }
          }));
        }, 30000);
      })
      .catch((error: string) => {
        console.error(t.console.balanceCheckError, error);
        saveLastCheckToStorage(senderId, {
          lastCheck: now,
          tkcBalance: undefined,
          tkNoBalance: undefined
        });
        setBalanceData(prev => ({
          ...prev,
          [senderId]: {
            ...prev[senderId],
            loading: false,
            error: t.messages.cannotGetBalance,
            cooldown: 30,
            lastCheck: now,
            tkcBalance: undefined,
            tkNoBalance: undefined,
            hsd: undefined
          }
        }));
      });
  };

  // Xử lý cooldown cho từng sender
  useEffect(() => {
    const intervals: Record<string, ReturnType<typeof setInterval>> = {};

    Object.keys(balanceData).forEach(senderId => {
      const data = balanceData[senderId];
      if (data.cooldown > 0) {
        intervals[senderId] = setInterval(() => {
          setBalanceData(prev => ({
            ...prev,
            [senderId]: {
              ...prev[senderId],
              cooldown: Math.max(0, prev[senderId].cooldown - 1)
            }
          }));
        }, 1000);
      }
    });

    return () => {
      Object.values(intervals).forEach(interval => clearInterval(interval));
    };
  }, [balanceData]);

  // Initialize package data khi có senders data
  useEffect(() => {
    if (senders?.results) {
      const initialPackageData: Record<string, any> = {};
      senders.results.forEach(sender => {
        if (!packageData[sender.id]) {
          initialPackageData[sender.id] = {
            promotion_package: sender.promotion_package || '',
            promotion_date: sender.promotion_date || '',
            promotion_external_sms: sender.promotion_external_sms?.toString() || '0',
            promotion_internal_sms: sender.promotion_internal_sms?.toString() || '0',
            promotion_time: sender.promotion_time || '23:59',
            auto_renewal: (sender as Sender).auto_renew || false,
          };
        }
      });
      if (Object.keys(initialPackageData).length > 0) {
        setPackageData(prev => ({ ...prev, ...initialPackageData }));
      }
    }
  }, [senders, packageData]);

  const handlePackageInputChange = (senderId: string, field: string, value: string) => {
    setPackageData(prev => ({
      ...prev,
      [senderId]: {
        ...prev[senderId],
        [field]: field === 'auto_renewal' ? value === 'true' : value
      }
    }));
  };

  // Handle auto renewal toggle
  const handleAutoRenewalToggle = (sender: Sender) => {
    const currentValue = packageData[sender.id]?.auto_renewal || false;

    if (!currentValue) {
      // Bật auto renewal - mở modal
      setRenewingSender(sender);
    } else {
      // Tắt auto renewal - cập nhật trực tiếp
      handlePackageInputChange(sender.id, 'auto_renewal', 'false');
      // Có thể gọi API để cập nhật ngay lập tức nếu cần
      updateSenderMutation.mutate({
        id: sender.id,
        data: { auto_renew: false }
      });
    }
  };

  // Mutation for renew confirmation
  const renewSenderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Sender> }) =>
      senderApi.updateSender(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["senders"] });
      setRenewingSender(null);
      toast.success('Cấu hình gia hạn tự động đã được lưu thành công!');
    },
    onError: (error) => {
      console.error('Failed to update sender renew config:', error);
      toast.error('Lỗi khi lưu cấu hình gia hạn tự động!');
    },
  });

  // Handle renew confirmation
  const handleRenewConfirm = (id: string, data: Partial<Sender>) => {
    // Cập nhật local state
    handlePackageInputChange(id, 'auto_renewal', 'true');
    // Gọi API để lưu
    renewSenderMutation.mutate({ id, data });
  };

  // Handle preset configuration selection
  const handlePresetConfig = (senderId: string, config: any) => {
    setPackageData(prev => ({
      ...prev,
      [senderId]: {
        ...prev[senderId],
        promotion_package: config.package_name,
        promotion_external_sms: config.external_sms,
        promotion_internal_sms: config.internal_sms
      }
    }));
    toast.success(`${t.messages.applyConfigSuccess} ${config.package_name}`);
  };

  // Get available preset configs based on carrier
  const getAvailablePresets = (carrier: string) => {
    const carrierLower = carrier?.toLowerCase() || '';
    const presets = [];

    if (carrierLower.includes('viettel')) {
      presets.push(Viettel_3N);
    }
    if (carrierLower.includes('mobifone') || carrierLower.includes('mobi')) {
      presets.push(MobiFone_S30P);
    }

    return presets;
  };

  // Toggle package expansion
  const togglePackageExpansion = (senderId: string) => {
    setExpandedPackages(prev => ({
      ...prev,
      [senderId]: !prev[senderId]
    }));
  };


  const getActivityDisplay = (sender: any) => {
    if (sender.is_active) {
      return {
        text: t.status.active,
        color: "text-green-600",
        bgColor: "bg-green-500",
      };
    } else {
      return {
        text: t.status.inactive,
        color: "text-red-600",
        bgColor: "bg-red-500",
      };
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="flex-1">
            <div className="h-5 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }
  if (senders?.results.length === 0) {
    return (
      <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
        <div className="flex items-center space-x-3">
          <Phone className="h-5 w-5 text-yellow-500" />
          <div className="text-yellow-700 font-medium">
            {t.messages.noPhoneAvailable}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-white" />
              <h3 className="text-white font-semibold">
                {t.header.title}
              </h3>
            </div>

            {/* Toggle Button for Inactive Senders */}
            <button
              onClick={() => setShowInactiveSenders(!showInactiveSenders)}
              className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all duration-200 text-white text-sm font-medium"
              title={showInactiveSenders ? (language === 'vi' ? 'Ẩn sender không hoạt động' : 'Hide inactive senders') : (language === 'vi' ? 'Hiển thị tất cả sender' : 'Show all senders')}
            >
              {showInactiveSenders ? (
                <>
                  <Eye className="h-4 w-4" />
                  <span>{language === 'vi' ? 'Ẩn không hoạt động' : 'Hide Inactive'}</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span>{language === 'vi' ? 'Hiển thị tất cả' : 'Show All'}</span>
                </>
              )}
            </button>
          </div>
        </div>
        {/* Sender List */}
        <div className="border-t border-gray-200 max-h-full overflow-y-auto space-y-4 p-4">
          {senders?.results
            .filter(sender => showInactiveSenders || sender.is_active)
            .map((sender) => {
              const activityDisplay = getActivityDisplay(sender);
              const isPackageExpanded = sender.is_active && expandedPackages[sender.id];

              return (
                <div
                  key={sender.id}
                  className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                >
                  {/* Header Section */}
                  <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                          <FontAwesomeIcon icon={faSimCard} className="h-5 w-5 text-white" />
                          {!sender.is_active && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                              <AlertTriangle className="h-2.5 w-2.5 text-white" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 text-lg">
                            {sender.name}
                          </div>
                          <div className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded-md">
                            {sender.phone_number} - {t.labels.description} {sender.description || t.labels.noDescription}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center space-x-2">
                        <PermissionGuard
                          apiPath="/api/v1/campaign/check-balance"
                          method="POST"
                        >
                          {/* <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!sender.is_active) return;
                              handleCheckBalance(sender);
                            }}
                            className={`p-2 rounded-lg transition-all duration-200 ${!sender.is_active || balanceData[sender.id]?.loading || balanceData[sender.id]?.cooldown > 0
                              ? 'text-gray-400 bg-gray-100 cursor-not-allowed opacity-60'
                              : 'text-yellow-600 hover:bg-yellow-100 hover:shadow-md'
                              }`}
                            title={
                              !sender.is_active
                                ? t.status.inactive
                                : balanceData[sender.id]?.loading
                                  ? t.labels.checking
                                  : balanceData[sender.id]?.cooldown > 0
                                    ? `${t.labels.wait} ${balanceData[sender.id]?.cooldown}${t.labels.seconds}`
                                    : t.labels.checkBalance
                            }
                            disabled={!sender.is_active || balanceData[sender.id]?.loading || balanceData[sender.id]?.cooldown > 0}
                          >
                            {balanceData[sender.id]?.loading ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                            ) : (
                              <Wallet className="h-4 w-4" />
                            )}
                          </button> */}
                        </PermissionGuard>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingSender(sender);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                          title={t.labels.edit}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingSender(sender);
                          }}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200"
                          title={t.labels.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-4 space-y-4">
                    {/* Status and Configuration Tags */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Activity Status */}
                      <div className="flex items-center space-x-2 bg-white border rounded-lg px-3 py-2">
                        <div
                          className={`w-2 h-2 rounded-full ${activityDisplay.bgColor}`}
                        ></div>
                        <span
                          className={`text-xs font-medium ${activityDisplay.color}`}
                        >
                          {activityDisplay.text}
                        </span>
                      </div>

                      {/* Network Type Display */}
                      {sender.allow_internal && (
                        <span className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium bg-sky-100 text-sky-800 border border-sky-200">
                          {t.networkType.internal}
                        </span>
                      )}
                      {sender.allow_external && (
                        <span className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {t.networkType.external}
                        </span>
                      )}
                      {!sender.allow_internal && !sender.allow_external && (
                        <span className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium bg-neutral-100 text-neutral-800 border border-neutral-200">
                          {t.networkType.notConfigured}
                        </span>
                      )}

                      {/* Carrier Display with Dynamic Colors */}
                      {(() => {
                        const carrierColors = getCarrierColor(sender.carrier || '');
                        return (
                          <span className={`inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium ${carrierColors.bg} ${carrierColors.text} border ${carrierColors.border}`}>
                            {sender.carrier || t.carrier.unknown}
                          </span>
                        );
                      })()}

                      {/* Sender Type Display with Dynamic Colors */}
                      {(() => {
                        const typeColors = getSenderTypeColor(sender.sender_type || '');
                        return (
                          <span className={`inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium ${typeColors.bg} ${typeColors.text} border ${typeColors.border}`}>
                            {sender.sender_type || t.senderType.unknown}
                          </span>
                        );
                      })()}

                      {/* IP Address */}
                      <span className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        {sender.ip_address}
                      </span>
                    </div>

                    {/* Balance Information - Chỉ hiển thị khi có message hoặc hsd (không lưu localStorage) */}
                    {(balanceData[sender.id]?.message || balanceData[sender.id]?.hsd) && (
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 space-y-3">
                        <div className="flex items-center space-x-2 mb-2">
                          <Wallet className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-semibold text-green-800">{t.balance.title}</span>
                        </div>

                        {/* Parsed Balance Information */}
                        {(balanceData[sender.id]?.tkcBalance !== undefined ||
                          balanceData[sender.id]?.tkNoBalance !== undefined ||
                          balanceData[sender.id]?.hsd) ? (
                          <div className="grid grid-cols-1 gap-2">
                            {balanceData[sender.id]?.tkcBalance !== undefined && (
                              <div className="flex justify-between items-center bg-white rounded-md px-3 py-2 border border-green-100">
                                <span className="text-xs font-medium text-gray-600">{t.staticTexts.mainAccount}</span>
                                <span className="text-sm font-bold text-green-600">
                                  {formatCurrency(balanceData[sender.id].tkcBalance!)}
                                </span>
                              </div>
                            )}
                            {balanceData[sender.id]?.tkNoBalance !== undefined && (
                              <div className="flex justify-between items-center bg-white rounded-md px-3 py-2 border border-blue-100">
                                <span className="text-xs font-medium text-gray-600">{t.staticTexts.debtAccount}</span>
                                <span className="text-sm font-bold text-blue-600">
                                  {formatCurrency(balanceData[sender.id].tkNoBalance!)}
                                </span>
                              </div>
                            )}
                            {balanceData[sender.id]?.hsd && (
                              <div className="flex justify-between items-center bg-white rounded-md px-3 py-2 border border-orange-100">
                                <span className="text-xs font-medium text-gray-600">{t.staticTexts.expiryDate}</span>
                                <span className="text-sm font-bold text-orange-600">
                                  {balanceData[sender.id].hsd}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex justify-between items-center bg-white rounded-md px-3 py-2 border border-gray-200">
                            <span className="text-xs font-medium text-gray-600">{t.balance.noInfo}</span>
                          </div>
                        )}

                        {/* Raw Message */}
                        {balanceData[sender.id]?.message && (
                          <div className="bg-white rounded-md px-3 py-2 border border-gray-200">
                            <div className="text-xs text-gray-600 mb-1 font-medium">{t.staticTexts.details}</div>
                            <div className="text-xs text-gray-800 whitespace-pre-line font-mono leading-relaxed">
                              {balanceData[sender.id].message}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Error Message */}
                    {balanceData[sender.id]?.error && (
                      <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span className="text-sm font-semibold text-red-800">{t.status.errorCheckingBalance}</span>
                        </div>
                        <div className="mt-2 text-sm text-red-700 font-medium">
                          {balanceData[sender.id].error}
                        </div>
                      </div>
                    )}

                    {/* Loading Status */}
                    {balanceData[sender.id]?.loading && (
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center space-x-3">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          <span className="text-sm font-medium text-blue-800">{t.status.loading}</span>
                        </div>
                      </div>
                    )}

                    {/* Cooldown Status */}
                    {balanceData[sender.id]?.cooldown > 0 && !balanceData[sender.id]?.loading && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                          <span className="text-xs text-gray-600">
                            {t.timing.waitPlease} <span className="font-semibold text-orange-600">{balanceData[sender.id].cooldown}{t.labels.seconds}</span> {t.timing.toCheckAgain}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Last Check Summary và Package Information trên cùng một hàng */}
                    <div className="flex gap-3">
                      {/* Last Check Summary - Hiển thị từ localStorage - 30% */}
                      <div className="flex-[0.3] bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                        {balanceData[sender.id]?.lastCheck ? (
                          <div className="space-y-1">
                            <span className="text-xs text-gray-600 font-medium block">
                              {t.balance.lastCheckLabel} {balanceData[sender.id].lastCheck?.toLocaleDateString('vi-VN')}
                            </span>
                            <div className="text-xs font-semibold text-gray-800">
                              {balanceData[sender.id]?.tkcBalance !== undefined && (
                                <span className="text-green-600 mr-2 block">
                                  {t.abbreviations.mainAccountShort} {formatCurrency(balanceData[sender.id].tkcBalance!)}
                                </span>
                              )}
                              {balanceData[sender.id]?.tkNoBalance !== undefined && (
                                <span className="text-blue-600 block">
                                  {t.abbreviations.debtAccountShort} {formatCurrency(balanceData[sender.id].tkNoBalance!)}
                                </span>
                              )}
                              {balanceData[sender.id]?.tkcBalance === undefined && balanceData[sender.id]?.tkNoBalance === undefined && (
                                <span className="text-gray-500">{t.balance.noInfo}</span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500 text-center py-2">
                            {t.balance.notCheckedYet}
                          </div>
                        )}
                      </div>

                      {/* Package Information Button - 70% */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          if (!sender.is_active) return;
                          togglePackageExpansion(sender.id);
                        }}
                        className={`flex-[0.7] border rounded-lg p-3 transition-all duration-200 focus:outline-none ${sender.is_active
                          ? 'bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1'
                          : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed opacity-60'
                          }`}
                        disabled={!sender.is_active}
                        title={sender.is_active ? t.package.title : t.status.inactive}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Package className={`h-4 w-4 ${sender.is_active ? 'text-indigo-600' : 'text-gray-400'}`} />
                            <span className={`text-sm font-semibold ${sender.is_active ? 'text-indigo-800' : 'text-gray-500'}`}>{t.package.title}</span>
                            {/* Quick preview of package info */}
                            {packageData[sender.id]?.promotion_package && (
                              <span className={`text-xs font-medium bg-white px-2 py-1 rounded-md ${sender.is_active ? 'text-indigo-600' : 'text-gray-400'}`}>
                                {packageData[sender.id].promotion_package}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            {/* Show summary info when collapsed */}
                            {!isPackageExpanded && (packageData[sender.id]?.promotion_external_sms || packageData[sender.id]?.promotion_internal_sms) && (
                              <div className={`flex items-center space-x-1 text-xs ${sender.is_active ? 'text-indigo-700' : 'text-gray-400'}`}>
                                <span className="bg-white px-1 py-0.5 rounded">
                                  {t.abbreviations.external} {packageData[sender.id]?.promotion_external_sms || '0'}
                                </span>
                                <span className="bg-white px-1 py-0.5 rounded">
                                  {t.abbreviations.internal} {packageData[sender.id]?.promotion_internal_sms || '0'}
                                </span>
                              </div>
                            )}
                            {isPackageExpanded ? (
                              <ChevronUp className="h-4 w-4 text-indigo-600" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-indigo-600" />
                            )}
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Package Information Inputs */}
                    <div>

                      {/* Expanded Content */}
                      {isPackageExpanded && (
                        <div className="mt-2 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4 border-t-0 rounded-t-none">
                          {/* Preset Configuration Buttons */}
                          {(() => {
                            const availablePresets = getAvailablePresets(sender.carrier || '');
                            if (availablePresets.length > 0) {
                              return (
                                <div className="mb-3 bg-white rounded-md p-2 border border-indigo-100">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-xs font-medium text-gray-600">{t.package.packagePlans}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {availablePresets.map((preset) => (
                                      <button
                                        key={preset.package_name}
                                        onClick={() => handlePresetConfig(sender.id, preset)}
                                        className="px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white text-xs font-medium rounded-md transition-all duration-200 shadow-sm hover:shadow-md"
                                        title={`${t.packageTooltips.applyPackage} ${preset.package_name}: ${preset.external_sms} ${t.packageTooltips.externalSMSCount}, ${preset.internal_sms} ${t.packageTooltips.internalSMSCount}`}
                                      >
                                        {preset.package_name}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })()}

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {/* Tên gói */}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                {t.package.name}
                              </label>
                              <input
                                type="text"
                                value={packageData[sender.id]?.promotion_package || ''}
                                onChange={(e) => handlePackageInputChange(sender.id, 'promotion_package', e.target.value)}
                                placeholder={t.package.enterPackageName}
                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              />
                            </div>

                            {/* Hạn sử dụng */}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                <Calendar className="inline h-3 w-3 mr-1" />
                                {t.package.expiryDate}
                              </label>
                              <input
                                type="date"
                                value={packageData[sender.id]?.promotion_date.split('T')[0] || ''}
                                onChange={(e) => handlePackageInputChange(sender.id, 'promotion_date', e.target.value)}
                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              />
                            </div>

                            {/* SMS Liên mạng */}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                <Smartphone className="inline h-3 w-3 mr-1" />
                                {t.package.externalSMS}
                              </label>
                              <input
                                type="number"
                                value={packageData[sender.id]?.promotion_external_sms || ''}
                                onChange={(e) => handlePackageInputChange(sender.id, 'promotion_external_sms', e.target.value)}
                                placeholder={t.placeholders.zero}
                                min="0"
                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              />
                            </div>

                            {/* SMS Nội mạng */}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                <MessageSquare className="inline h-3 w-3 mr-1" />
                                {t.package.internalSMS}
                              </label>
                              <input
                                type="number"
                                value={packageData[sender.id]?.promotion_internal_sms || ''}
                                onChange={(e) => handlePackageInputChange(sender.id, 'promotion_internal_sms', e.target.value)}
                                placeholder={t.placeholders.zero}
                                min="0"
                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              />
                            </div>
                            {/* Other */}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                <Info className="inline h-3 w-3 mr-1" />
                                {t.package.otherInfo}
                              </label>
                              <input
                                type="text"
                                onChange={(e) => handlePackageInputChange(sender.id, 'otherInfo', e.target.value)}
                                placeholder={t.placeholders.otherInfo}
                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              />
                            </div>
                            {/* {Time} */}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                <Clock className="inline h-3 w-3 mr-1" />
                                {t.package.time}
                              </label>
                              <input
                                type="time"
                                value={expiryTime}
                                onChange={(e) => setExpiryTime(e.target.value || "23:59")}
                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md 
                                          focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              />
                              <p className="text-[10px] text-gray-500 mt-1">
                                {t.package.timeZoneNote}
                              </p>
                            </div>
                            {/* Auto Renewal Toggle */}
                            <div className="flex flex-col space-y-2 mx-3">
                              <label className="text-xs font-medium text-gray-600">
                                {t.package.autoRenewal}
                              </label>
                              <div className="flex items-center space-x-3">
                                <button
                                  type="button"
                                  onClick={() => handleAutoRenewalToggle(sender)}
                                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${packageData[sender.id]?.auto_renewal
                                    ? 'bg-indigo-600'
                                    : 'bg-gray-200'
                                    }`}
                                >
                                  <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ease-in-out ${packageData[sender.id]?.auto_renewal
                                      ? 'translate-x-6'
                                      : 'translate-x-1'
                                      }`}
                                  />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Save Button */}
                          <div className="mt-3 flex justify-end">
                            <button
                              onClick={() => {
                                handleUpdateSender(sender.id, {
                                  ...sender,
                                  promotion_package: packageData[sender.id]?.promotion_package || null,
                                  promotion_date: packageData[sender.id]?.promotion_date || null,
                                  promotion_time: expiryTime || null,
                                  promotion_external_sms: parseInt(packageData[sender.id]?.promotion_external_sms) || 0,
                                  promotion_internal_sms: parseInt(packageData[sender.id]?.promotion_internal_sms) || 0,
                                  auto_renewal: packageData[sender.id]?.auto_renewal || false,
                                } as any)
                                toast.success(t.messages.savePackageInfoSuccess);
                              }}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md transition-colors duration-200"
                            >
                              {t.package.saveInfo}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Modals */}
      <EditSenderModal
        sender={editingSender}
        isOpen={!!editingSender}
        onClose={() => setEditingSender(null)}
        onUpdate={handleUpdateSender}
      />

      <DeleteConfirmModal
        sender={deletingSender}
        isOpen={!!deletingSender}
        onClose={() => setDeletingSender(null)}
        onConfirm={handleDeleteSender}
      />

      <RenewConfirmModal
        sender={renewingSender}
        isOpen={!!renewingSender}
        onClose={() => setRenewingSender(null)}
        onConfirm={handleRenewConfirm}
        isLoading={renewSenderMutation.isPending}
      />
    </div>
  );
};
