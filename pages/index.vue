<template>
  <v-app class="!bg-gray-900 text-white">
    <v-app-bar app color="black" dark>
      <v-toolbar-title>User Panel</v-toolbar-title>
    </v-app-bar>

    <v-navigation-drawer
      permanent
      class="py-4 flex flex-col gap-4 !bg-gray-800 text-white"
    >
      <v-list-item link title="Dashboard" disabled></v-list-item>
      <v-list-item link title="Profile" disabled></v-list-item>
      <v-list-item link title="Setting" disabled></v-list-item>
      <v-list-item v-if="canViewTodo">
        <NuxtLink
          to="/todo"
          class="bg-pink-600 text-white w-fit rounded-md px-6 py-2 block"
        >
          Todo
        </NuxtLink>
      </v-list-item>
    </v-navigation-drawer>

    <v-main>
      <v-container class="flex flex-col gap-5 items-center mt-10">
        <p class="text-gray-300 font-semibold">please select a user</p>
        <v-select
          class="!w-80"
          v-model="selectedUserId"
          @update:model-value="select_user"
          :items="users?.length ? users : []"
          item-title="name"
          item-value="id"
          label="Select User"
          dense
          outlined
        ></v-select>
        <p
          class="text-gray-300 mt-4 text-center"
          v-if="selectedUserId !== null"
        >
          {{
            hasPermission(["menu_in_todos_show"])
              ? "You have access to view the Todo list."
              : "You do NOT have permission to view the Todo list."
          }}
        </p>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: "guest",
});
import type { User } from "../types/user";
import { useUserStore } from "~/stores/user";
import { usePermissions } from "@/composables/usePermissions";
import { useGlobalSnackbar } from "~/composables/useGlobalSnackbar";
import { computed, ref } from "vue";
import { useFetch } from "nuxt/app";
import { setCookie } from "h3";

const { hasPermission } = usePermissions();
const { show } = useGlobalSnackbar();
const userStore = useUserStore();

const canViewTodo = computed(() => hasPermission(["menu_in_todos_show"]));
const { data: users } = await useFetch<User[]>("/api/users");
const selectedUserId = ref<number | null>(null);

const select_user = (userId: number) => {
  const findedUser: User | undefined = users.value?.find(
    (user) => user.id == userId
  );
  if (findedUser) {
    userStore.setUser(findedUser);
    // saved in cookie for access in auth plugin
    document.cookie = `currentUser=${encodeURIComponent(
      JSON.stringify(findedUser)
    )}; path=/; max-age=${60 * 60 * 24 * 7}`;
  }
  show(`Successfully logged in as ${findedUser?.name}`, "success");
};
</script>
