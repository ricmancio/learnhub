<script setup lang="ts">
interface Props {
  percent: number;
}

const props = defineProps<Props>();
</script>

<template>
  <div>
    <div class="flex-between mb-2" style="font-size: 0.85rem;">
      <span>Progress</span>
      <span style="font-weight: 700;">{{ props.percent }}%</span>
    </div>
    <div class="progress-bar">
      <div class="progress-fill" :style="{ width: `${props.percent}%` }"></div>
    </div>
  </div>
</template>
