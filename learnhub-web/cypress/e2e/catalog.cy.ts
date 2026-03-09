describe('Course Catalog', () => {
  beforeEach(() => {
    cy.fixture('courses').then((courses) => {
      cy.mockCoursesApi(courses);
    });
  });

  it('should display the hero section', () => {
    cy.visit('/');
    cy.contains('h1', 'Learn New Skills Online').should('be.visible');
    cy.get('input[placeholder*="Search"]').should('be.visible');
  });

  it('should display course cards from API', () => {
    cy.visit('/');
    cy.wait('@getCourses');

    cy.contains('Vue.js 3 Masterclass').should('be.visible');
    cy.contains('NestJS Backend Development').should('be.visible');
    cy.get('.card').should('have.length', 2);
  });

  it('should show course category badges', () => {
    cy.visit('/');
    cy.wait('@getCourses');

    cy.contains('.badge', 'Frontend').should('be.visible');
    cy.contains('.badge', 'Backend').should('be.visible');
  });

  it('should show lesson count on cards', () => {
    cy.visit('/');
    cy.wait('@getCourses');

    cy.contains('3 lessons').should('be.visible');
    cy.contains('2 lessons').should('be.visible');
  });

  it('should filter courses via search with debounce', () => {
    // Override API to respond to search
    cy.intercept('GET', '/api/courses?search=Vue', {
      statusCode: 200,
      body: [{
        _id: 'course-vue',
        title: 'Vue.js 3 Masterclass',
        description: 'Learn Vue',
        imageUrl: 'https://placehold.co/600x400',
        category: 'Frontend',
        tags: ['vue'],
        status: 'published',
        lessons: [],
        enrollmentCount: 42,
      }],
    }).as('searchCourses');

    cy.visit('/');
    cy.wait('@getCourses');

    cy.get('input[placeholder*="Search"]').type('Vue');
    cy.wait('@searchCourses');

    cy.contains('Vue.js 3 Masterclass').should('be.visible');
    cy.contains('NestJS Backend Development').should('not.exist');
  });

  it('should navigate to course detail on card click', () => {
    cy.intercept('GET', '/api/courses/course-vue', {
      statusCode: 200,
      body: {
        _id: 'course-vue',
        title: 'Vue.js 3 Masterclass',
        description: 'Learn Vue',
        imageUrl: 'https://placehold.co/600x400',
        category: 'Frontend',
        tags: ['vue'],
        status: 'published',
        lessons: [{ title: 'Intro', order: 0, durationMinutes: 30 }],
        enrollmentCount: 42,
      },
    });

    cy.visit('/');
    cy.wait('@getCourses');

    cy.contains('Vue.js 3 Masterclass').click();
    cy.url().should('include', '/courses/course-vue');
  });

  it('should show empty state when no courses found', () => {
    cy.mockCoursesApi([]);
    cy.visit('/');
    cy.wait('@getCourses');

    cy.contains('No courses found').should('be.visible');
  });
});
