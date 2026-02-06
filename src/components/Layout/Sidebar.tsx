import React, { useState, useEffect } from "react";
import {
  Home,
  Upload,
  MessageCircle,
  BarChart3,
  Send,
  Users,
  Settings,
  Mailbox,
  ChevronDown,
  ChevronRight,
  Activity,
  X
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSidebar } from "../../contexts/SidebarContext";
import { sidebarTranslations } from "../../config/sidebar_i18n";

export interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isOpen, close } = useSidebar();
  const [selected, setSelected] = useState("dashboard");
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = sidebarTranslations[language];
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

  const menuGroups = [
    {
      id: "dashboard",
      label: t.dashboard,
      icon: Home,
      path: "/home",
      isDirectLink: true
    },
    {
      id: "management phonenumbers",
      label: t.phoneNumbers,
      icon: Settings,
      path: "/sender",
      isDirectLink: true,
    },
    {
      id: "management",
      label: t.contacts,
      icon: Users,
      path: "/contacts",
      isDirectLink: true
    },
    {
      id: "prospects",
      label: t.prospects,
      icon: Users,
      path: "/prospects",
      isDirectLink: true
    },
    {
      id: "campaigns",
      label: t.campaigns,
      icon: Activity,
      items: [
        { id: "upload", icon: Upload, path: "/upload", label: t.createCampaign },
        { id: "campaigns", icon: MessageCircle, path: "/campaigns", label: t.smsCampaigns },
      ]
    },
    {
      id: "conversation",
      label: t.conversation,
      icon: Users,
      path: "/conversation",
      isDirectLink: true
    },
    {
      id: "messages",
      label: t.messages,
      icon: MessageCircle,
      items: [
        { id: "sms", icon: BarChart3, path: "/sms", label: t.status },
        { id: "inbox", icon: Send, path: "/inbox", label: t.incomingMessages },
        { id: "outbox", icon: Mailbox, path: "/outbox", label: t.outgoingMessages },
      ]
    },
    {
      id: "settings",
      label: t.settings,
      icon: Settings,
      items: [
        { id: "settings", icon: Settings, path: "/settings", label: t.systemSettings },
      ]
    },
  ];

  useEffect(() => {
    let foundItem = null;
    let foundGroup = null;
    
    for (const group of menuGroups) {
      if (group.isDirectLink) {
        if (group.path === location.pathname) {
          foundItem = { id: group.id, path: group.path };
          foundGroup = group;
          break;
        }
        if (location.pathname.startsWith(group.path + '/')) {
          foundItem = { id: group.id, path: group.path };
          foundGroup = group;
          break;
        }
      }
      if (group.items) {
        foundItem = group.items.find(item => {
          if (item.path === location.pathname) return true;
          if (location.pathname.startsWith(item.path + '/')) return true;
          return false;
        });
        if (foundItem) {
          foundGroup = group;
          break;
        }
      }
    }
    
    if (foundItem && foundGroup) {
      setSelected(foundItem.id);
      if (!foundGroup.isDirectLink) {
        setExpandedGroups([foundGroup.id]);
      } else {
        setExpandedGroups([]);
      }
    } else {
      setSelected("dashboard");
      setExpandedGroups([]);
    }
  }, [location.pathname]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 1024) {
      close();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={close}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto
        w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 
        border-r border-slate-700 h-full shadow-2xl
        transform transition-transform duration-300 ease-in-out lg:transform-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Mobile close button */}
        <div className="lg:hidden flex justify-end p-4">
          <button
            onClick={close}
            className="p-2 rounded-lg hover:bg-slate-700 transition-colors duration-200"
            aria-label="Close menu"
          >
            <X className="h-6 w-6 text-slate-400" />
          </button>
        </div>
        
        <nav className="p-4 h-full overflow-y-auto lg:pt-4 pt-0">
        <ul className="space-y-2">
          {menuGroups.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = expandedGroups.includes(group.id);
            const hasActiveItem = group.items ? group.items.some(item => item.id === selected) : false;
            const isDirectActive = group.isDirectLink && selected === group.id;

            return (
              <li key={group.id}>
                {/* Group Header */}
                <button
                  onClick={() => {
                    if (group.isDirectLink) {
                      // Direct navigation for Dashboard and Conversation
                      setSelected(group.id);
                      handleNavigation(group.path!);
                      setExpandedGroups([]);
                    } else {
                      // Toggle expansion for groups with sub-items
                      toggleGroup(group.id);
                    }
                  }}
                  className={`group w-full flex items-center justify-between px-4 py-3 text-left rounded-xl transition-all duration-200 ease-in-out relative overflow-hidden ${
                    hasActiveItem || isDirectActive
                      ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25 transform scale-[1.02]"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                  }`}
                >
                  {/* Active indicator */}
                  {(hasActiveItem || isDirectActive) && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-blue-600 rounded-r-full"></div>
                  )}

                  <div className="flex items-center">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-lg mr-3 transition-all duration-200 ${
                        hasActiveItem || isDirectActive
                          ? "bg-white/20 shadow-inner"
                          : "bg-slate-700/50 group-hover:bg-slate-600/50"
                      }`}
                    >
                      <GroupIcon
                        className={`h-4 w-4 transition-all duration-200 ${
                          hasActiveItem || isDirectActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-200"
                        }`}
                      />
                    </div>
                    <span className="font-semibold text-sm uppercase tracking-wide">
                      {group.label}
                    </span>
                  </div>
                  
                  {/* Only show chevron for groups with sub-items */}
                  {!group.isDirectLink && (
                    <>
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                      ) : (
                        <ChevronRight className="h-4 w-4 transition-transform duration-200" />
                      )}
                    </>
                  )}

                  {/* Hover effect for non-active items */}
                  {!(hasActiveItem || isDirectActive) && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 via-blue-600/5 to-blue-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl"></div>
                  )}
                </button>

                {/* Group Items - only render if group has items and is expanded */}
                {!group.isDirectLink && group.items && isExpanded && (
                  <ul className="mt-2 ml-4 space-y-1 border-l border-slate-700/50 pl-4">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = selected === item.id;

                      return (
                        <li key={item.id}>
                          <button
                            onClick={() => {
                              setSelected(item.id);
                              handleNavigation(item.path);
                            }}
                            className={`group w-full flex items-center px-3 py-2.5 text-left rounded-lg transition-all duration-200 ease-in-out relative overflow-hidden ${
                              isActive
                                ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25 transform scale-[1.02]"
                                : "text-slate-300 hover:bg-slate-800/50 hover:text-white hover:transform hover:scale-[1.01]"
                            }`}
                          >
                            {/* Active indicator */}
                            {isActive && (
                              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-blue-600 rounded-r-full"></div>
                            )}

                            {/* Icon */}
                            <div
                              className={`flex items-center justify-center w-7 h-7 rounded-md mr-3 transition-all duration-200 ${
                                isActive
                                  ? "bg-white/20 shadow-inner"
                                  : "bg-slate-700/30 group-hover:bg-slate-600/50"
                              }`}
                            >
                              <Icon
                                className={`h-4 w-4 transition-all duration-200 ${
                                  isActive
                                    ? "text-white"
                                    : "text-slate-400 group-hover:text-slate-200"
                                }`}
                              />
                            </div>

                            {/* Label */}
                            <span
                              className={`font-medium text-sm transition-all duration-200 ${
                                isActive
                                  ? "text-white"
                                  : "text-slate-300 group-hover:text-white"
                              }`}
                            >
                              {item.label}
                            </span>

                            {/* Hover effect */}
                            {!isActive && (
                              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 via-blue-600/5 to-blue-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"></div>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
    </>
  );
};
