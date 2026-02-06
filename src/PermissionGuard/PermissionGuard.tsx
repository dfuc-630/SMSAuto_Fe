import React, { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";

interface PermissionGuardProps {
  children: React.ReactNode;
  apiPath?: string;
  method?: string;
  module?: string;
  fallback?: React.ReactNode;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  apiPath,
  method,
  module,
  fallback = null,
}) => {
  // const { hasPermission, hasModuleAccess, isLoading, refreshPermissions } =
  //   useAuth();

  // Auto refresh permissions mỗi 2 phút (optional)
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     refreshPermissions();
  //   }, 2 * 60 * 1000); // 2 phút

  //   return () => clearInterval(interval);
  // }, [refreshPermissions]);

  // Nếu đang loading, không hiển thị gì cả hoặc hiển thị loading
  // if (isLoading) {
  //   return null; // hoặc return loading spinner
  // }

  // let hasAccess = true;

  // if (apiPath && method) {
  //   hasAccess = hasPermission(apiPath, method);
  // } else if (module) {
  //   hasAccess = hasModuleAccess(module);
  // }

  // return hasAccess ? <>{children}</> : <>{fallback}</>;
  return <>{children}</>
};

export default PermissionGuard;
