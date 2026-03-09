<script setup lang="ts">
const coursesStore = useCoursesStore();

onMounted(() => {
  coursesStore.fetchCourses();
});

function onSearch(query: string) {
  coursesStore.fetchCourses(query || undefined);
}
</script>

<template>
  <div>
    <section class="hero">
      <h1>Learn New Skills Online</h1>
      <p>Discover high-quality courses taught by experts. Start learning today.</p>
    </section>

    <div class="container page">
      <SearchBar @search="onSearch" />

      <div v-if="coursesStore.loading" class="spinner"></div>

      <div v-else-if="coursesStore.error" class="alert alert-error">
        {{ coursesStore.error }}
      </div>

      <div v-else-if="coursesStore.courses.length === 0" class="text-center mt-3">
        <p style="color: var(--text-light);">No courses found. Try a different search.</p>
      </div>

      <div v-else class="grid grid-3">
        <CourseCard
          v-for="course in coursesStore.courses"
          :key="course._id"
          :id="course._id"
          :title="course.title"
          :description="course.description"
          :image-url="course.imageUrl"
          :category="course.category"
          :lessons-count="course.lessons.length"
          :enrollment-count="course.enrollmentCount"
        />
      </div>
    </div>
  </div>
</template>
