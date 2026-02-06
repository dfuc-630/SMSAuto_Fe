import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, Clock, Eye } from "lucide-react";
import { useSmsDetail } from "../hooks/useSms";
import { smsdetailTranslations } from "../config/smsdetail_i18n";
import { useEffect, useState } from "react";
export default function MessageDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: selectedSms, isLoading, error } = useSmsDetail(id || "");
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  })
  const t = smsdetailTranslations[language];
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

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "sent":
      case "delivered":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "failed":
        return <CheckCircle className="w-4 h-4 text-red-500" />;
      case "precondition_failed":
        return <CheckCircle className="w-4 h-4 text-orange-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: t.statusPending,
      sent: t.statusSent,
      failed: t.statusFailed,
      precondition_failed: t.statusPreconditionFailed,
    } as const;
    return labels[status as keyof typeof labels] || t.statusUnknown;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      sent: "bg-green-100 text-green-800 border-green-200",
      failed: "bg-red-100 text-red-800 border-red-200",
      precondition_failed: "bg-orange-100 text-orange-800 border-orange-200",
    } as const;

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles]}`}
      >
        {getStatusLabel(status)}
      </span>
    );
  };

  const handleBackToList = () => {
    navigate("/sms");
  };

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

  if (error || !selectedSms) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-red-800 font-semibold">
                {t.errorLoadingData}: {error?.message || t.smsNotFound}
              </p>
              <button
                onClick={handleBackToList}
                className="mt-2 text-red-600 hover:text-red-800 underline font-medium"
              >
                {t.backToList}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="mb-6">
          <button
            onClick={handleBackToList}
            className="group inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
            {t.backButton}
          </button>

          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <Eye className="h-6 w-6 text-white" />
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SMS Information */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-3">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t.smsInformation}
              </h3>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  {t.phoneNumber}
                </p>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-lg font-mono text-gray-900">
                    {selectedSms.phone_number}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  {t.messageContent}
                </p>
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                  <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">
                    {selectedSms.message}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  {t.status}
                </p>
                <div className="flex items-center">
                  {getStatusIcon(selectedSms.status)}
                  <span className="ml-3">
                    {getStatusBadge(selectedSms.status)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline & Details */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t.historyAndDetails}
              </h3>
            </div>

            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-500 mb-1">
                  {t.createdAt}
                </p>
                <p className="text-gray-900 font-medium">
                  {formatDate(selectedSms.created_at)}
                </p>
              </div>

              {selectedSms.sent_at && (
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-sm font-medium text-gray-500 mb-1">
                    {t.sentAt}
                  </p>
                  <p className="text-gray-900 font-medium">
                    {formatDate(selectedSms.sent_at)}
                  </p>
                </div>
              )}

              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm font-medium text-gray-500 mb-1">
                  {t.lastUpdated}
                </p>
                <p className="text-gray-900 font-medium">
                  {formatDate(selectedSms.updated_at)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
}