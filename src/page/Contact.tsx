//Quản lý danh bạ
import  { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Search,
  Filter,
  Upload,
  Download,
  Plus,
  Edit3,
  Trash2,
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  AlertCircle,
  Building2,
  Phone,
  User,
  Save
} from "lucide-react";
import { ContactAPI } from "../apis/contact.api";
import prospectlistApi from "../apis/prospectlist.api";
import type {
  ContactSearchConfig,
  ContactCreateRequest,
  ContactUpdateRequest,
  ProspectListCreateRequest,
  ProspectFilterSaveRequest,
} from "../types";
import { formatProspectListIds } from "../utils/prospectList";
import { useApiError } from "../hooks/useApiError";
import { Customer, CustomerFilters } from "../types";
import { toast } from "react-toastify";
import { useContact } from "../hooks/useContact";
import { SearchableDropdown } from "../components/Contact/SearchableDropdown";
import ProspectSaveModal from "../components/Contact/ProspectSaveModal";
import ProspectSaveFilterModal from "../components/Contact/ProspectSaveFilterModal";
import { formatDate, formatPhoneNumber} from "../utils/library";
import { contactTranslations } from "../config/contact_i18n";
export default function Contact() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { handleError } = useApiError();
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
  const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = contactTranslations[language];


  const [searchConfig, setSearchConfig] = useState<ContactSearchConfig>({
    current: 1,
    page_size: 10,
  });
  const [loading, setLoading] = useState(false);
  const [tempFilters, setTempFilters] = useState<CustomerFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);
  const [selectedCustomerDetails, setSelectedCustomerDetails] = useState<Record<string, Customer>>({});
  const [showProspectSaveModal, setShowProspectSaveModal] = useState(false);
  const [showProspectFilterModal, setShowProspectFilterModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone_number: "",
    floor: "",
    building: "",
    house_address: "",
  });
  const [editCustomer, setEditCustomer] = useState({
    name: "",
    phone_number: "",
    floor: "",
    building: "",
    house_address: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const headerCheckboxRef = useRef<HTMLInputElement>(null);
  
  
  const { data: contactsData, isLoading} = useContact(searchConfig, true);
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
  const createContactMutation = useMutation({
    mutationFn: (data: ContactCreateRequest) => ContactAPI.createContact(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      setShowAddModal(false);
      setNewCustomer({
        name: "",
        phone_number: "",
        floor: "",
        building: "",
        house_address: "",
      });
    },
    onError: (error: any) => {
      console.error('Create contact error:', error);
      toast.error(t.phoneExists, error);
      handleError(error);
    },
  });

  const updateContactMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ContactUpdateRequest }) => 
      ContactAPI.updateContact(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      setShowEditModal(false);
      setEditingCustomer(null);
      setEditCustomer({
        name: "",
        phone_number: "",
        floor: "",
        building: "",
        house_address: "",
      });
    },
    onError: (error) => {
      console.error('Update contact error:', error);
      handleError(error);
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: (id: string) => ContactAPI.deleteContact(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      if (!id) {
        return;
      }
      setSelectedCustomerIds((prev) => prev.filter((selectedId) => selectedId !== id));
      setSelectedCustomerDetails((prev) => {
        if (!prev[id]) {
          return prev;
        }
        const nextDetails = { ...prev };
        delete nextDetails[id];
        return nextDetails;
      });
    },
    onError: (error) => {
      console.error('Delete contact error:', error);
      handleError(error);
    },
  });

  const importContactsMutation = useMutation({
    mutationFn: async (file: File) => {
      const response = await ContactAPI.importContacts(file);
      setLoading(true);
      return response;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      setLoading(false);
      setShowImportModal(false);
      setSelectedFile(null);
      toast.success(data?.data?.message || t.importSuccess);
    },
    onError: (error) => {
      console.error('Import contacts error:', error);
      setLoading(false);
      handleError(error);
      toast.error(t.wrongFileFormat);
    },
    
  });

  const prospectSaveMutation = useMutation({
    mutationFn: (payload: ProspectListCreateRequest) => prospectlistApi.prospectlist_create(payload),
    onSuccess: ({ data }) => {
      toast.success(data?.message || t.prospectSaveSuccess);
      setShowProspectSaveModal(false);
      setSelectedCustomerIds([]);
      setSelectedCustomerDetails({});
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const prospectFilterSaveMutation = useMutation({
    mutationFn: (payload: ProspectFilterSaveRequest) => ContactAPI.save_prospect_filter(payload),
    onSuccess: () => {
      toast.success(t.saveFilterSuccess);
      setShowProspectFilterModal(false);
      queryClient.invalidateQueries({ queryKey: ["prospect-lists"] });
      navigate("/prospects");
    },
    onError: (error) => {
      handleError(error);
      toast.error(t.saveFilterError);
    },
  });

  // Convert API data to UI format
  const contacts = contactsData?.results || [];
  const meta = {
    current: contactsData?.meta?.current || 1,
    pageSize: contactsData?.meta?.page_size || 10,
    total: contactsData?.meta?.total || 0,
    pages: Math.ceil((contactsData?.meta?.total || 0) / (contactsData?.meta?.page_size || 10)),
    total_building: contactsData?.meta?.total_building || 0,
    total_house: contactsData?.meta?.total_house || 0,
    total_phone: contactsData?.meta?.total_phone || 0,
  };

  // Helper functions
  const getCarrierDisplay = (carrier: string) => {
    return carrier || t.unknownCarrier;
  };

  const customers: Customer[] = contacts.map(contact => {
    return {
      id: contact.id,
      name: contact.name,
      phone_number: contact.phone,
      floor: contact.floor,
      building: contact.building,
      house_address: contact.house_address,
      carrier: contact.carrier as any, // Use carrier from BE directly
      created_at: contact.created_at,
      updated_at: contact.updated_at,
    };
  });

  // Apply local filters
  const filteredCustomers = customers;
  const displayedCustomers = filteredCustomers.length > 0 ? filteredCustomers : customers;
  const allCurrentPageSelected =
    displayedCustomers.length > 0 &&
    displayedCustomers.every((customer) => selectedCustomerIds.includes(customer.id));
  const selectedCustomersList = selectedCustomerIds
    .map((id) => selectedCustomerDetails[id])
    .filter((customer): customer is Customer => Boolean(customer));

  // Carrier options - Match với dữ liệu BE trả về
  const carrierOptions = [
    { value: "", label: t.allCarriers },
    { value: "Viettel", label: "Viettel" },
    { value: "VinaPhone", label: "VinaPhone" },
    { value: "MobiFone", label: "MobiFone" },
    { value: "Vietnamobile", label: "Vietnamobile" },
    { value: "Gmobile", label: "Gmobile" },
  ];

  // Event handlers
  const handlePhoneSearch = (phoneSearch: string) => {
    const cleanedPhone = phoneSearch.replace(/\s+/g, ""); // xóa tất cả khoảng trắng
    setTempFilters(prev => ({ ...prev, phone_search: cleanedPhone }));
  };


  const handleTempFilterChange = (key: keyof CustomerFilters, value: string) => {
    setTempFilters(prev => ({ ...prev, [key]: value || undefined }));
  };

  const handleToggleCustomer = (customer: Customer) => {
    setSelectedCustomerIds((prev) => {
      const alreadySelected = prev.includes(customer.id);

      setSelectedCustomerDetails((prevDetails) => {
        if (alreadySelected) {
          if (!prevDetails[customer.id]) {
            return prevDetails;
          }
          const nextDetails = { ...prevDetails };
          delete nextDetails[customer.id];
          return nextDetails;
        }

        return {
          ...prevDetails,
          [customer.id]: customer,
        };
      });

      if (alreadySelected) {
        return prev.filter((id) => id !== customer.id);
      }

      return [...prev, customer.id];
    });
  };

  // Select/deselect visible page; retention of IDs lets selection persist across server-side pagination.
  const handleToggleAllCustomers = () => {
    const currentPageIds = displayedCustomers.map((customer) => customer.id);
    const allSelected =
      currentPageIds.length > 0 && currentPageIds.every((id) => selectedCustomerIds.includes(id));

    if (allSelected) {
      setSelectedCustomerIds((prev) => prev.filter((id) => !currentPageIds.includes(id)));
      setSelectedCustomerDetails((prevDetails) => {
        const nextDetails = { ...prevDetails };
        currentPageIds.forEach((id) => {
          delete nextDetails[id];
        });
        return nextDetails;
      });
      return;
    }

    setSelectedCustomerIds((prev) => {
      const nextSelection = new Set(prev);
      currentPageIds.forEach((id) => nextSelection.add(id));
      return Array.from(nextSelection);
    });

    setSelectedCustomerDetails((prevDetails) => {
      const nextDetails = { ...prevDetails };
      displayedCustomers.forEach((customer) => {
        nextDetails[customer.id] = customer;
      });
      return nextDetails;
    });
  };

  const handleOpenProspectSaveModal = () => {
    if (selectedCustomerIds.length === 0) {
      toast.info(t.noSelectedContacts);
      return;
    }
    setShowProspectSaveModal(true);
  };

  const handleOpenProspectFilterModal = () => {
    setShowProspectFilterModal(true);
  };

  const handleProspectSave = ({
    name,
    description,
  }: {
    name: string;
    description?: string;
  }) => {
    if (selectedCustomerIds.length === 0) {
      toast.info(t.noSelectedContacts);
      return;
    }

    const payload: ProspectListCreateRequest = {
      name,
      list_id: formatProspectListIds(selectedCustomerIds),
    };

    if (description) {
      payload.description = description;
    }

    prospectSaveMutation.mutate(payload);
  };

  const handleProspectFilterSave = ({
    name,
    description,
  }: {
    name: string;
    description?: string;
  }) => {
    const payload: ProspectFilterSaveRequest = {
      name,
      phone: tempFilters.phone_search?.trim() || "",
      carrier: tempFilters.carrier?.trim() || "",
      floor: tempFilters.floor?.trim() || "",
      building: tempFilters.building?.trim() || "",
      house_address: tempFilters.house_address?.trim() || "",
    };

    if (description && description.trim().length > 0) {
      payload.description = description.trim();
    }

    prospectFilterSaveMutation.mutate(payload);
  };

  const handleRemoveSelectedCustomer = (customerId: string) => {
    setSelectedCustomerIds((prev) => prev.filter((id) => id !== customerId));
    setSelectedCustomerDetails((prevDetails) => {
      if (!prevDetails[customerId]) {
        return prevDetails;
      }
      const nextDetails = { ...prevDetails };
      delete nextDetails[customerId];
      return nextDetails;
    });
  };

  useEffect(() => {
    if (!headerCheckboxRef.current) return;

    const currentPageIds = displayedCustomers.map((customer) => customer.id);
    const selectedOnPage = currentPageIds.filter((id) => selectedCustomerIds.includes(id)).length;

    headerCheckboxRef.current.indeterminate =
      selectedOnPage > 0 && selectedOnPage < currentPageIds.length;
  }, [displayedCustomers, selectedCustomerIds]);

  useEffect(() => {
    const missingCustomers = displayedCustomers.filter(
      (customer) => selectedCustomerIds.includes(customer.id) && !selectedCustomerDetails[customer.id]
    );

    if (missingCustomers.length === 0) {
      return;
    }

    setSelectedCustomerDetails((prevDetails) => {
      const nextDetails = { ...prevDetails };
      missingCustomers.forEach((customer) => {
        nextDetails[customer.id] = customer;
      });
      return nextDetails;
    });
  }, [displayedCustomers, selectedCustomerDetails, selectedCustomerIds]);

  const applyFilters = () => {
    // Update search config to trigger API call with filters
    setSearchConfig(prev => ({
      ...prev,
      current: 1, // Reset to first page
      name: tempFilters.phone_search ? undefined : undefined, 
      phone: tempFilters.phone_search,
      floor: tempFilters.floor,
      building: tempFilters.building,
      house_address: tempFilters.house_address,
      carrier: tempFilters.carrier, // Use carrier filter
    }));
    console.log("Applied filters:", tempFilters);
    console.log("Updated searchConfig:", {
      current: 1,
      page_size: 10,
      phone: tempFilters.phone_search,
      floor: tempFilters.floor,
      building: tempFilters.building,
      house_address: tempFilters.house_address,
      carrier: tempFilters.carrier,
    });
  };

  const clearFilters = () => {
    setTempFilters({});
    setSearchConfig(prev => ({
      current: 1,
      page_size: prev.page_size,
    }));
  };

  const handlePageChange = (page: number) => {
    setSearchConfig(prev => ({ ...prev, current: page }));
  };

  const handleImport = () => {
    if (!selectedFile) return;
    setLoading(true);
    importContactsMutation.mutate(selectedFile);
  };

  const handleExport = async () => {
    try {
      const exportConfig: ContactSearchConfig = {
        current: 1,
        page_size: 10000,
        ...(searchConfig.phone && { phone: searchConfig.phone }),
        ...(searchConfig.floor && { floor: searchConfig.floor }),
        ...(searchConfig.building && { building: searchConfig.building }),
        ...(searchConfig.house_address && { house_address: searchConfig.house_address }),
        ...(searchConfig.carrier && { carrier: searchConfig.carrier }),
      };

      // console.log('Fetching all contacts for export with config:', exportConfig);
      const exportData = await ContactAPI.exportContacts(exportConfig);
      const url = window.URL.createObjectURL(exportData);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contacts_${new Date().toISOString().split('T')[0]}.csv`; 
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert(t.exportError);
    }
  };  
  const handleAddCustomer = () => {
    const contactData: ContactCreateRequest = {
      name: newCustomer.name,
      phone: newCustomer.phone_number,
      floor: newCustomer.floor,
      building: newCustomer.building,
      house_address: newCustomer.house_address,
    };
    
    createContactMutation.mutate(contactData);
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setEditCustomer({
      name: customer.name,
      phone_number: customer.phone_number,
      floor: customer.floor,
      building: customer.building,
      house_address: customer.house_address || "",
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editingCustomer) return;
    
    const updateData: ContactUpdateRequest = {
      name: editCustomer.name,
      phone: editCustomer.phone_number,
      floor: editCustomer.floor,
      building: editCustomer.building,
      house_address: editCustomer.house_address,
    };
    
    updateContactMutation.mutate({
      id: editingCustomer.id,
      data: updateData,
    });
  };

  const handleDeleteCustomer = (id: string) => {
    if (confirm(t.deleteConfirm)) {
      deleteContactMutation.mutate(id);
    }
  };

const downloadSampleFile = () => {
  // Sample data based on your requirements
  const sampleData = [
    [t.apartmentCode, t.contactPerson, t.phoneAbbr],
    ["B0306", "Nguyễn Trần Hải", "0903406239"],
    ["B0308", "Nguyễn Nguyệt Minh", "0968632986"],
    ["B0405", "Nguyễn Thị Phương Thảo", "0383803886"],
    ["B0501", "Đặng Văn Tình", "0903406111"],
    ["B0502", "Hoàng Xuân Học", "0968369836"],
    ["B0503", "Nguyễn Thị NGọc Lan", "0904779899"],
    ["B0504", "Lưu Quang Hùng", "0913222219"],
    ["B0505", "Nguyễn Thế Lâm", "0913222219"],
    ["B0506", "Nguyễn Phương Ngọc", "0904666610"],
    ["B0507", "Nguyễn Vui", "0913510473"],
    ["B0508", "Trần Thu Hà", "0987932668"],
  ];

  // Convert to CSV format
  const csvContent = sampleData.map(row => row.join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sample_contacts.csv";
  a.click();
  window.URL.revokeObjectURL(url);
  toast.success(t.downloadedSample);
};
if (isLoading) {
  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          {/* Spinning loader */}
          <div className="relative">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-pulse"></div>
          </div>
          
          {/* Loading text */}
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              {t.loadingContacts}
            </h3>
            <p className="text-sm text-gray-500">
              {t.pleaseWait}
            </p>
          </div>
          
          {/* Animated dots */}
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </div>
    </div>
  )
}
  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {t.contactManagement}
              </h2>
              <p className="text-gray-600">
                {t.contactDescription}
              </p>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => {
                setShowImportModal(true)
                console.log("Import button clicked", showProspectSaveModal);
              }}
              className="group flex items-center px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Upload className="h-4 w-4 mr-2" />
              {t.import}
            </button>
            <button
              onClick={handleExport}
              className="group hidden flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Download className="h-4 w-4 mr-2" />
              {t.export}
            </button>
            <button
              type="button"
              onClick={handleOpenProspectSaveModal}
              className={`group flex items-center px-6 py-2 bg-gradient-to-r from-orange-400 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl ${
                selectedCustomerIds.length === 0 ? "opacity-70" : ""
              }`}
            >
              <Save className="h-4 w-4 mr-2" />
              {t.save}
              {selectedCustomersList.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">
                  {selectedCustomersList.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="group flex items-center px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Plus className="h-4 w-4 mr-2" />
              {t.addNew}
            </button>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
          <div className="flex items-center space-x-4">
            {/* Phone Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={t.searchByPhone}
                value={tempFilters.phone_search || ""}
                onChange={(e) => handlePhoneSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center px-4 py-2 border rounded-lg transition-all duration-200 ${
                showFilters
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Filter className="h-4 w-4 mr-2" />
              {t.filter}
            </button>

            {/* Apply Filters Button */}
            <button
              onClick={applyFilters}
              className="flex items-center px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {t.apply}
            </button>

            {/* Refresh */}
            {/* <button
              onClick={() => console.log("Refreshing...")}
              disabled={isLoading}
              className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button> */}
          </div>

          {/* Filter Options */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.houseNumber}
                  </label>
                  <input
                    type="text"
                    value={tempFilters.house_address || ""}
                    onChange={(e) => handleTempFilterChange("house_address", e.target.value)}
                    placeholder={t.enterHouseNumber}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.floor}
                  </label>
                  <input
                    type="text"
                    value={tempFilters.floor || ""}
                    onChange={(e) => handleTempFilterChange("floor", e.target.value)}
                    placeholder={t.enterFloor}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.building}
                  </label>
                  <input
                    type="text"
                    value={tempFilters.building || ""}
                    onChange={(e) => handleTempFilterChange("building", e.target.value)}
                    placeholder={t.enterBuilding}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.carrier}
                  </label>
                  <SearchableDropdown
                    options={carrierOptions}
                    value={tempFilters.carrier || ""}
                    onChange={(value) => handleTempFilterChange("carrier", value)}
                    placeholder={t.selectCarrier}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-3">
                                
                <button
                  className="px-4 py-2 bg-orange-500 text-gray-200 rounded-lg hover:bg-orange-800 transition-all duration-200"
                  onClick={handleOpenProspectFilterModal}
                >
                  {t.saveProspectListButton}
                </button>
                <button
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all duration-200"
                  onClick={clearFilters}
                >
                  {t.clearFilters}
                </button>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Stats Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{meta.total}</div>
              <div className="text-sm text-gray-500">{t.totalCustomers}</div>
            </div>
          </div>
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-3">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {meta.total_building}
              </div>
              <div className="text-sm text-gray-500">{t.apartments}</div>
            </div>
          </div>
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
              <Phone className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{meta.total_phone}</div>
              <div className="text-sm text-gray-500">{t.phoneNumbers}</div>
            </div>
          </div>
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center mr-3">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">{t.page} {meta.current}/{meta.pages}</div>
              <div className="text-sm text-gray-500">{t.display} {customers.length}</div>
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
                  <input
                    ref={headerCheckboxRef}
                    type="checkbox"
                    onChange={handleToggleAllCustomers}
                    checked={allCurrentPageSelected}
                    disabled={displayedCustomers.length === 0}
                    className="w-4 h-4 mt-2 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.customer}
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.phoneNumber}
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.floor}
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.building}
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.houseNumber}
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.carrier}
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  {t.createdDate}
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                  {t.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {displayedCustomers.map((customer) => {
                return (
                  <tr
                    key={customer.id}
                    className="hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedCustomerIds.includes(customer.id)}
                        onChange={() => handleToggleCustomer(customer)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </td>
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
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(customer.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleEditCustomer(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                          title={t.edit}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCustomer(customer.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200"
                          title={t.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                {t.showing} {(meta.current - 1) * meta.pageSize + 1} - {Math.min(meta.current * meta.pageSize, meta.total)} {t.of} {meta.total} {t.customers}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(meta.current - 1)}
                  disabled={meta.current === 1}
                  className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  {t.previous}
                </button>

                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, meta.pages) }, (_, i) => {
                    let pageNum;
                    if (meta.pages <= 5) {
                      pageNum = i + 1;
                    } else if (meta.current <= 3) {
                      pageNum = i + 1;
                    } else if (meta.current >= meta.pages - 2) {
                      pageNum = meta.pages - 4 + i;
                    } else {
                      pageNum = meta.current - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                          meta.current === pageNum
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
                  onClick={() => handlePageChange(meta.current + 1)}
                  disabled={meta.current === meta.pages}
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

      {/* Add/Edit Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {t.addNewCustomer}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingCustomer(null);
                  setNewCustomer({ name: "", phone_number: "", floor: "", building: "", house_address: "" });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.customerName}
                </label>
                <input
                  type="text"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={t.enterCustomerName}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.phoneNumber}
                </label>
                <input
                  type="text"
                  value={newCustomer.phone_number}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, phone_number: e.target.value }))}
                  placeholder={t.enterPhoneNumber}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.buildingLabel}
                  </label>
                  <input
                    type="text"
                    value={newCustomer.building}
                    onChange={(e) =>
                      setNewCustomer((prev) => ({ ...prev, building: e.target.value }))
                    }
                    placeholder={t.enterBuildingName}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.floorLabel}
                  </label>
                  <input
                    type="text"
                    value={newCustomer.floor}
                    onChange={(e) => setNewCustomer(prev => ({ ...prev, floor: e.target.value }))}
                    placeholder={t.enterFloorNumber}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.houseAddressLabel}
                  </label>
                  <input
                    type="text"
                    value={newCustomer.house_address}
                    onChange={(e) => setNewCustomer(prev => ({ ...prev, house_address: e.target.value }))}
                    placeholder={t.enterHouseAddress}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  // setEditingCustomer(null);
                  setNewCustomer({ name: "", phone_number: "", floor: "", building: "", house_address: "" });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {t.cancel}
              </button>
              <button
                onClick={ handleAddCustomer}
                disabled={!newCustomer.name || !newCustomer.phone_number || !newCustomer.floor || !newCustomer.building || !newCustomer.house_address}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t.addNew}
              </button>
            </div>
          </div>
        </div>
      )}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {t.editCustomer}
              </h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCustomer(null);
                  setNewCustomer({ name: "", phone_number: "", floor: "", building: "", house_address: "" });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.customerName}
                </label>
                <input
                  type="text"
                  value={editCustomer.name}
                  onChange={(e) => setEditCustomer(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={t.enterCustomerName}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.phoneNumber}
                </label>
                <input
                  type="text"
                  value={editCustomer.phone_number}
                  onChange={(e) => setEditCustomer(prev => ({ ...prev, phone_number: e.target.value }))}
                  placeholder={t.enterPhoneNumber}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tòa nhà
                  </label>
                  <select
                    value={editCustomer.building}
                    onChange={(e) => setEditCustomer(prev => ({ ...prev, building: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Chọn tòa</option>
                    <option value="A">Tòa A</option>
                    <option value="B">Tòa B</option>
                    <option value="C">Tòa C</option>
                    <option value="D">Tòa D</option>
                  </select>
                </div> */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.buildingLabel}
                  </label>
                  <input
                    type="text"
                    value={editCustomer.building}
                    onChange={(e) =>
                      setEditCustomer((prev) => ({ ...prev, building: e.target.value }))
                    }
                    placeholder={t.enterBuildingName}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.floorLabel}
                  </label>
                  <input
                    type="text"
                    value={editCustomer.floor}
                    onChange={(e) => setEditCustomer(prev => ({ ...prev, floor: e.target.value }))}
                    placeholder={t.enterFloorNumber}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.houseAddressLabel}
                  </label>
                  <input
                    type="text"
                    value={editCustomer.house_address}
                    onChange={(e) => setEditCustomer(prev => ({ ...prev, house_address: e.target.value }))}
                    placeholder={t.enterHouseAddress}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCustomer(null);
                  setEditCustomer({ name: "", phone_number: "", floor: "", building: "", house_address: "" });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {t.cancel}
              </button>
              <button
                onClick={ handleSaveEdit}
                disabled={!editCustomer.name || !editCustomer.phone_number || !editCustomer.floor || !editCustomer.building || !editCustomer.house_address}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                 {t.update}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{t.importContacts}</h3>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setSelectedFile(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              {selectedFile && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm text-green-800">
                      {t.selectedFile} {selectedFile.name}
                    </span>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">{t.fileFormat}</p>
                    <p dangerouslySetInnerHTML={{__html: t.formatInstruction}}></p>
                  </div>
                </div>
              </div>

              {/* Choose File Button */}
              <div className="flex justify-center mb-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="group flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 text-lg font-semibold"
                >
                  <Upload className="h-6 w-6 mr-3 group-hover:translate-y-1 transition-transform duration-200" />
                  {selectedFile ? 'Chọn file khác' : 'Chọn file Excel/CSV'}
                </button>
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="hidden"
              />

              {/* Download Sample Link */}
              <div className="flex justify-center">
                <button
                  onClick={downloadSampleFile}
                  className="text-blue-600 hover:text-blue-800 underline text-sm font-medium transition-colors duration-200"
                >
                  <Download className="h-4 w-4 mr-1 inline" />
                  {t.downloadSample}
                </button>
              </div>
            </div>

            <div className="flex space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setSelectedFile(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={handleImport}
                disabled={!selectedFile}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    Đang tải...
                  </>
                ) : (
                  <>Import</>
                )}

              </button>
            </div>
          </div>
        </div>
      )}

      <ProspectSaveModal
        isOpen={showProspectSaveModal}
        onClose={() => setShowProspectSaveModal(false)}
        onSave={handleProspectSave}
        selectedCustomers={selectedCustomersList}
        selectedCount={selectedCustomerIds.length}
        isSaving={prospectSaveMutation.isPending}
        onRemoveCustomer={handleRemoveSelectedCustomer}
        t={t}
      />
      <ProspectSaveFilterModal
        isOpen={showProspectFilterModal}
        onClose={() => setShowProspectFilterModal(false)}
        onSave={handleProspectFilterSave}
        filters={{
          phone: tempFilters.phone_search || "",
          carrier: tempFilters.carrier || "",
          floor: tempFilters.floor || "",
          building: tempFilters.building || "",
          house_address: tempFilters.house_address || "",
        }}
        isSaving={prospectFilterSaveMutation.isPending}
        t={t}
      />
    </div>
  );
};