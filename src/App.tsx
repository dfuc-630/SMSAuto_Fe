import React, { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import AuthSwitch  from "./page/AuthSwitch";
import "react-toastify/dist/ReactToastify.css";
import { SettingsProvider } from "./contexts/SettingsContext";
import useRouteElements from "./useRouteElements";
import { BrowserRouter, useNavigate, useLocation } from "react-router-dom";

export const AppContent: React.FC = () => {
  const routeElements = useRouteElements();
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!user && location.pathname !== '/auth') {
        navigate('/auth');
      } else if (user && location.pathname === '/auth') {
        // Đã đăng nhập và đang ở trang auth -> chuyển về home  
        navigate('/home');
      }
    }
  }, [user, isLoading, navigate, location.pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }
  if (!user) {
    return <AuthSwitch />;
  }

  // Nếu đã đăng nhập, wrap với các context cần thiết
  return (
    <SettingsProvider>
      {routeElements}
    </SettingsProvider>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
        <ToastContainer
          position="top-right"
          autoClose={1500}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          className="toast"
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;