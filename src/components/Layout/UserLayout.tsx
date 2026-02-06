import React, { useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { SidebarProvider, useSidebar } from "../../contexts/SidebarContext";

const tabToPath: Record<string, string> = {
  home: "/home",
  sender: "/sender",
  upload: "/upload",
  campaigns: "/campaigns",
  sms: "/sms",
  inbox: "/inbox",
  conversation: "/conversation",
  outbox: "/outbox",
  settings: "/settings",
};

const LayoutContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isOpen } = useSidebar();

  const activeTab = useMemo(() => {
    const path = location.pathname.toLowerCase();
    if (path === "/") return "home";
    const match = Object.entries(tabToPath).find(([, p]) => path.startsWith(p));
    return match ? match[0] : "home";
  }, [location.pathname]);

  const handleTabChange = (tab: string) => {
    const to = tabToPath[tab] || "/";
    if (to !== location.pathname) navigate(to);
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Fixed Header */}
      <div className="flex-shrink-0">
        <Header />
      </div>
      
      {/* Main content area with sidebar and content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - always present but can be hidden */}
        <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />
        
        {/* Scrollable Content Area - adjusts based on sidebar state */}
        <div className={`flex-1 overflow-y-auto transition-all duration-300 ${
          isOpen ? 'lg:ml-0' : 'ml-0'
        }`}>
          <div className="p-4">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export const UserLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};