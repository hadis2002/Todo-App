<template>
  <v-snackbar v-model="snackbar" :color="color" top right>
    {{ message }}
    <template #actions>
      <v-btn text @click="snackbar = false">Close</v-btn>
    </template>
  </v-snackbar>
</template>

<script setup lang="ts">
import { snackbar, message, color } from '~/composables/useGlobalSnackbar';
</script>
