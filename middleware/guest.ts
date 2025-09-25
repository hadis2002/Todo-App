import { defineNuxtRouteMiddleware, navigateTo } from "nuxt/app";
import { useUserStore } from "~/stores/user";

export default defineNuxtRouteMiddleware(() => {
  const userStore = useUserStore();
  const userCookie = useCookie('currentUser');
  if (!userStore.currentUser && userCookie.value) {
    return; 
  }
  if (userStore.currentUser) {
    return navigateTo("/todo");
  }
});
