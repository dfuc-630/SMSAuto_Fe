/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  LogOut,
  User,
  ChevronDown,
  Menu,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useSidebar } from "../../contexts/SidebarContext";
import { headerTranslations } from "../../config/header_i18n";
import vietnamFlag from "../../global/vietnam-flag.jpg";
import ukFlag from "../../global/united-kingdom-flag.jpg";

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { toggle } = useSidebar();
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get translations for current language
  const t = headerTranslations[language];

  const handleLogout = async () => {
    await logout();
  };

  const handleLanguageSelect = (lang: 'vi' | 'en') => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
    setIsDropdownOpen(false);
    
    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: lang }));
  };

  // Close dropdown when clicking outside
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

  return (
    <header className="bg-white shadow-lg border-b border-gray-200 relative z-10">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left side - Mobile menu button and Logo */}
        <div className="flex items-center">
          {/* Mobile menu button */}
          <button
            onClick={toggle}
            className="lg:hidden mr-3 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="Toggle menu"
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
          
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <MessageSquare className="h-6 w-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
          </div>
          <div className="ml-3">
            <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              {t.systemTitle}
            </h1>
            <p className="text-xs text-gray-500 hidden sm:block">{t.systemDescription}</p>
          </div>
        </div>

        {/* Right side - User info and actions */}
        <div className="flex items-center space-x-4">
          {/* Language Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl px-3 py-2 border border-gray-200 hover:border-gray-300 transition-all duration-200 space-x-2"
            >
              {/* Current Flag */}
              <div className="flex items-center space-x-2">
                <img
                  src={language === 'vi' ? vietnamFlag : ukFlag}
                  alt={language === 'vi' ? 'Vietnam Flag' : 'UK Flag'}
                  className="w-6 h-4 rounded border border-gray-300 object-cover"
                />
                <span className="text-sm font-medium text-gray-700">
                  {language === 'vi' ? t.vietnamese : t.english}
                </span>
              </div>
              
              {/* Dropdown Arrow */}
              <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`} />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 animate-in slide-in-from-top-2 duration-200">
                {/* Vietnamese Option */}
                <button
                  onClick={() => handleLanguageSelect('vi')}
                  className={`w-full flex items-center px-4 py-3 hover:bg-gray-50 transition-colors duration-150 space-x-3 ${
                    language === 'vi' ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                  }`}
                >
                  <img
                    src={vietnamFlag}
                    alt="Vietnam Flag"
                    className="w-6 h-4 rounded border border-gray-300 object-cover flex-shrink-0"
                  />
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium text-gray-900">{t.vietnamese}</span>
                    <span className="text-xs text-gray-500">{t.vietnameseSubtitle}</span>
                  </div>
                  {language === 'vi' && (
                    <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </button>

                {/* English Option */}
                <button
                  onClick={() => handleLanguageSelect('en')}
                  className={`w-full flex items-center px-4 py-3 hover:bg-gray-50 transition-colors duration-150 space-x-3 ${
                    language === 'en' ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                  }`}
                >
                  <img
                    src={ukFlag}
                    alt="UK Flag"
                    className="w-6 h-4 rounded border border-gray-300 object-cover flex-shrink-0"
                  />
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium text-gray-900">{t.english}</span>
                    <span className="text-xs text-gray-500">{t.englishSubtitle}</span>
                  </div>
                  {language === 'en' && (
                    <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* User info */}
          <div className="flex items-center bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl px-4 py-2 border border-gray-200">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="mr-4">
              <span className="font-medium text-gray-900 text-sm">
                {t.greeting} {user?.email}
              </span>
            </div>
          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="group flex items-center bg-gradient-to-r from-red-500 to-red-400 hover:from-red-600 hover:to-red-500 text-white font-semibold px-4 py-2 rounded-xl border border-red-300 shadow-sm transition-all duration-200"
          >
            <LogOut className="h-5 w-5 mr-2" />
            {t.logout}
          </button>
        </div>
      </div>
    </header>
  );
};
