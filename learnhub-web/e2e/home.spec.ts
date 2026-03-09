import { test, expect } from '@playwright/test';
import { HomePage } from './pages/HomePage';

test.describe('Home Page', () => {
  test('should display the hero section and course catalog', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await home.expectVisible();
    await expect(home.searchInput).toBeVisible();
  });

  test('should display navigation with login and signup links', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.loginLink).toBeVisible();
    await expect(home.signUpLink).toBeVisible();
  });

  test('should display course cards when API returns data', async ({ page }) => {
    // Mock the API response
    await page.route('**/api/courses', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            _id: '1',
            title: 'Vue.js 3 Masterclass',
            description: 'Learn Vue.js 3',
            imageUrl: 'https://placehold.co/600x400',
            category: 'Frontend',
            tags: ['vue'],
            status: 'published',
            lessons: [{ title: 'Intro', order: 0, durationMinutes: 30 }],
            enrollmentCount: 42,
          },
          {
            _id: '2',
            title: 'NestJS Backend',
            description: 'Learn NestJS',
            imageUrl: 'https://placehold.co/600x400',
            category: 'Backend',
            tags: ['nestjs'],
            status: 'published',
            lessons: [],
            enrollmentCount: 18,
          },
        ]),
      });
    });

    const home = new HomePage(page);
    await home.goto();

    await expect(page.getByText('Vue.js 3 Masterclass')).toBeVisible();
    await expect(page.getByText('NestJS Backend')).toBeVisible();
  });

  test('should filter courses when searching', async ({ page }) => {
    let lastSearchQuery = '';

    await page.route('**/api/courses**', (route) => {
      const url = new URL(route.request().url());
      lastSearchQuery = url.searchParams.get('search') ?? '';

      const allCourses = [
        {
          _id: '1',
          title: 'Vue.js 3 Masterclass',
          description: 'Learn Vue',
          imageUrl: 'https://placehold.co/600x400',
          category: 'Frontend',
          tags: ['vue'],
          status: 'published',
          lessons: [],
          enrollmentCount: 10,
        },
        {
          _id: '2',
          title: 'NestJS Backend',
          description: 'Learn Nest',
          imageUrl: 'https://placehold.co/600x400',
          category: 'Backend',
          tags: ['nestjs'],
          status: 'published',
          lessons: [],
          enrollmentCount: 5,
        },
      ];

      const filtered = lastSearchQuery
        ? allCourses.filter((c) =>
            c.title.toLowerCase().includes(lastSearchQuery.toLowerCase()),
          )
        : allCourses;

      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(filtered),
      });
    });

    const home = new HomePage(page);
    await home.goto();
    await home.searchCourses('Vue');

    await expect(page.getByText('Vue.js 3 Masterclass')).toBeVisible();
    await expect(page.getByText('NestJS Backend')).not.toBeVisible();
  });

  test('should navigate to course detail when clicking a card', async ({ page }) => {
    await page.route('**/api/courses', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            _id: 'abc123',
            title: 'Test Course',
            description: 'A test course',
            imageUrl: 'https://placehold.co/600x400',
            category: 'Test',
            tags: [],
            status: 'published',
            lessons: [{ title: 'Lesson 1', order: 0, durationMinutes: 10 }],
            enrollmentCount: 0,
          },
        ]),
      });
    });

    const home = new HomePage(page);
    await home.goto();
    await home.clickCourse('Test Course');

    await expect(page).toHaveURL(/\/courses\/abc123/);
  });
});
