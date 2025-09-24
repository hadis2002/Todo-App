import { defineStore } from "pinia";
import type { User } from "../types/user";

const initialUser: User = { id: 0, name: "", permissions: [] }
export const useUserStore = defineStore("user", {
  state: () => ({
    currentUser: null as User | null,
  }),
  actions: {
    setUser(user: User) {
      this.currentUser = user;
    },
    logout() {
      this.currentUser = null 
    },
  },
  persist: true,
});
