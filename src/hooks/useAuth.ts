import { useQueryClient } from "@tanstack/react-query";
import {
  removeProfileFromLS,
} from "../utils/auth";

export const useAuth = () => {
  const queryClient = useQueryClient();


  // const {
  //   data: accountData,
  //   isLoading,
  //   refetch,
  // } = useQuery({
  //   queryKey: ["account"],
  //   queryFn: authApi.getAccount,
  //   enabled: !!profile,
  //   staleTime: 1 * 60 * 1000, 
  //   refetchOnReconnect: true,
  // });

  // useEffect(() => {
  //   if (accountData?.data?.data.user) {
  //     setProfileToLS(accountData.data.data.user);
  //   }
  // }, [accountData]);

  // const hasPermission = (apiPath: string, method: string) => {
  //   // Ưu tiên dữ liệu từ server hơn localStorage
  //   const currentUser = accountData?.data?.data.user;
  //   const userPermissions = currentUser?.permissions || [];

  //   if (!currentUser && !profile) {
  //     return false;
  //   }

  //   const permissionsToCheck = currentUser
  //     ? userPermissions
  //     : profile?.permissions || [];

  //   return permissionsToCheck.some(
  //     (permission: { apiPath: string; method: string }) =>
  //       permission.apiPath === apiPath && permission.method === method
  //   );
  // };

  // const hasModuleAccess = (module: string) => {
  //   const currentUser = accountData?.data?.data.user;
  //   const userPermissions = currentUser?.permissions || [];

  //   if (!currentUser && !profile) {
  //     return false;
  //   }

  //   const permissionsToCheck = currentUser
  //     ? userPermissions
  //     : profile?.permissions || [];

  //   return permissionsToCheck.some(
  //     (permission: { module: string }) => permission.module === module
  //   );
  // };

  // // Hàm force refresh permission
  // const refreshPermissions = async () => {
  //   await refetch();
  // };

  // Hàm invalidate cache (để dùng khi cần force update)
  const invalidatePermissions = () => {
    queryClient.invalidateQueries({ queryKey: ["account"] });
  };

  // Hàm logout để clear cache
  const logout = () => {
    removeProfileFromLS();
    queryClient.clear(); // Clear toàn bộ cache
  };

  return {
    // profile: accountData?.data?.data.user || profile,
    // isLoading,
    // hasPermission,
    // hasModuleAccess,
    // refreshPermissions,
    invalidatePermissions,
    logout,
  };
};
