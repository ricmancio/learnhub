import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    // Mock courses API for redirects to home
    await page.route('**/api/courses', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });
  });

  test('should display the login form', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();

    await expect(login.heading).toBeVisible();
    await expect(login.emailInput).toBeVisible();
    await expect(login.passwordInput).toBeVisible();
    await expect(login.submitButton).toBeVisible();
  });

  test('should show error on invalid credentials', async ({ page }) => {
    await page.route('**/api/auth/login', (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' }),
      });
    });

    const login = new LoginPage(page);
    await login.goto();
    await login.login('wrong@email.com', 'wrongpassword');

    await login.expectError();
  });

  test('should login successfully and redirect to home', async ({ page }) => {
    await page.route('**/api/auth/login', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'fake-jwt-token',
          user: { id: '1', email: 'student@learnhub.com', name: 'Riccardo', role: 'student' },
        }),
      });
    });

    await page.route('**/api/auth/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: '1', email: 'student@learnhub.com', name: 'Riccardo', role: 'student' }),
      });
    });

    const login = new LoginPage(page);
    await login.goto();
    await login.login('student@learnhub.com', 'student123');

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Riccardo')).toBeVisible();
  });

  test('should navigate to register page from login', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.signUpLink.click();

    await expect(page).toHaveURL('/register');
  });

  test('should register a new user and redirect to home', async ({ page }) => {
    await page.route('**/api/auth/register', (route) => {
      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'fake-jwt-token',
          user: { id: '2', email: 'new@user.com', name: 'New User', role: 'student' },
        }),
      });
    });

    await page.route('**/api/auth/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: '2', email: 'new@user.com', name: 'New User', role: 'student' }),
      });
    });

    await page.goto('/register');
    await page.getByPlaceholder(/name/i).fill('New User');
    await page.getByPlaceholder(/email/i).fill('new@user.com');
    await page.getByPlaceholder(/6 characters/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('New User')).toBeVisible();
  });

  test('should logout and show login link again', async ({ page }) => {
    // Login first
    await page.route('**/api/auth/login', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'fake-jwt-token',
          user: { id: '1', email: 'test@test.com', name: 'Test', role: 'student' },
        }),
      });
    });

    await page.route('**/api/auth/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: '1', email: 'test@test.com', name: 'Test', role: 'student' }),
      });
    });

    const login = new LoginPage(page);
    await login.goto();
    await login.login('test@test.com', 'password');

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Test')).toBeVisible();

    // Logout
    await page.getByRole('button', { name: /logout/i }).click();

    const home = new HomePage(page);
    await expect(home.loginLink).toBeVisible();
  });
});
