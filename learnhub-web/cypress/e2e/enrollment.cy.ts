describe('Course Enrollment & Progress', () => {
  const mockCourse = {
    _id: 'course-vue',
    title: 'Vue.js 3 Masterclass',
    description: 'Learn Vue.js 3 from scratch.',
    imageUrl: 'https://placehold.co/600x400/42b883/white?text=Vue.js+3',
    category: 'Frontend',
    tags: ['vue'],
    status: 'published',
    lessons: [
      { title: 'Introduction', description: 'Getting started', order: 0, durationMinutes: 30 },
      { title: 'Reactivity', description: 'ref and reactive', order: 1, durationMinutes: 45 },
      { title: 'Components', description: 'Building UIs', order: 2, durationMinutes: 40 },
    ],
    enrollmentCount: 42,
  };

  beforeEach(() => {
    cy.intercept('GET', '/api/courses/course-vue', {
      statusCode: 200,
      body: mockCourse,
    }).as('getCourse');

    cy.mockCoursesApi([]);
  });

  it('should show "Login to Enroll" for unauthenticated users', () => {
    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');

    cy.contains('button', /login to enroll/i).should('be.visible');
  });

  it('should redirect to login when unauthenticated user clicks enroll', () => {
    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');

    cy.contains('button', /login to enroll/i).click();
    cy.url().should('include', '/login');
  });

  it('should show "Enroll Now" for authenticated users without enrollment', () => {
    cy.login('student@learnhub.com', 'student123');

    cy.intercept('GET', '/api/progress/course-vue', {
      statusCode: 404,
      body: { message: 'Not found' },
    }).as('getProgress');

    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');

    cy.contains('button', /enroll now/i).should('be.visible');
  });

  it('should enroll in a course and show progress', () => {
    cy.login('student@learnhub.com', 'student123');

    // Initially not enrolled
    let enrolled = false;

    cy.intercept('GET', '/api/progress/course-vue', (req) => {
      if (enrolled) {
        req.reply({
          statusCode: 200,
          body: { courseId: 'course-vue', completedLessons: [], percentComplete: 0 },
        });
      } else {
        req.reply({ statusCode: 404, body: { message: 'Not found' } });
      }
    }).as('getProgress');

    cy.intercept('POST', '/api/courses/course-vue/enroll', (req) => {
      enrolled = true;
      req.reply({ statusCode: 200, body: {} });
    }).as('enroll');

    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');

    cy.contains('button', /enroll now/i).click();
    cy.wait('@enroll');

    cy.contains("You're enrolled").should('be.visible');
  });

  it('should show completed lessons and progress bar', () => {
    cy.login('student@learnhub.com', 'student123');

    cy.intercept('GET', '/api/progress/course-vue', {
      statusCode: 200,
      body: { courseId: 'course-vue', completedLessons: [0, 1], percentComplete: 67 },
    }).as('getProgress');

    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');
    cy.wait('@getProgress');

    // Progress bar should show
    cy.get('.progress-fill').should('be.visible');
    cy.contains('67%').should('be.visible');

    // Two lessons marked as done
    cy.get('.badge-success').should('have.length', 2);

    // One complete button remaining
    cy.contains('button', 'Complete').should('have.length', 1);
  });

  it('should complete a lesson and update progress', () => {
    cy.login('student@learnhub.com', 'student123');

    cy.intercept('GET', '/api/progress/course-vue', {
      statusCode: 200,
      body: { courseId: 'course-vue', completedLessons: [0], percentComplete: 33 },
    }).as('getProgress');

    cy.intercept('PUT', '/api/progress/course-vue', {
      statusCode: 200,
      body: { courseId: 'course-vue', completedLessons: [0, 1], percentComplete: 67 },
    }).as('completeLesson');

    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');
    cy.wait('@getProgress');

    // Click first available Complete button
    cy.contains('button', 'Complete').first().click();
    cy.wait('@completeLesson');

    cy.contains('67%').should('be.visible');
  });

  it('should display all lessons with correct info', () => {
    cy.visit('/courses/course-vue');
    cy.wait('@getCourse');

    cy.contains('3 lessons').should('be.visible');
    cy.contains('115 min').should('be.visible'); // 30 + 45 + 40

    cy.get('.lesson-item').should('have.length', 3);
    cy.contains('.lesson-title', 'Introduction').should('be.visible');
    cy.contains('.lesson-title', 'Reactivity').should('be.visible');
    cy.contains('.lesson-title', 'Components').should('be.visible');
  });
});
