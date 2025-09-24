<template>
  <!-- Task Item -->
  <v-list-item class="hover:bg-gray-100 cursor-pointer transition-colors shadow-sm">
    <div class="flex justify-between items-center w-full">
      <div class=" w-[50%]">
        <v-tooltip v-if="task?.title?.length > 8" location="top" :text="task?.title">
          <template #activator="{ props }">
            <v-list-item-title
              v-bind="props"
              class="text-black text-left !text-sm"
              @click="open_task(task)"
            >
              {{ task.title.slice(0, 8) + '...' }}
            </v-list-item-title>
          </template>
        </v-tooltip>
        <v-list-item-title v-else class="text-black text-left !text-sm" @click="open_task(task)">
          {{ task.title }}
        </v-list-item-title>
        <v-list-item-subtitle class="!text-xs text-left">{{ task.status }}</v-list-item-subtitle>
      </div>

      <div class=" flex items-center justify-between w-[50%]">
        <v-btn @click="open_task(task)" icon density="compact" variant="text">
          <v-icon size="16">mdi-pencil</v-icon>
        </v-btn>
        <v-btn
          @click="confirmDeleteDialog = true"
          icon
          density="compact"
          variant="text"
          color="error"
        >
          <v-icon size="16">mdi-delete</v-icon>
        </v-btn>
      </div>
    </div>
  </v-list-item>

  <!-- Edit Dialog -->
  <v-dialog v-model="EditingDialog" max-width="400">
    <v-card class="!bg-gray-700 text-white">
      <v-card-title>Edit Task</v-card-title>
      <v-card-text>
        <v-text-field v-model="editingTask.title" label="Title"></v-text-field>
        <v-select
          v-model="editingTask.status"
          :items="statusOptions"
          item-title="title"
          item-value="title"
          label="Status"
        ></v-select>
      </v-card-text>
      <v-card-actions>
        <v-btn color="primary" @click="save_edit">Save</v-btn>
        <v-btn color="secondary" @click="EditingDialog = false">Close</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Confirm Delete Dialog -->
  <v-dialog v-model="confirmDeleteDialog" max-width="400">
    <v-card>
      <v-card-title>Are you sure?</v-card-title>
      <v-card-text>This task will be deleted!</v-card-text>
      <v-card-actions>
        <v-btn text @click="confirmDeleteDialog = false">cancel</v-btn>
        <v-btn color="red" text @click="delete_task(task.id!)">yes</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, defineEmits, watch } from "vue";
import type { Task } from "../types/task";
import type { Status } from "~/types/status";
const emits = defineEmits(["delete_task_emit", "save_edit_emit"]);

const props = defineProps<{
  task: Task;
  closeDialog: boolean;
}>();

watch(() => props.closeDialog, (val) => {
  if (val) EditingDialog.value = false;
});

const EditingDialog = ref(false);
const confirmDeleteDialog = ref(false);
const editingTask = ref<Task>({
  title: "",
  status: "",
});
const statusOptions = ref<Status[]>([
  { id: 1, title: "pending" },
  { id: 2, title: "done" },
  { id: 3, title: "canceled" },
]);

// Open Dialog Editing
const open_task = (task: Task) => {
  editingTask.value = { ...task };
  EditingDialog.value = true;
};

// Delete Task Emit
const delete_task = (taskId: number) => {
  emits("delete_task_emit", taskId);
  confirmDeleteDialog.value = false;
};

// Edit Task
const save_edit = () => {
  if (!editingTask.value.title || !editingTask.value.status) return;
  emits("save_edit_emit", editingTask.value);
};
</script>