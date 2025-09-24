import { defineNuxtRouteMiddleware, navigateTo } from "nuxt/app";
import { useUserStore } from "~/stores/user";
export default defineNuxtRouteMiddleware(() => {
  const userStore = useUserStore();
  if (userStore.currentUser) {
    return navigateTo("/todo");
  }
});
