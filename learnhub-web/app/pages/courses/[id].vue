<script setup lang="ts">
const route = useRoute();
const coursesStore = useCoursesStore();
const authStore = useAuthStore();

const courseId = route.params.id as string;

onMounted(async () => {
  await coursesStore.fetchCourse(courseId);
  if (authStore.isLoggedIn) {
    await coursesStore.fetchProgress(courseId);
  }
});

async function handleComplete(lessonIndex: number) {
  await coursesStore.completeLesson(courseId, lessonIndex);
}

async function handleEnroll() {
  if (!authStore.isLoggedIn) {
    navigateTo('/login');
    return;
  }
  await coursesStore.enrollInCourse(courseId);
}

const totalDuration = computed(() => {
  if (!coursesStore.currentCourse) return 0;
  return coursesStore.currentCourse.lessons.reduce((sum, l) => sum + l.durationMinutes, 0);
});
</script>

<template>
  <div class="container page">
    <div v-if="coursesStore.loading" class="spinner"></div>

    <div v-else-if="coursesStore.error" class="alert alert-error">
      {{ coursesStore.error }}
    </div>

    <div v-else-if="coursesStore.currentCourse">
      <NuxtLink to="/" style="font-size: 0.9rem; margin-bottom: 20px; display: inline-block;">
        <i class="fas fa-arrow-left"></i> Back to courses
      </NuxtLink>

      <div style="display: grid; grid-template-columns: 1fr 350px; gap: 32px; align-items: start;">
        <!-- Main content -->
        <div>
          <h1 style="font-size: 1.8rem; color: var(--primary-dark); margin-bottom: 8px;">
            {{ coursesStore.currentCourse.title }}
          </h1>

          <div class="flex-between mb-2">
            <div style="display: flex; gap: 8px;">
              <span class="badge badge-primary">{{ coursesStore.currentCourse.category }}</span>
              <span v-for="tag in coursesStore.currentCourse.tags" :key="tag" class="badge badge-primary" style="opacity: 0.7;">
                {{ tag }}
              </span>
            </div>
          </div>

          <p style="color: var(--text-light); margin-bottom: 24px; line-height: 1.7;">
            {{ coursesStore.currentCourse.description }}
          </p>

          <!-- Lessons list -->
          <div class="card">
            <div style="padding: 20px; border-bottom: 1px solid var(--border);">
              <h2 style="font-size: 1.2rem;">
                <i class="fas fa-list"></i>
                Course Content
                <span style="font-size: 0.85rem; color: var(--text-light); font-weight: 400;">
                  &mdash; {{ coursesStore.currentCourse.lessons.length }} lessons &middot; {{ totalDuration }} min
                </span>
              </h2>
            </div>
            <ul class="lesson-list">
              <LessonItem
                v-for="(lesson, index) in coursesStore.currentCourse.lessons"
                :key="index"
                :index="index"
                :title="lesson.title"
                :description="lesson.description"
                :duration-minutes="lesson.durationMinutes"
                :completed="coursesStore.isLessonCompleted(index)"
                :can-complete="authStore.isLoggedIn && !!coursesStore.progress"
                @complete="handleComplete"
              />
            </ul>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="card" style="position: sticky; top: 84px;">
          <img :src="coursesStore.currentCourse.imageUrl" :alt="coursesStore.currentCourse.title" class="card-img" />
          <div class="card-body">
            <div v-if="coursesStore.progress" style="margin-bottom: 16px;">
              <ProgressBar :percent="coursesStore.progress.percentComplete" />
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <button
                v-if="!coursesStore.progress"
                class="btn btn-success"
                style="width: 100%; justify-content: center;"
                @click="handleEnroll"
              >
                <i class="fas fa-play"></i>
                {{ authStore.isLoggedIn ? 'Enroll Now — Free' : 'Login to Enroll' }}
              </button>

              <div v-else class="alert alert-success" style="margin: 0; text-align: center;">
                <i class="fas fa-check-circle"></i> You're enrolled!
              </div>
            </div>

            <div class="mt-2" style="font-size: 0.85rem; color: var(--text-light);">
              <div style="margin-bottom: 6px;"><i class="fas fa-book"></i> {{ coursesStore.currentCourse.lessons.length }} lessons</div>
              <div style="margin-bottom: 6px;"><i class="fas fa-clock"></i> {{ totalDuration }} minutes total</div>
              <div><i class="fas fa-users"></i> {{ coursesStore.currentCourse.enrollmentCount }} students enrolled</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
