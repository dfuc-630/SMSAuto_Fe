import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Upload,
  FileText,
  X,
  Download,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Phone,
  ChevronDown,
  ChevronUp,
  Settings,
  Users,
  MessageSquare,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { CreateCampaignDto, CreateCaimpaignType, Sender } from "../types";
import type { ProspectListItem } from "../types";
import { toast } from "react-toastify";
import campaignApi from "../apis/campaign.api";
import { useSettings } from "../contexts/SettingsContext";
import { useSender } from "../hooks/useSender";
import { normalizePhoneNumber } from "../utils/library";
import * as XLSX from 'xlsx';
import { useNavigate } from "react-router-dom";
import Papa from "papaparse";
import { phoneUploadTranslations } from "../config/phoneupload_i18n";
import { prospectslistTranslations, type ProspectsListTranslation } from "../config/prospectlist_i18n";
import ProspectModal from "../components/Campaign/ProspectModal";
import AllowCarrierModal from "../components/allowCarrierModal";
import { useProspectDetail } from "../hooks/useProspectDetail";
import { countSMS } from "../utils/helper"
const AVAILABLE_CARRIERS = ["Viettel", "Vinaphone", "Mobifone", "Vietnamobile", "Gmobile"];

const normalizeCarrierName = (carrier?: string | null) => {
  if (!carrier) return null;
  const trimmed = carrier.trim().toLowerCase();
  return AVAILABLE_CARRIERS.find((option) => option.toLowerCase() === trimmed) || null;
};

