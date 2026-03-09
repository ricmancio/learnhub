import { type Page, type Locator, expect } from '@playwright/test';

export class CoursePage {
  readonly page: Page;
  readonly title: Locator;
  readonly enrollButton: Locator;
  readonly enrolledBadge: Locator;
  readonly lessonItems: Locator;
  readonly progressBar: Locator;
  readonly backLink: Locator;
  readonly completeButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('h1');
    this.enrollButton = page.getByRole('button', { name: /enroll/i });
    this.enrolledBadge = page.getByText(/you're enrolled/i);
    this.lessonItems = page.locator('.lesson-item');
    this.progressBar = page.locator('.progress-fill');
    this.backLink = page.getByRole('link', { name: /back to courses/i });
    this.completeButtons = page.getByRole('button', { name: /complete/i });
  }

  async expectCourseTitle(title: string) {
    await expect(this.title).toContainText(title);
  }

  async enroll() {
    await this.enrollButton.click();
  }

  async expectEnrolled() {
    await expect(this.enrolledBadge).toBeVisible();
  }

  async completeLesson(index: number) {
    await this.completeButtons.nth(index).click();
  }

  async getLessonCount() {
    return this.lessonItems.count();
  }

  async expectProgressVisible() {
    await expect(this.progressBar).toBeVisible();
  }
}
