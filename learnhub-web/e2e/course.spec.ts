import { test, expect } from '@playwright/test';
import { CoursePage } from './pages/CoursePage';

const mockCourse = {
  _id: 'course-1',
  title: 'Vue.js 3 Masterclass',
  description: 'Learn Vue.js 3 from scratch with Composition API.',
  imageUrl: 'https://placehold.co/600x400/42b883/white?text=Vue.js+3',
  category: 'Frontend',
  tags: ['vue', 'javascript'],
  status: 'published',
  lessons: [
    { title: 'Introduction to Vue 3', description: 'What is Vue', order: 0, durationMinutes: 30 },
    { title: 'Reactivity', description: 'ref and reactive', order: 1, durationMinutes: 45 },
    { title: 'Components', description: 'Building components', order: 2, durationMinutes: 40 },
  ],
  enrollmentCount: 42,
};

test.describe('Course Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/courses/course-1', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockCourse),
      });
    });
  });

  test('should display course details and lessons', async ({ page }) => {
    await page.goto('/courses/course-1');

    const coursePage = new CoursePage(page);
    await coursePage.expectCourseTitle('Vue.js 3 Masterclass');

    await expect(page.getByText('Frontend')).toBeVisible();
    await expect(page.getByText('Introduction to Vue 3')).toBeVisible();
    await expect(page.getByText('Reactivity')).toBeVisible();
    await expect(page.getByText('Components')).toBeVisible();

    const lessonCount = await coursePage.getLessonCount();
    expect(lessonCount).toBe(3);
  });

  test('should show enroll button for non-authenticated users', async ({ page }) => {
    await page.route('**/api/progress/**', (route) => {
      route.fulfill({ status: 401 });
    });

    await page.goto('/courses/course-1');

    const coursePage = new CoursePage(page);
    await expect(coursePage.enrollButton).toBeVisible();
    await expect(coursePage.enrollButton).toContainText(/login to enroll/i);
  });

  test('should redirect to login when unauthenticated user tries to enroll', async ({ page }) => {
    await page.goto('/courses/course-1');

    const coursePage = new CoursePage(page);
    await coursePage.enroll();

    await expect(page).toHaveURL('/login');
  });

  test('should show progress after enrollment for authenticated user', async ({ page }) => {
    // Simulate authenticated user
    await page.addInitScript(() => {
      localStorage.setItem('token', 'fake-jwt-token');
    });

    await page.route('**/api/auth/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: '1', email: 'student@test.com', name: 'Student', role: 'student' }),
      });
    });

    // Already enrolled with some progress
    await page.route('**/api/progress/course-1', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            courseId: 'course-1',
            completedLessons: [0],
            percentComplete: 33,
          }),
        });
      } else {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            courseId: 'course-1',
            completedLessons: [0, 1],
            percentComplete: 67,
          }),
        });
      }
    });

    await page.goto('/courses/course-1');

    const coursePage = new CoursePage(page);
    await coursePage.expectEnrolled();
    await coursePage.expectProgressVisible();

    // First lesson should show as completed
    await expect(page.getByText('Done').first()).toBeVisible();
  });

  test('should navigate back to courses from course detail', async ({ page }) => {
    await page.route('**/api/courses', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('/courses/course-1');

    const coursePage = new CoursePage(page);
    await coursePage.backLink.click();

    await expect(page).toHaveURL('/');
  });
});