const getDefaultCarriersForSender = (sender: Sender): string[] => {
  const normalizedCarrier = normalizeCarrierName(sender?.carrier);

  if (sender.allow_internal && sender.allow_external) {
    return [...AVAILABLE_CARRIERS];
  }

  if (sender.allow_internal) {
    if (normalizedCarrier) {
      return [normalizedCarrier];
    }
    return [...AVAILABLE_CARRIERS];
  }

  if (sender.allow_external) {
    if (normalizedCarrier) {
      return AVAILABLE_CARRIERS.filter((carrier) => carrier !== normalizedCarrier);
    }
    return [...AVAILABLE_CARRIERS];
  }

  return [];
};
export default function PhoneUpload() {
  const { delayOptions, defaultDelay } = useSettings();
  const [selectedSenderId, setSelectedSenderId] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data: senders } = useSender({ current: 1, page_size: 100 }, true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [phoneCount, setPhoneCount] = useState<number>(0);
  const navigate = useNavigate();
  const [campaignData, setCampaignData] = useState<CreateCampaignDto>({
    name: "",
    message: "",
    delay_ms: defaultDelay,
  });
  const [createCampaignType, setCreateCampaignType] = useState<CreateCaimpaignType>(CreateCaimpaignType.STOP_WHEN_FAILED);
  const [scheduledTime, setScheduledTime] = useState("");
  const [sendNow, setSendNow] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isCreatingCampaigns, setIsCreatingCampaigns] = useState(false);
  const [isCarrierModalOpen, setIsCarrierModalOpen] = useState(false);
  const [isProspectModalOpen, setIsProspectModalOpen] = useState(false);
  const [selectedProspectList, setSelectedProspectList] = useState<ProspectListItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // State để lưu allowed_carrier cho từng sender: { senderId: ["Viettel", "Mobifone", ...] }
  const [allowCarrierBySender, setAllowCarrierBySender] = useState<Record<string, string[]>>({});
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = phoneUploadTranslations[language];
  const prospectsListT: ProspectsListTranslation = useMemo(
    () => prospectslistTranslations[language] ?? prospectslistTranslations.vi,
    [language],
  );

  // Fetch a single page (size 1) to obtain pagination metadata (total contacts)
  const { data: selectedProspectData } = useProspectDetail(
    selectedProspectList?.id ?? undefined,
    1,
    1,
  );

  const selectedProspectMeta = (selectedProspectData as any)?.pagination ?? (selectedProspectData as any)?.meta;
  const selectedProspectTotal = selectedProspectMeta?.total ?? selectedProspectMeta?.total_items ?? selectedProspectData?.result?.length ?? 0;

  const handleProspectSelect = (prospect: ProspectListItem) => {
    setSelectedProspectList(prospect);
    setSelectedFile(null);
    setPhoneCount(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success(t.prospectListSelectedToast.replace("{name}", prospect.name));
    setIsProspectModalOpen(false);
  };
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
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const allowedTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error(t.fileTypeError);
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error(t.fileSizeError);
      return;
    }

    setSelectedFile(file);
    setSelectedProspectList(null);
    setPhoneCount(0); // Reset phone count
    toast.success(`${t.fileSelected} ${file.name}`);
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target?.result;
      if (!data) return;
      if (file.type === "text/csv") {
        Papa.parse(data as string, {
          header: true,
          complete: (results) => {
            const rows = results.data as any[];
            const phones = rows
              .map((r) => r.phone)
              .filter((p) => p && p.toString().trim() !== "");
            setPhoneCount(phones.length);
            toast.info(t.phoneCount.replace('{count}', phones.length.toString()));
          }
        });
      } else {
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" }) as any[];
        const phones = jsonData
          .map((row) => row.phone || row.Phone || row.sdt || row.SDT)
          .filter((p) => p && p.toString().trim() !== "");
        setPhoneCount(phones.length);
        toast.info(t.phoneCount.replace('{count}', phones.length.toString()));
      }
    }
    if (file.type === "text/csv") {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isProspectMode = Boolean(selectedProspectList);
    const isFileMode = Boolean(selectedFile);

    if (!isFileMode && !isProspectMode) {
      toast.error(t.selectSourceError);
      return;
    }

    if (isFileMode && !selectedFile) {
      toast.error(t.selectFileError);
      return;
    }

    if (!campaignData.name.trim()) {
      toast.error(t.enterCampaignName);
      return;
    }

    if (!campaignData.message.trim()) {
      toast.error(t.enterMessage);
      return;
    }

    if (!sendNow && !scheduledTime) {
      toast.error(t.selectScheduleTime);
      return;
    }

    if (selectedSenderId.length === 0) {
      toast.error(t.selectSender);
      return;
    }

    // Kiểm tra mỗi sender đã chọn ít nhất 1 carrier
    const sendersWithNoCarrier = selectedSenderId.filter((id) => {
      const carriers = allowCarrierBySender[id] || [];
      return carriers.length === 0;
    });

    if (sendersWithNoCarrier.length > 0) {
      const senderPhones = sendersWithNoCarrier
        .map((id) => senders?.results.find((s) => s.id.toString() === id)?.phone_number)
        .filter(Boolean)
        .join(', ');
      toast.error(
        language === 'vi'
          ? `Vui lòng chọn ít nhất 1 nhà mạng cho: ${senderPhones}`
          : `Please select at least 1 carrier for: ${senderPhones}`,
      );
      return;
    }

    const stopWhenFailedFlag = createCampaignType === CreateCaimpaignType.STOP_WHEN_FAILED;
    const scheduledAt = !sendNow && scheduledTime ? new Date(scheduledTime).toISOString() : undefined;
    const statusValue = "pending";

    // Tạo campaigns cho từng sender được chọn
    const campaignPromises = selectedSenderId.map(async (senderId) => {
      const selectedSender = senders?.results.find((s) => s.id.toString() === senderId);
      if (!selectedSender) {
        return null;
      }

      const campaignName = selectedSenderId.length > 1
        ? `${campaignData.name} - ${selectedSender.phone_number}`
        : campaignData.name;

      const defaultCarriers = getDefaultCarriersForSender(selectedSender);
      const senderAllowCarrier = (allowCarrierBySender[senderId] && allowCarrierBySender[senderId].length > 0)
        ? allowCarrierBySender[senderId]
        : defaultCarriers;
      const normalizedSenderPhone = normalizePhoneNumber(selectedSender.phone_number);

      if (isProspectMode && selectedProspectList) {
        const payload: {
          name: string;
          sender_phone: string;
          status: string;
          delay_ms: number;
          message: string;
          stop_when_failed: boolean;
          continue_when_failed: boolean;
          allowed_carrier: string[];
          prospectlist_id: string;
          scheduled_at?: string;
        } = {
          name: campaignName,
          sender_phone: normalizedSenderPhone,
          status: statusValue,
          delay_ms: campaignData.delay_ms ?? defaultDelay,
          message: campaignData.message,
          stop_when_failed: stopWhenFailedFlag,
          continue_when_failed: !stopWhenFailedFlag,
          allowed_carrier: senderAllowCarrier,
          prospectlist_id: selectedProspectList.id,
        };

        if (scheduledAt) {
          payload.scheduled_at = scheduledAt;
        }

        return campaignApi.suggestProspect(payload);
      }

      if (!selectedFile) {
        return null;
      }

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("name", campaignName);
      formData.append("message", campaignData.message);
      formData.append("delay_ms", (campaignData.delay_ms ?? defaultDelay).toString());
      formData.append("allowed_carrier", JSON.stringify(senderAllowCarrier));
      formData.append("sender_phone", normalizedSenderPhone);
      formData.append("status", statusValue);
      formData.append("stop_when_failed", stopWhenFailedFlag.toString());
      formData.append("continue_when_failed", (!stopWhenFailedFlag).toString());

      if (scheduledAt) {
        formData.append("scheduled_at", scheduledAt);
      }

      return campaignApi.uploadCampaign(formData);
    });

    try {
      setIsCreatingCampaigns(true);
      // Thực hiện tất cả các campaign cùng lúc
      const results = await Promise.allSettled(campaignPromises.filter((p) => p !== null));

      const successCount = results.filter((result) => result.status === 'fulfilled').length;
      const failureCount = results.filter((result) => result.status === 'rejected').length;

      if (successCount > 0) {
        toast.success(
          selectedSenderId.length === 1
            ? t.campaignSuccess
            : t.campaignMultipleSuccess
              .replace('{success}', successCount.toString())
              .replace('{total}', selectedSenderId.length.toString()),
        );

        // Reset form sau khi thành công
        setSelectedFile(null);
        setSelectedProspectList(null);
        setPhoneCount(0);
        setCampaignData({
          name: "",
          message: "",
          delay_ms: defaultDelay,
        });
        setScheduledTime("");
        setSendNow(true);
        setSelectedSenderId([]);
        setAllowCarrierBySender({});
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        // Invalidate tất cả campaign queries để cập nhật danh sách
        queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      }

      if (failureCount > 0) {
        toast.error(t.campaignFailure.replace('{failure}', failureCount.toString()));
      }
      navigate('/campaigns');
    } catch (error) {
      toast.error(t.campaignError);
    } finally {
      setIsCreatingCampaigns(false);
    }
  };

  const downloadSample = () => {
    const csvContent = "phone\n0901234567\n0912345678\n0923456789";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_phone_numbers.csv";
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success(t.sampleDownloaded);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getDelayLabel = (delayMs: number) => {
    if (delayMs < 60000) return `${delayMs / 1000} ${t.seconds}`;
    return `${delayMs / 60000} ${t.minutes}`;
  };
  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
            <Upload className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              {t.createCampaign}
            </h2>
            <p className="text-gray-600">
              {t.uploadDescription}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Campaign Info */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t.campaignInfo}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.campaignNameLabel}
              </label>
              <input
                type="text"
                value={campaignData.name}
                onChange={(e) =>
                  setCampaignData({ ...campaignData, name: e.target.value })
                }
                placeholder={t.campaignNamePlaceholder}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                disabled={isCreatingCampaigns}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="inline h-4 w-4 mr-1" />
                {t.senderPhoneLabel}
              </label>
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  disabled={isCreatingCampaigns || senders?.results.length === 0}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-left flex items-center justify-between hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div>
                    {selectedSenderId.length === 0
                      ? t.selectSenderPhone
                      : `${t.selectedPhones} ${selectedSenderId.length} ${t.phoneNumbers}`
                    }
                  </div>
                  {isDropdownOpen ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </button>
                {isDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-[300px] overflow-y-auto">
                    {senders?.results.filter(sender => sender.is_active).length === 0 ? (
                      <div className="p-4 text-gray-500 text-sm text-center">
                        {t.noSenderAvailable}
                      </div>
                    ) : (
                      <div className="p-2 space-y-1">
                        {senders?.results
                          .filter(sender => sender.is_active) // chỉ lấy sender active
                          .map(sender => (
                            <label
                              key={sender.id}
                              className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedSenderId.includes(sender.id.toString())}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    const newSenderId = sender.id.toString();
                                    setSelectedSenderId([...selectedSenderId, newSenderId]);
                                    // Khởi tạo allowed_carrier mặc định cho sender mới
                                    if (!allowCarrierBySender[newSenderId]) {
                                      const defaultCarriers = getDefaultCarriersForSender(sender);
                                      setAllowCarrierBySender({
                                        ...allowCarrierBySender,
                                        [newSenderId]: defaultCarriers.length > 0 ? defaultCarriers : [...AVAILABLE_CARRIERS]
                                      });
                                    }
                                  } else {
                                    const removedSenderId = sender.id.toString();
                                    setSelectedSenderId(selectedSenderId.filter(id => id !== removedSenderId));
                                    // Xoá allowed_carrier của sender bị bỏ chọn
                                    const newAllowCarrier = { ...allowCarrierBySender };
                                    delete newAllowCarrier[removedSenderId];
                                    setAllowCarrierBySender(newAllowCarrier);
                                  }
                                }}
                                disabled={isCreatingCampaigns}
                                className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                              />
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {sender.phone_number}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {sender.name || t.unnamed} - {sender.carrier || t.unknownCarrier}
                                </div>
                              </div>
                            </label>
                          ))}

                        {selectedSenderId.length > 0 && (
                          <div className="border-t border-gray-200 mt-2 pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSenderId([]);
                                setAllowCarrierBySender({});
                              }}
                              disabled={isCreatingCampaigns}
                              className="w-full text-sm text-red-600 hover:text-red-800 disabled:opacity-50 p-2 text-center hover:bg-red-50 rounded"
                            >
                              {t.unselectAll}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {senders?.results.length === 0 && (
                <p className="text-xs text-red-500 mt-1">
                  {t.noSenderAdded}
                </p>
              )}

              {/* Button để mở modal cấu hình allowed carriers */}
              {selectedSenderId.length > 0 && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setIsCarrierModalOpen(true)}
                    disabled={isCreatingCampaigns}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Settings className="h-5 w-5" />
                    <span>
                      {language === 'vi' ? 'Cấu hình nhà mạng được phép' : 'Configure Allowed Carriers'}
                    </span>
                    <span className="px-2 py-1 bg-white/20 rounded-full text-sm">
                      {selectedSenderId.length} {language === 'vi' ? 'số' : 'number(s)'}
                    </span>
                  </button>

                  {/* Thông báo tách campaign nếu có nhiều sender */}
                  {selectedSenderId.length > 1 && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs text-blue-800 font-medium flex items-center">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {t.separateCampaigns.replace('{count}', selectedSenderId.length.toString())}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="inline h-4 w-4 mr-1" />
                {t.delayLabel}
              </label>
              <select
                value={campaignData.delay_ms}
                onChange={(e) =>
                  setCampaignData({
                    ...campaignData,
                    delay_ms: parseInt(e.target.value),
                  })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                disabled={isCreatingCampaigns}
              >
                {delayOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {t.delayDescription}{" "}
                {getDelayLabel(campaignData.delay_ms || defaultDelay)}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="inline h-4 w-4 mr-1" />
                {t.campaignTypeLabel}
              </label>
              <select
                value={createCampaignType}
                onChange={(e) => setCreateCampaignType(e.target.value as CreateCaimpaignType)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                disabled={isCreatingCampaigns}
              >
                <option value={CreateCaimpaignType.STOP_WHEN_FAILED}>
                  {t.stopWhenFailed}
                </option>
                <option value={CreateCaimpaignType.CONTINUE_WHEN_FAILED}>
                  {t.continueWhenFailed}
                </option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {createCampaignType === CreateCaimpaignType.STOP_WHEN_FAILED
                  ? t.stopWhenFailedDesc
                  : t.continueWhenFailedDesc}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.messageLabel}
            </label>
            <textarea
              value={campaignData.message}
              onChange={(e) =>
                setCampaignData({ ...campaignData, message: e.target.value })
              }
              placeholder={t.messagePlaceholder}
              rows={4}
              maxLength={2500}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 hover:border-gray-400"
              disabled={isCreatingCampaigns}
            />

            {/* Template Variables Guide */}
            <div className="mt-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg">
              <div className="flex items-center mb-2">
                <AlertCircle className="h-4 w-4 text-amber-600 mr-2" />
                <h5 className="font-medium text-amber-900">{t.templateVariables}</h5>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-amber-800">
                <div className="flex items-center">
                  <code className="bg-amber-100 px-2 py-1 rounded text-amber-900 font-mono text-xs mr-2">{"{name}"}</code>
                  <span>{t.nameVariable}</span>
                </div>
                <div className="flex items-center">
                  <code className="bg-amber-100 px-2 py-1 rounded text-amber-900 font-mono text-xs mr-2">{"{phone}"}</code>
                  <span>{t.phoneVariable}</span>
                </div>
                <div className="flex items-center">
                  <code className="bg-amber-100 px-2 py-1 rounded text-amber-900 font-mono text-xs mr-2">{"{fullname}"}</code>
                  <span>{t.fullnameVariable}</span>
                </div>
                <div className="flex items-center">
                  <code className="bg-amber-100 px-2 py-1 rounded text-amber-900 font-mono text-xs mr-2">{"{apartment_code}"}</code>
                  <span>{t.apartmentVariable}</span>
                </div>
              </div>
              <p className="text-xs text-amber-700 mt-2">
                {t.variableDescription}
              </p>
            </div>

            <div className="flex justify-between items-center text-xs mt-1">
              <div className="flex items-center gap-4">
                <span className="text-gray-500">{t.maxCharacters}</span>
                {campaignData.message.length > 0 && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 border border-blue-200 rounded">
                    <MessageSquare className="h-3 w-3 text-blue-600" />
                    <span className="text-blue-700 font-medium">
                      {t.smsCount}: {t.smsPerMessage.replace('{count}', countSMS(campaignData.message).toString())}
                    </span>
                  </div>
                )}
              </div>
              <span
                className={
                  campaignData.message.length > 2500
                    ? "text-red-500 font-medium"
                    : "text-gray-500"
                }
              >
                {campaignData.message.length}/2500
              </span>
            </div>
          </div>
        </div>

        {/* Schedule Settings */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-3">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t.scheduleSettings}
            </h3>
          </div>

          <div className="space-y-4">
            <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
              <input
                type="radio"
                checked={sendNow}
                onChange={() => setSendNow(true)}
                className="mr-3 text-blue-600 focus:ring-blue-500"
                disabled={isCreatingCampaigns}
              />
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span className="font-medium">{t.sendNow}</span>
              </div>
            </label>

            <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
              <input
                type="radio"
                checked={!sendNow}
                onChange={() => setSendNow(false)}
                className="mr-3 text-blue-600 focus:ring-blue-500"
                disabled={isCreatingCampaigns}
              />
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-blue-500 mr-2" />
                <span className="font-medium">{t.scheduleTime}</span>
              </div>
            </label>

            {!sendNow && (
              <div className="ml-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="inline h-4 w-4 mr-1" />
                  {t.scheduleLabel}
                </label>
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  disabled={isCreatingCampaigns}
                />
              </div>
            )}
          </div>
        </div>

        {/* File & Prospect Sources */}
        <div className="grid gap-6 lg:grid-cols-1">


          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center mb-6">
              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-purple-600">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{prospectsListT.selectListTitle}</h3>
                <p className="text-sm text-gray-500">{prospectsListT.selectListSubtitle}</p>
              </div>
            </div>

            <div
              className={`border-2 border-dashed rounded-xl p-8 transition-all duration-200 ${selectedProspectList
                ? "border-blue-400 bg-blue-50"
                : "border-gray-300 text-center hover:border-gray-400 hover:bg-gray-50"
                }`}
            >
              {selectedProspectList ? (
                <div className="space-y-4 text-left">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h4 className="text-xl font-semibold text-blue-900">{selectedProspectList.name}</h4>
                      {selectedProspectList.description ? (
                        <p className="mt-1 text-sm text-blue-800">{selectedProspectList.description}</p>
                      ) : null}
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                        ID: {selectedProspectList.id}
                      </p>
                      <p className="mt-1 text-sm text-blue-700">
                        {language === 'vi'
                          ? `Tổng liên hệ: ${selectedProspectTotal}`
                          : `Total contacts: ${selectedProspectTotal}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setIsProspectModalOpen(true)}
                        disabled={isCreatingCampaigns}
                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
                      >
                        {prospectsListT.select}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProspectList(null)}
                        disabled={isCreatingCampaigns}
                        className="inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {t.unselectAll}
                      </button>
                    </div>
                  </div>
                  <div className="rounded-lg border border-blue-200 bg-white/70 p-4 text-sm text-blue-700">
                    {t.selectedProspectListLabel.replace("{name}", selectedProspectList.name)}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-lg font-medium text-gray-900">{prospectsListT.selectListTitle}</h4>
                    <p className="text-sm text-gray-500">{prospectsListT.selectListSubtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsProspectModalOpen(true)}
                    disabled={isCreatingCampaigns}
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
                  >
                    {t.selectProspectListButton}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              setSelectedProspectList(null);
              setPhoneCount(0);
              setCampaignData({
                name: "",
                message: "",
                delay_ms: defaultDelay,
              });
              setScheduledTime("");
              setSendNow(true);
              setSelectedSenderId([]);
              setAllowCarrierBySender({});
              if (fileInputRef.current) {
                fileInputRef.current.value = "";
              }
            }}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 shadow-md hover:shadow-lg"
            disabled={isCreatingCampaigns}
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={
              isCreatingCampaigns ||
              !campaignData.name ||
              !campaignData.message ||
              selectedSenderId.length === 0 ||
              (!selectedFile && !selectedProspectList) ||
              (!sendNow && !scheduledTime)
            }
            className="group px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {isCreatingCampaigns ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                {t.creating} {selectedSenderId.length > 1 ? `${selectedSenderId.length} ` : ""}{t.creatingMultiple}
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform duration-200" />
                {t.createCampaignBtn}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Modal cấu hình allowed carriers */}
      <AllowCarrierModal
        isOpen={isCarrierModalOpen}
        onClose={() => setIsCarrierModalOpen(false)}
        senders={senders?.results || []}
        selectedSenderIds={selectedSenderId}
        allowCarrierBySender={allowCarrierBySender}
        onSave={(newConfig) => setAllowCarrierBySender(newConfig)}
        language={language}
      />
      <ProspectModal
        isOpen={isProspectModalOpen}
        onClose={() => setIsProspectModalOpen(false)}
        onSelect={handleProspectSelect}
        selectedProspectId={selectedProspectList?.id ?? null}
        language={language}
      />
    </div>
    // </PermissionGuard>
  );
};
