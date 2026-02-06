import { useState, useEffect, useMemo, useRef } from "react";
import {
  MessageCircle,
  Search,
  X,
  Users,
  Send,
  User,
  RefreshCw,
} from "lucide-react";
import { useSender } from "../hooks/useSender";
import { useContact } from "../hooks/useContact";
import { useQueryClient } from "@tanstack/react-query";
import campaignApi from "../apis/campaign.api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { outboxTranslations } from "../config/outbox_i18n";
export default function MessageOutbox() {
    // State for contact search and selection
    const [contactSearchTerm, setContactSearchTerm] = useState("");
    const [debouncedContactSearch, setDebouncedContactSearch] = useState("");
    const [contactsPage, setContactsPage] = useState(1);
    const [allContacts, setAllContacts] = useState<any[]>([]);
    const [hasMoreContacts, setHasMoreContacts] = useState(true);
    const [loadingMoreContacts, setLoadingMoreContacts] = useState(false);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    
    // Ref to track current search query for race condition handling
    const currentSearchRef = useRef(debouncedContactSearch);
    const currentPageRef = useRef(contactsPage);
    const previousSearchRef = useRef(contactSearchTerm);
    
    const navigate = useNavigate();
    // State for message composition
    const [selectedSender, setSelectedSender] = useState("");
    const [selectedContact, setSelectedContact] = useState<any>(null);
    const [recipientPhone, setRecipientPhone] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    
    const queryClient = useQueryClient();
    const [language, setLanguage] = useState<'vi' | 'en'>(() => {
        const savedLanguage = localStorage.getItem('language');
        return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
    });
    const t = outboxTranslations[language];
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
    // Debounce contact search
    useEffect(() => {
    const timer = setTimeout(() => {
            const hasSearchChanged = previousSearchRef.current !== contactSearchTerm;
            
            setDebouncedContactSearch(contactSearchTerm);
            
            // Only reset pagination and clear contacts if search actually changed
            if (hasSearchChanged) {
                console.log('Search changed from', previousSearchRef.current, 'to', contactSearchTerm);
                setContactsPage(1);
                setAllContacts([]); // Clear contacts when search changes
                setHasMoreContacts(true);
                setIsInitialLoad(true); // Reset initial load flag
                
                // Update refs to track current search
                currentSearchRef.current = contactSearchTerm;
                currentPageRef.current = 1;
            }
            
            // Update previous search ref
            previousSearchRef.current = contactSearchTerm;
        }, 300);

        return () => clearTimeout(timer);
    }, [contactSearchTerm]);

    // Get senders and contacts data
    const { data: sendersData } = useSender({ current: 1, page_size: 100 }, true);
    
    // Memoize contactParams to avoid recreation on every render
    const contactParams = useMemo(() => {
        const params: any = { 
            current: contactsPage, 
            page_size: 20
        };
        
        if (debouncedContactSearch && debouncedContactSearch.trim()) {
            const searchTerm = debouncedContactSearch.trim();
            
            if (/^[\d+\-\s()]+$/.test(searchTerm)) {
                // Phone number search
                params.phone = searchTerm;
            } else {
                // Check if it might be a carrier name (Vietnamese carriers)
                const carrierKeywords = [
                    'viettel', 'viettell', 
                    'mobifone', 'mobi', 
                    'vinaphone', 'vina', 
                    'vietnamobile', 'vnmobile',
                    'gmobile', 'beeline',
                    'itelecom', 'sfone'
                ];
                
                const searchLower = searchTerm.toLowerCase();
                const isCarrierSearch = carrierKeywords.some(carrier => 
                    searchLower.includes(carrier) || carrier.includes(searchLower)
                );
                
                if (isCarrierSearch) {
                    // Search by carrier
                    params.carrier = searchTerm;
                } else {
                    // Default to name search
                    params.name = searchTerm;
                }
            }
        }
        
        return params;
    }, [debouncedContactSearch, contactsPage]);
    
    const { data: contactsData, isLoading: isContactsLoading } = useContact(contactParams, true);
    
    const senders = sendersData?.results || [];

    // Handle contacts data update with better logic and race condition protection
    useEffect(() => {
        // Check if this response is for the current search/page (prevent race conditions)
        const isCurrentSearch = currentSearchRef.current === debouncedContactSearch;
        const isCurrentPage = currentPageRef.current === contactsPage;
        
        if (!isCurrentSearch || !isCurrentPage) {
            console.log('Ignoring outdated response:', { 
                currentSearch: currentSearchRef.current, 
                responseSearch: debouncedContactSearch,
                currentPage: currentPageRef.current,
                responsePage: contactsPage
            });
            return;
        }

        if (contactsData?.results) {
            console.log('Contacts data received:', contactsData.results, 'Page:', contactsPage);
            
            // For page 1, always replace (new search or initial load)
            if (contactsPage === 1) {
                setAllContacts(contactsData.results);
                setIsInitialLoad(false);
            } else {
                // For subsequent pages, only append if we have data
                if (contactsData.results.length > 0) {
                    setAllContacts(prev => [...prev, ...contactsData.results]);
                }
            }
            
            // Update pagination info
            const hasMore = contactsPage < (contactsData.meta?.pages || 0);
            setHasMoreContacts(hasMore);
            setLoadingMoreContacts(false);
        } else if (contactsData && contactsData.results && contactsData.results.length === 0) {
            // Handle empty results for page 1 (new search returned no results)
            if (contactsPage === 1) {
                setAllContacts([]);
                setIsInitialLoad(false);
            }
            setHasMoreContacts(false);
            setLoadingMoreContacts(false);
        }
    }, [contactsData, contactsPage, debouncedContactSearch]);
    console.log(allContacts)
    // Handle contact selection
    const handleContactSelect = (contact: any) => {
        setSelectedContact(contact);
        setRecipientPhone(contact.phone);
        // Optionally clear search after selection
        // setContactSearchTerm("");
    };
    const handleContactsScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        
        if (scrollHeight - scrollTop <= clientHeight + 50) {
            if (hasMoreContacts && !loadingMoreContacts) {
                setLoadingMoreContacts(true);
                const newPage = contactsPage + 1;
                setContactsPage(newPage);
                
                // Update page ref to track the new page request
                currentPageRef.current = newPage;
            }
        }
    };
    const handleSendMessage = async () => {
        if (!selectedSender) {
            toast.error(t.selectSenderError);
            return;
        }
        if (!recipientPhone.trim()) {
            toast.error(t.enterPhoneError);
            return;
        }
        if (!message.trim()) {
            toast.error(t.enterMessageError);
            return;
        }

        setSending(true);
        try {
            const body = {
                phone: recipientPhone.trim(),
                message: message.trim(),
                sender_phone: selectedSender,
            };
            
            const response = await campaignApi.sendOne(body);
            if (response?.data) {

                toast.success(t.sendSuccess);
                
                // Reset form after successful send
                setMessage("");
                setSelectedContact(null);
                setRecipientPhone("");

                // Invalidate related queries
                queryClient.invalidateQueries({ queryKey: ["conversations"] });
                queryClient.invalidateQueries({ queryKey: ["sms"] });
                navigate(`/conversation/${selectedSender}-${recipientPhone.trim()}`);
            } else {
                toast.error(t.sendError);
            }
        } catch (error: any) {
            console.error("Send message error:", error);
            toast.error(`${t.sendErrorPrefix} ${error?.response?.data?.message || error.message}`);
        } finally {
            setSending(false);
        }
    };

    // Handle manual phone input
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setRecipientPhone(e.target.value);
        setSelectedContact(null); // Clear selected contact when manually typing
    };

    return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
                        <MessageCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {t.pageTitle}
                        </h1>
                        <p className="text-gray-600 mt-1">
                            {t.pageSubtitle}
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-[30%_70%] gap-6 h-[700px]">
                {/* Contact List Section */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b border-gray-200">
                        <div className="flex items-center mb-4">
                            <Users className="h-5 w-5 text-gray-600 mr-2" />
                            <h2 className="text-lg font-semibold text-gray-900">
                                {t.contactsTitle}
                            </h2>
                        </div>
                        
                        {/* Contact Search */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                value={contactSearchTerm}
                                onChange={(e) => setContactSearchTerm(e.target.value)}
                                placeholder={t.searchPlaceholder}
                                className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                            />
                            {contactSearchTerm && (
                                <button
                                    onClick={() => setContactSearchTerm("")}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                </button>
                            )}
                        </div>
                        
                        {/* Search hint */}
                        {contactSearchTerm && (
                            <div className="mt-2 text-xs text-gray-500">
                                {/^[\d+\-\s()]+$/.test(contactSearchTerm.trim()) && (
                                    <span>{t.searchByPhone}</span>
                                )}
                                {!/^[\d+\-\s()]+$/.test(contactSearchTerm.trim()) && (() => {
                                    const carrierKeywords = [
                                        'viettel', 'viettell', 
                                        'mobifone', 'mobi', 
                                        'vinaphone', 'vina', 
                                        'vietnamobile', 'vnmobile',
                                        'gmobile', 'beeline',
                                        'itelecom', 'sfone'
                                    ];
                                    const searchLower = contactSearchTerm.toLowerCase();
                                    return carrierKeywords.some(carrier => 
                                        searchLower.includes(carrier) || carrier.includes(searchLower)
                                    );
                                })() && (
                                    <span>{t.searchByCarrier}</span>
                                )}
                                {!/^[\d+\-\s()]+$/.test(contactSearchTerm.trim()) && (() => {
                                    const carrierKeywords = [
                                        'viettel', 'viettell', 
                                        'mobifone', 'mobi', 
                                        'vinaphone', 'vina', 
                                        'vietnamobile', 'vnmobile',
                                        'gmobile', 'beeline',
                                        'itelecom', 'sfone'
                                    ];
                                    const searchLower = contactSearchTerm.toLowerCase();
                                    return !carrierKeywords.some(carrier => 
                                        searchLower.includes(carrier) || carrier.includes(searchLower)
                                    );
                                })() && (
                                    <span>{t.searchByName}</span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Contact List */}
                    <div className="flex-1 overflow-y-auto" onScroll={handleContactsScroll}>
                        {(isContactsLoading && isInitialLoad) || (!contactsData && allContacts.length === 0) ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <RefreshCw className="h-16 w-16 text-gray-300 mb-4 animate-spin" />
                                <p className="text-lg font-medium">{t.loadingContacts}</p>
                                <p className="text-sm text-center mt-2">
                                    {t.loadingContactsSubtext}
                                </p>
                            </div>
                        ) : allContacts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <Users className="h-16 w-16 text-gray-300 mb-4" />
                                <p className="text-lg font-medium">
                                    {debouncedContactSearch ? t.noContactsFound : t.noContacts}
                                </p>
                                <p className="text-sm text-center mt-2">
                                    {debouncedContactSearch 
                                        ? t.noContactsFoundSubtext 
                                        : t.noContactsSubtext
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="p-4 space-y-2">
                                {allContacts.map((contact, index) => (
                                    <div
                                        key={`${contact.phone}-${index}`}
                                        onClick={() => handleContactSelect(contact)}
                                        className={`p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
                                            selectedContact?.phone === contact.phone
                                                ? 'bg-blue-50 border-blue-200 shadow-md'
                                                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mr-3">
                                                    <User className="h-5 w-5 text-white" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {contact.name || contact.fullname || contact.phone} - {contact.building + contact.floor + contact.house_address}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        {contact.phone}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {contact.carrier || t.unknownCarrier}
                                                    </p>
                                                    
                                                </div>
                                            </div>
                                            {selectedContact?.phone === contact.phone && (
                                                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                
                                {loadingMoreContacts && (
                                    <div className="flex items-center justify-center py-4">
                                        <RefreshCw className="h-5 w-5 animate-spin text-blue-500 mr-2" />
                                        <span className="text-blue-500">{t.loadingMore}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Message Composition Section - Mobile Style */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center">
                            <MessageCircle className="h-5 w-5 text-gray-600 mr-2" />
                            <h2 className="text-lg font-semibold text-gray-900">
                                {t.newConversation}
                            </h2>
                        </div>
                    </div>

                    <div className="flex-1 p-4">
                        {/* Recipient Phone Input */}
                        <div className="mb-4">
                            <div className="flex items-center border-b border-gray-300 pb-3">
                                <input
                                    type="tel"
                                    value={recipientPhone}
                                    onChange={handlePhoneChange}
                                    placeholder={t.enterPhoneNumber}
                                    className="flex-1 text-lg bg-transparent border-none outline-none placeholder-gray-400 text-gray-900"
                                    disabled={sending}
                                />
                                <button 
                                    className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                                    onClick={() => {
                                        // Scroll to contact list or focus search
                                        const contactSearch = document.querySelector('input[placeholder*="search"]') as HTMLInputElement;
                                        contactSearch?.focus();
                                    }}
                                >
                                    <div className="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs">{t.addContactIcon}</span>
                                    </div>
                                </button>
                            </div>
                            
                            {selectedContact && (
                                <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm text-blue-800">
                                        <strong>{t.selectedLabel}</strong> {selectedContact.name || selectedContact.fullname || selectedContact.phone} - {selectedContact.phone}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Message Input Area - Fixed at bottom */}
                    <div className="border-t border-gray-200 p-5 bg-white mb-7">
                        {/* SIM Selection Button */}
                        <div className="mb-3">
                            <div className="flex items-center justify-end">
                                <div className="flex items-center bg-red-500 text-white px-5 py-2 rounded-full ">
                                    <div className="w-4 h-4 bg-red-600 rounded-full mr-2"></div>
                                    <span className="text-sm font-medium">{t.sim}</span>
                                    <select
                                        value={selectedSender}
                                        onChange={(e) => setSelectedSender(e.target.value)}
                                        className="ml-2 bg-transparent border-none outline-none text-white text-sm cursor-pointer"
                                        disabled={sending}
                                    >
                                        <option value="" className="text-black">{t.chooseSIM}</option>
                                        {senders
                                            .filter(sender => sender.is_active)
                                            .map((sender) => (
                                                <option key={sender.id} value={sender.phone_number} className="text-black">
                                                    {sender.phone_number} - {sender.carrier || 'Nhà mạng không xác định'}
                                                </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        {/* Message Input and Send Button */}
                        <div className="flex items-end space-x-3">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder={t.typeMessage}
                                    maxLength={160}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-full resize-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-all duration-200 text-base"
                                    disabled={sending}
                                />
                            </div>
                            <button
                                onClick={handleSendMessage}
                                disabled={sending || !selectedSender || !recipientPhone.trim() || !message.trim()}
                                className="w-12 h-12 bg-gray-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors flex-shrink-0 mb-1"
                            >
                                {sending ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <Send className="h-5 w-5 text-white" />
                                )}
                            </button>
                        </div>
                        
                        {/* Character Count */}
                        <div className="flex justify-between text-xs text-gray-500 mt-2 px-4">
                            <span>{t.maxCharactersInfo}</span>
                            <span className={message.length > 160 ? "text-red-500 font-medium" : ""}>
                                {message.length}/160
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}