import { ref, onMounted } from "vue";
import type { Task } from "~/types/task";
import { useNuxtApp } from "#app";
import { useGlobalSnackbar } from "~/composables/useGlobalSnackbar";

export function useTasks(newTodo: any, closeDialog: any) {
  const tasks = ref<Task[]>([]);
  const { $playSound } = useNuxtApp();
  const { show } = useGlobalSnackbar();

  // Realtime Tab 
  const channel = new BroadcastChannel("tasks_channel");
  const notifyTabs = () => channel.postMessage("refresh_tasks");
  channel.onmessage = (event) => {
    if (event.data === "refresh_tasks") fetchTasks();
  };
  onBeforeUnmount(() => channel.close());

  const fetchTasks = async () => {
    tasks.value = await $fetch<Task[]>("/api/tasks");
  };

  onMounted(() => {
    fetchTasks(); 
  });

  const add_task = async () => {
    if (!newTodo.value) return;
    const newTask: Task = {
      title: newTodo.value,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    try {
      await $fetch("/api/tasks", { method: "POST", body: newTask });
      await fetchTasks();
      notifyTabs();
      show("Task added successfully!", "success");
      $playSound("notification.mp3");
      newTodo.value = "";
    } catch {
      show("Failed to add task!", "error");
    }
  };

  const save_edit = async (task: Task) => {
    try {
      await $fetch(`/api/tasks/${task.id}`, { method: "PATCH", body: task });
      show("Task updated successfully!", "success");
      if (task.status === "done") $playSound("notification.mp3");
      await fetchTasks();
      notifyTabs();
      closeDialog.value = true;
      setTimeout(() => (closeDialog.value = false), 50);
    } catch {
      show("Failed to update task!", "error");
    }
  };

  const delete_task = async (taskId: number) => {
    try {
      await $fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      await fetchTasks();
      notifyTabs();
      show("Task deleted successfully!", "success");
    } catch {
      show("Failed to delete task!", "error");
    }
  };

  return { tasks, refresh: fetchTasks, add_task, save_edit, delete_task };
}
