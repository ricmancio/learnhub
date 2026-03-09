import { type Page, type Locator, expect } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly courseCards: Locator;
  readonly loginLink: Locator;
  readonly signUpLink: Locator;
  readonly navBrand: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /learn new skills/i });
    this.searchInput = page.getByPlaceholder(/search courses/i);
    this.courseCards = page.locator('.card');
    this.loginLink = page.getByRole('link', { name: /login/i });
    this.signUpLink = page.getByRole('link', { name: /sign up/i });
    this.navBrand = page.getByRole('link', { name: /learnhub/i });
  }

  async goto() {
    await this.page.goto('/');
  }

  async expectVisible() {
    await expect(this.heading).toBeVisible();
  }

  async searchCourses(query: string) {
    await this.searchInput.fill(query);
    // Wait for debounce (300ms) + API response
    await this.page.waitForTimeout(500);
  }

  async clickCourse(title: string) {
    await this.page.getByText(title).first().click();
  }

  async getCourseCount() {
    return this.courseCards.count();
  }
}
