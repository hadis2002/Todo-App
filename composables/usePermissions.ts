import { useUserStore } from "@/stores/user";

export function usePermissions() {
  const userStore = useUserStore();

  const hasPermission = (permissions: string[] = []): boolean => {
    if (!userStore.currentUser) return false;
    return permissions.every((perm) => userStore.currentUser?.permissions.includes(perm));
  };

  return { hasPermission };
}
