/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-case-declarations */
import { useState, useEffect } from "react";
import {
  Clock,
  TrendingUp,
  Activity,
  BarChart3,
  Phone,
  Send,
  Inbox,
  CheckCircle,
  XCircle,
  PieChart,
  Smartphone,
  Wifi,
  User,
  MessageCircle,
  Users,
} from "lucide-react";
import { useDashboard, useDashboardWeekly, useDashboardPhoneNumber} from "../hooks/useDashboard";
import { useSender } from "../hooks/useSender";
import {  Filter_date, Sender } from "../types";
import LoadingSpinner from "../components/LoadingSpinner";
import { dashboardTranslations } from "../config/dashboard_i18n";
import TableComponent from "../components/Dashboard/TableComponent";



export default function Dashboard() {
  const [selectedSender, setSelectedSender] = useState<Sender | null>(null);
  const {data: senders, isLoading: sendersLoading} = useSender({current: 1, page_size: 100}, true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<Filter_date>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = dashboardTranslations[language];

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

  const {data: dashboardList, error, isLoading: dashboardLoading} = useDashboard({phone_sender: selectedSender?.phone_number || "", filter: selectedTimeRange});
  const {data: dashboardListToday, isLoading: todayLoading} = useDashboard({phone_sender: selectedSender?.phone_number || "", filter: 'today'});
  const {data: dashboardListWeek, isLoading: weekLoading} = useDashboardWeekly({phone_sender: selectedSender?.phone_number});
  const {data: dashboardPhoneNumber, isLoading: phoneNumberLoading} = useDashboardPhoneNumber({phone_sender: selectedSender?.phone_number || "", current: currentPage, page_size: itemsPerPage, filter: selectedTimeRange});
  // Check if any data is loading
  const isLoading = sendersLoading || dashboardLoading || todayLoading || weekLoading || phoneNumberLoading;

  // Calculate pagination values for phone numbers
  const totalPhoneNumbers = dashboardPhoneNumber?.meta?.total || 0;
  const totalPages = Math.ceil(totalPhoneNumbers / itemsPerPage);
  const phoneNumbers = dashboardPhoneNumber?.results || [];
  console.log('phoneNumbers', phoneNumbers);
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset pagination when sender or time range changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSender, selectedTimeRange]);

  const stats = [
    {
      title: t.totalMessagesSent,
      value: dashboardList?.data.total_sms.toLocaleString() || '0',
      change: `+${dashboardListToday?.data.total_sms.toLocaleString() || '0'}`,
      changeLabel: t.todayLabel,
      icon: Send,
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-100",
    },
    {
      title: t.messagesReceived,
      value: dashboardList?.data.total_inbox.toLocaleString() || '0',
      change: `+${dashboardListToday?.data.total_inbox.toLocaleString() || '0'}`,
      changeLabel: t.todayLabel,
      icon: Inbox,
      color: "from-green-500 to-green-600",
      bgColor: "from-green-50 to-green-100",
    },
    {
      title: t.phoneNumbers,
      value: dashboardList?.data.total_contacts.toLocaleString() || '0',
      change: `${dashboardListToday?.data.total_contacts.toLocaleString() || '0'}`,
      changeLabel: t.todayLabel,
      icon: Phone,
      color: "from-orange-500 to-orange-600",
      bgColor: "from-orange-50 to-orange-100",
    },
    {
      title: t.successRate,
      value: `${dashboardList?.data.success_rate.toFixed(1)}${t.percent}`,
      change: `${dashboardList?.data.status_message.failed}`,
      changeLabel: t.failedLabel,
      icon: TrendingUp,
      color: "from-purple-500 to-purple-600",
      bgColor: "from-purple-50 to-purple-100",
    },
  ];

  // Show loading UI when data is being fetched
  if (isLoading) {
    return <LoadingSpinner variant="dashboard" message={t.loadingDashboardStats} />;
  }

  if (
    (error as any)?.status === 403 
  ) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-red-800 font-semibold">
                {t.noAccessTitle}
              </p>
              {/* <button
                onClick={() => refetch()}
                className="mt-2 text-red-600 hover:text-red-800 underline font-medium"
              >
                {t.tryAgain}
              </button> */}
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Selected Sender Info */}
      {selectedSender && (
        <div className="mb-6">
          <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-md">
                <Smartphone className="h-6 w-6 text-white" />
              </div>
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {t.statisticsFor} {selectedSender.name}
                </h3>
                {/* Activity Status */}
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    selectedSender.is_active
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {selectedSender.is_active
                    ? t.activeStatus
                    : t.inactiveStatus}
                </span>
              </div>
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Phone className="h-4 w-4" />
                  <span className="font-mono">
                    {selectedSender.phone_number}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Wifi
                    className={`h-4 w-4 ${
                      selectedSender.is_active
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  />
                  <span className="font-mono">{selectedSender.ip_address}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <User className="h-4 w-4" />
                  <span>{selectedSender.description || t.noDescription}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <BarChart3 className="h-6 w-6 text-white" />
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
                  ? `${t.pageDescriptionWithSender} ${selectedSender.phone_number}`
                  : t.pageDescription}
              </p>
            </div>
          </div>

          {/* Sender Selection and Time Range Filter */}
          <div className="flex items-center space-x-4">
            {/* Sender Selection Dropdown */}
            <div className="flex items-center">
              <label className="text-sm font-medium text-gray-700 mr-3">
                {t.senderLabel}
              </label>
              {sendersLoading ? (
                <div className="px-4 py-2 border border-gray-300 rounded-lg bg-white min-w-[200px] flex items-center space-x-2">
                  <LoadingSpinner variant="minimal" message="" />
                  <span className="text-gray-500 text-sm">{t.loading}</span>
                </div>
              ) : (
                <select
                  value={selectedSender?.id || ""}
                  onChange={(e) => {
                    const senderId = e.target.value;
                    if (senderId === "") {
                      setSelectedSender(null);
                    } else {
                      const sender = senders?.results?.find(s => s.id.toString() === senderId);
                      setSelectedSender(sender?.phone_number ? sender : null);
                    }
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white min-w-[200px]"
                >
                  <option value="">{t.allSenders}</option>
                  {senders?.results?.map((sender) => (
                    <option key={sender.id} value={sender.id}>
                      {sender.name} ({sender.phone_number})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Time Range Filter */}
            <div className="flex space-x-2">
              {[
                { key: "today", label: t.today },
                { key: "week", label: t.thisWeek },
                { key: "month", label: t.thisMonth },
                { key: "all", label: t.all },
              ].map((range) => (
                <button
                  key={range.key}
                  onClick={() => setSelectedTimeRange(range.key as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedTimeRange === range.key
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-300"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`bg-gradient-to-br ${stat.bgColor} rounded-xl p-6 shadow-lg border border-white/50 hover:shadow-xl transform hover:scale-105 transition-all duration-200`}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} shadow-lg`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="text-right">
                  {dashboardLoading || todayLoading ? (
                    <div className="space-y-2">
                      <div className="h-6 bg-white bg-opacity-60 rounded animate-pulse w-16"></div>
                      <div className="h-3 bg-white bg-opacity-40 rounded animate-pulse w-12"></div>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm font-semibold bg-white bg-opacity-80 text-gray-700 px-2 py-1 rounded-full">
                        {stat.change}
                      </span>
                      <p className="text-xs text-gray-600 mt-1">
                        {stat.changeLabel}
                      </p>
                    </>
                  )}
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">
                {stat.title}
              </h3>
              {dashboardLoading ? (
                <div className="h-8 bg-white bg-opacity-60 rounded animate-pulse w-20"></div>
              ) : (
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              )}
            </div>
          );
        })}
      </div>
      <TableComponent language={language} translations={t} />

      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
              <Users className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t.phoneNumbersTitle}
              {selectedSender && (
                <span className="text-sm font-normal text-gray-600 ml-2">
                  {t.relatedToSender} {selectedSender.phone_number})
                </span>
              )}
            </h3>
          </div>
          <div className="text-right">
            {phoneNumberLoading ? (
              <div className="text-sm text-gray-500">{t.loading}</div>
            ) : (
              <span className="text-sm text-gray-500">
                {t.showing} {dashboardPhoneNumber?.results?.length || 0} {t.ofTotal} {totalPhoneNumbers} {t.phoneNumbersUnit}
              </span>
            )}
          </div>
        </div>

        {phoneNumberLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((index) => (
              <div key={index} className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg animate-pulse">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-300 rounded-full mr-3"></div>
                  <div className="h-4 bg-gray-300 rounded w-32"></div>
                </div>
                <div className="flex space-x-4">
                  <div className="h-4 bg-gray-300 rounded w-12"></div>
                  <div className="h-4 bg-gray-300 rounded w-12"></div>
                  <div className="h-4 bg-gray-300 rounded w-12"></div>
                  <div className="h-4 bg-gray-300 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    {t.phoneNumberColumn}
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">
                    {t.sentMessagesColumn}
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">
                    {t.receivedMessagesColumn}
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">
                    {t.totalColumn}
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">
                    {t.lastActivityColumn}
                  </th>
                </tr>
              </thead>
              <tbody>
                {phoneNumbers.map((phoneData) => (
                  <tr
                    key={phoneData.conversation_id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center mr-3">
                          <Phone className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-mono font-medium text-gray-900">
                          {phoneData.conversation__sms_sender}
                        </span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                        {phoneData.out_bound_count}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
                        {phoneData.in_bound_count}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="font-bold text-gray-900">
                        {phoneData.total}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4 text-sm text-gray-600">
                      {phoneData.last_active}
                    </td>
                  </tr>
                ))}
                {phoneNumbers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">
                      {t.noPhoneNumberData}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && !phoneNumberLoading && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {t.page} {currentPage} {t.ofTotal} {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {t.previousButton}
              </button>

              <div className="flex space-x-1">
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
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                        currentPage === pageNum
                          ? "bg-blue-600 text-white"
                          : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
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
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {t.nextButton}
              </button>
            </div>
          </div>
        )}  
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Message Status Breakdown */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
              <PieChart className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t.messageStatusTitle}
            </h3>
            {dashboardLoading && (
              <div className="ml-auto">
                <LoadingSpinner variant="minimal" message="" />
              </div>
            )}
          </div>
          {dashboardLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((index) => (
                <div key={index} className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-lg bg-gray-200 animate-pulse mr-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="h-6 bg-gray-200 rounded w-16 animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-12 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {[
                {
                  label: t.sentSuccessfully,
                  count: dashboardList?.data.status_message.success || 0,
                  icon: CheckCircle,
                  color: "text-green-600",
                  bgColor: "bg-green-100",
                },
                {
                  label: t.failed,
                  count: dashboardList?.data.status_message.failed || 0,
                  icon: XCircle,
                  color: "text-red-600",
                  bgColor: "bg-red-100",
                },
                {
                  label: t.pending,
                  count: dashboardList?.data.status_message.pending || 0,
                  icon: Clock,
                  color: "text-yellow-600",
                  bgColor: "bg-yellow-100",
                },
              ].map((status, index) => {
                const StatusIcon = status.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${status.bgColor}`}
                      >
                        <StatusIcon className={`h-4 w-4 ${status.color}`} />
                      </div>
                      <span className="text-gray-900 font-medium">
                        {status.label}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-gray-900">
                        {status.count.toLocaleString()}
                      </span>
                      <p className="text-xs text-gray-500">
                        {dashboardList?.data.success_rate.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Daily Activity Chart */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center mr-3">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t.dailyActivityTitle}
            </h3>
            {weekLoading && (
              <div className="ml-auto">
                <LoadingSpinner variant="minimal" message="" />
              </div>
            )}
          </div>
          {weekLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6, 7].map((index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between">
                    <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 animate-pulse"></div>
                  <div className="flex justify-between">
                    <div className="h-3 bg-gray-100 rounded w-12 animate-pulse"></div>
                    <div className="h-3 bg-gray-100 rounded w-12 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {dashboardListWeek?.data.map((day, index) => {
                const percentage = (day.total / Math.max(...dashboardListWeek.data.map(d => d.total, 0), 1)) * 100;
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {new Date(day.date).toLocaleDateString("vi-VN", {
                          weekday: "short",
                          day: "2-digit",
                          month: "2-digit",
                        })}
                      </span>
                      <span className="text-gray-900 font-medium">
                        {day.total} {t.messagesLabel}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{t.sentLabel} {day.sent}</span>
                      <span>{t.receivedLabel} {day.received}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
