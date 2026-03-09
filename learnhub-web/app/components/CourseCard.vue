<script setup lang="ts">
interface Props {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  lessonsCount: number;
  enrollmentCount: number;
}

const props = defineProps<Props>();
</script>

<template>
  <NuxtLink :to="`/courses/${props.id}`" class="card" style="text-decoration: none; color: inherit;">
    <img :src="props.imageUrl" :alt="props.title" class="card-img" />
    <div class="card-body">
      <div class="flex-between mb-2">
        <span class="badge badge-primary">{{ props.category }}</span>
        <span class="lesson-meta">
          <i class="fas fa-users"></i> {{ props.enrollmentCount }} enrolled
        </span>
      </div>
      <h3 class="card-title">{{ props.title }}</h3>
      <p class="card-text">{{ props.description }}</p>
      <div class="flex-between">
        <span class="lesson-meta">
          <i class="fas fa-book"></i> {{ props.lessonsCount }} lessons
        </span>
        <span class="btn btn-sm btn-outline">View Course</span>
      </div>
    </div>
  </NuxtLink>
</template>
