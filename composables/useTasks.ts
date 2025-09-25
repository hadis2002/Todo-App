import { onBeforeUnmount } from "vue";
import type { Task } from "~/types/task";
import { useNuxtApp } from "#app";
import { useGlobalSnackbar } from "~/composables/useGlobalSnackbar";

export function useTasks(newTodo: any, closeDialog: any) {
  const { $playSound } = useNuxtApp();
  const { show } = useGlobalSnackbar();

  const {
    data: tasks,
    pending: loading,
    refresh,
  } = useFetch<Task[]>("/api/tasks");

  // Realtime Tab
  const channel = new BroadcastChannel("tasks_channel");
  const notifyTabs = () => channel.postMessage("refresh_tasks");
  channel.onmessage = (event) => {
    if (event.data === "refresh_tasks") refresh();
  };
  onBeforeUnmount(() => channel.close());

  // CRUD
    const fetchTasks = async () => {
    try {
      const response = await $fetch<Task[]>("/api/tasks");
      tasks.value = response;
    } catch {
      show("Failed to fetch tasks!", "error");
    }
  };


  const add_task = async () => {
    if (!newTodo.value) return;
    const newTask: Task = {
      title: newTodo.value,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    try {
      const response = await $fetch<Task>("/api/tasks", {
        method: "POST",
        body: newTask,
      });

      if (!tasks.value) tasks.value = [];

      tasks.value = [...tasks.value, response];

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
      const updatedTask = await $fetch<Task>(`/api/tasks/${task.id}`, {
        method: "PATCH",
        body: task,
      });
      if (tasks.value)
        tasks.value = tasks.value.map((t) =>
          t.id === updatedTask.id ? updatedTask : t
        );
      show("Task updated successfully!", "success");
      if (task.status === "done") $playSound("notification.mp3");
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
      if (tasks.value) tasks.value = tasks.value.filter((t) => t.id !== taskId);
      notifyTabs();
      show("Task deleted successfully!", "success");
    } catch {
      show("Failed to delete task!", "error");
    }
  };

  return { tasks, loading, refresh, add_task, save_edit, delete_task, fetchTasks };
}
