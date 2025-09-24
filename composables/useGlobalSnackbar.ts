import { ref } from "vue";

const snackbar = ref(false);
const message = ref("");
const color = ref("success");

export const useGlobalSnackbar = () => {
  const show = (msg: string, type: "success" | "error" = "success") => {
    message.value = msg;
    color.value = type;
    snackbar.value = true;
  };
  return { show };
};

export { snackbar, message, color };
