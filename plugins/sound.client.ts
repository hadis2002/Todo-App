import { defineNuxtPlugin } from "nuxt/app";

export default defineNuxtPlugin((nuxtApp) => {
  const playSound = (fileName: string) => {
    const audio = new Audio(`/sounds/${fileName}`);
    audio.play().catch((e) => console.error("Audio play error:", e));
  };

  return {
    provide: {
      playSound,
    },
  };
});
