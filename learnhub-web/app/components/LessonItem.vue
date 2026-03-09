<script setup lang="ts">
interface Props {
  index: number;
  title: string;
  description: string;
  durationMinutes: number;
  completed: boolean;
  canComplete: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  complete: [index: number];
}>();
</script>

<template>
  <li class="lesson-item">
    <div class="lesson-number" :class="{ completed: props.completed }">
      <i v-if="props.completed" class="fas fa-check"></i>
      <span v-else>{{ props.index + 1 }}</span>
    </div>
    <div class="lesson-info">
      <div class="lesson-title">{{ props.title }}</div>
      <div class="lesson-meta">
        {{ props.description }} &middot; {{ props.durationMinutes }} min
      </div>
    </div>
    <button
      v-if="props.canComplete && !props.completed"
      class="btn btn-sm btn-success"
      @click="emit('complete', props.index)"
    >
      <i class="fas fa-check"></i> Complete
    </button>
    <span v-else-if="props.completed" class="badge badge-success">
      <i class="fas fa-check"></i> Done
    </span>
  </li>
</template>
