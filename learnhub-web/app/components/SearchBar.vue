<script setup lang="ts">
const emit = defineEmits<{
  search: [query: string];
}>();

const query = ref('');
let timeout: ReturnType<typeof setTimeout>;

function onInput() {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    emit('search', query.value);
  }, 300);
}
</script>

<template>
  <div class="search-bar">
    <i class="fas fa-search"></i>
    <input
      v-model="query"
      type="text"
      placeholder="Search courses by title, category, or tag..."
      @input="onInput"
    />
  </div>
</template>
