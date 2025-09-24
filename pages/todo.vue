<template>
  <v-app class="!bg-gray-900 text-white !h-screen">
    <div class="bg-gray-900 !min-h-screen h-screen flex flex-col p-4">
      <div
        class="p-5 bg-white rounded-lg shadow-xl flex flex-col gap-5 h-full w-full"
      >

        <!-- Header Title -->
        <h3 class="text-gray-900 text-2xl text-center">
          Task List - Weekly View
        </h3>

        <!-- Search & Filters -->
        <div class="flex flex-wrap items-center justify-center gap-4">
          <v-text-field
            v-model="searchQuery"
            hide-details
            label="Search tasks..."
            prepend-inner-icon="mdi-magnify"
            class="max-w-sm text-gray-900"
          />
          <v-select
            v-model="statusFilter"
            :items="statusOptions"
            label="Filter by status"
            hide-details
            class="max-w-xs text-gray-900"
          />
        </div>

        <!-- Add Task & Logout -->
        <div class="flex items-center gap-2 w-[40%] mx-auto">
          <div class="p-5 text-center mt-auto">
            <v-btn color="red" dark @click="logout"> Logout </v-btn>
          </div>
          <v-text-field
            v-model="newTodo"
            hide-details="auto"
            label="Enter a new task"
            class="text-gray-900"
            @keydown.enter="add_task"
          >
            <template #append-inner>
              <v-tooltip text="Add new task" location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    @click="add_task"
                    class="!bg-pink-700 text-white rounded-full"
                    style="width: 32px; height: 32px; margin-left: 8px"
                  >
                    <v-icon size="18">mdi-plus</v-icon>
                  </v-btn>
                </template>
              </v-tooltip>
            </template>
          </v-text-field>
        </div>

        <!-- Calendar -->
        <v-container class="!w-full flex-1 min-w-full !h-screen">
          <v-row class="h-full flex-nowrap">
            <v-col
              v-for="(day, index) in weekDays"
              :key="index"
              class="flex flex-col h-full"
              @dragover.prevent
              @drop="onDrop($event, index)"
            >
              <v-card
                :class="[
                  'text-center rounded-lg transition-colors flex flex-col h-full',
                  isToday(day.date)
                    ? '!bg-slate-300 border-2 border-pink-500'
                    : 'bg-gray-50',
                ]"
                elevation="2"
              >
                <v-card-title class="text-sm font-bold text-gray-700 pb-1">
                  {{ day.name }}
                </v-card-title>
                <v-card-subtitle class="text-xs text-gray-500 mb-2">
                  {{ day.date.toLocaleDateString() }}
                </v-card-subtitle>

                <v-list
                  dense
                  class="flex-1 overflow-y-auto rounded"
                  style="max-height: calc(100% - 60px)"
                >
                  <div
                    v-if="!filteredTasksByDay(day).length"
                    class="text-center py-2 text-gray-400 text-xs"
                  >
                    No tasks
                  </div>

                  <v-list-item
                    v-for="task in filteredTasksByDay(day)"
                    :key="task.id"
                    draggable="true"
                    @dragstart="onDragStart($event, task, index)"
                    class="mb-2"
                  >
                    <TaskItem
                      :task="task"
                      @delete_task_emit="delete_task"
                      @save_edit_emit="save_edit"
                      :close-dialog.sync="closeDialog"
                    />
                  </v-list-item>
                </v-list>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </div>
    </div>
  </v-app>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "~/stores/user";
import { useTasks } from "~/composables/useTasks";
import type { Task } from "~/types/task";

definePageMeta({ middleware: "auth" });

const newTodo = ref("");
const closeDialog = ref(false);
const searchQuery = ref("");
const statusFilter = ref<string | null>(null);
const statusOptions = ["All", "pending", "done"];

const userStore = useUserStore();
const router = useRouter();

const { tasks, add_task, save_edit, delete_task, refresh } = useTasks(
  newTodo,
  closeDialog
);

// Calendar
const weekDays = computed(() => {
  const today = new Date();
  const dayNames: string[] = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const days: { name: string; date: Date }[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayName = dayNames[date.getDay()] ?? "Unknown"; 
    days.push({ name: dayName, date });
  }
  return days;
});

// Filter tasks
const filteredTasksByDay = (day: { date: Date }) => {
  return tasks.value.filter(
    (t) =>
      t.createdAt && // 
      new Date(t.createdAt).toDateString() === day.date.toDateString() &&
      (!searchQuery.value ||
        t.title?.toLowerCase().includes(searchQuery.value.toLowerCase())) &&
      (!statusFilter.value ||
        statusFilter.value === "All" ||
        t.status === statusFilter.value)
  );
};

// Today
const isToday = (date: Date) =>
  date.toDateString() === new Date().toDateString();

// Drag & Drop
const dragData = ref<{ task: Task; fromDayIndex: number } | null>(null);

const onDragStart = (event: DragEvent, task: Task, fromDayIndex: number) => {
  if (!task.id) return; 
  dragData.value = { task, fromDayIndex };
  event.dataTransfer?.setData("text/plain", task.id.toString());
  if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
};

const onDrop = async (event: DragEvent, toDayIndex: number) => {
  event.preventDefault();
  if (!dragData.value) return;

  const { task, fromDayIndex } = dragData.value;
  if (!task.id) return;

  if (fromDayIndex === toDayIndex) {
    dragData.value = null;
    return;
  }

  const targetDay = weekDays.value[toDayIndex];
  if (!targetDay) return;

  const updatedTask: Task = {
    ...task,
    createdAt: targetDay.date.toISOString(),
  };
  await save_edit(updatedTask);
  dragData.value = null;
};

// Logout
const logout = () => {
  userStore.logout();
  router.push("/");
};
</script>

<style scoped>
.v-container {
  flex: 1;
  overflow: hidden;
}
.v-row {
  height: 100%;
  flex-wrap: nowrap;
}
.v-col {
  display: flex;
  flex-direction: column;
}
.v-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.v-list {
  flex: 1 1 auto;
  overflow-y: auto;
}
</style>
