import { defineStore } from "pinia";
import type { User } from "../types/user";

export const useUserStore = defineStore("user", {
  state: () => ({
    currentUser: null as User | null,
  }),
  actions: {
    setUser(user: User) {
      this.currentUser = user;
    },
    logout() {
      this.currentUser = null;
      const userCookie = useCookie("currentUser");
      userCookie.value = null;
    },
  },
  persist: true,
});
