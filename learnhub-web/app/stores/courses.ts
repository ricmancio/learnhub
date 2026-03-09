interface Lesson {
  title: string;
  description: string;
  order: number;
  durationMinutes: number;
}

interface Course {
  _id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  tags: string[];
  status: string;
  lessons: Lesson[];
  enrollmentCount: number;
  createdAt: string;
}

interface Progress {
  courseId: string;
  completedLessons: number[];
  percentComplete: number;
}

export const useCoursesStore = defineStore('courses', {
  state: () => ({
    courses: [] as Course[],
    currentCourse: null as Course | null,
    progress: null as Progress | null,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    publishedCourses: (state) => state.courses.filter((c) => c.status === 'published'),

    isLessonCompleted: (state) => (lessonIndex: number) => {
      return state.progress?.completedLessons.includes(lessonIndex) ?? false;
    },
  },

  actions: {
    async fetchCourses(search?: string) {
      this.loading = true;
      this.error = null;
      try {
        const config = useRuntimeConfig();
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        this.courses = await $fetch<Course[]>(`${config.public.apiUrl}/courses${query}`);
      } catch (e: any) {
        this.error = e.data?.message ?? 'Failed to load courses';
      } finally {
        this.loading = false;
      }
    },

    async fetchCourse(id: string) {
      this.loading = true;
      this.error = null;
      try {
        const config = useRuntimeConfig();
        this.currentCourse = await $fetch<Course>(`${config.public.apiUrl}/courses/${id}`);
      } catch (e: any) {
        this.error = e.data?.message ?? 'Course not found';
      } finally {
        this.loading = false;
      }
    },

    async fetchProgress(courseId: string) {
      const auth = useAuthStore();
      if (!auth.isLoggedIn) return;

      try {
        const config = useRuntimeConfig();
        this.progress = await $fetch<Progress>(
          `${config.public.apiUrl}/progress/${courseId}`,
          { headers: { Authorization: `Bearer ${auth.token}` } },
        );
      } catch {
        this.progress = null;
      }
    },

    async completeLesson(courseId: string, lessonIndex: number) {
      const auth = useAuthStore();
      if (!auth.isLoggedIn) return;

      try {
        const config = useRuntimeConfig();
        this.progress = await $fetch<Progress>(
          `${config.public.apiUrl}/progress/${courseId}`,
          {
            method: 'PUT',
            headers: { Authorization: `Bearer ${auth.token}` },
            body: { lessonIndex },
          },
        );
      } catch (e: any) {
        this.error = e.data?.message ?? 'Failed to update progress';
      }
    },

    async enrollInCourse(courseId: string) {
      const auth = useAuthStore();
      if (!auth.isLoggedIn) return;

      try {
        const config = useRuntimeConfig();
        await $fetch(`${config.public.apiUrl}/courses/${courseId}/enroll`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        await this.fetchProgress(courseId);
      } catch (e: any) {
        this.error = e.data?.message ?? 'Failed to enroll';
      }
    },
  },
});
