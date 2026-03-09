/// <reference types="cypress" />

// Custom commands for LearnHub
declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      mockCoursesApi(courses?: any[]): Chainable<void>;
      mockAuthApi(user?: any): Chainable<void>;
    }
  }
}

Cypress.Commands.add('login', (email: string, password: string) => {
  cy.intercept('POST', '/api/auth/login', {
    statusCode: 200,
    body: {
      accessToken: 'fake-jwt-token',
      user: { id: '1', email, name: 'Test User', role: 'student' },
    },
  }).as('loginRequest');

  cy.intercept('GET', '/api/auth/me', {
    statusCode: 200,
    body: { id: '1', email, name: 'Test User', role: 'student' },
  }).as('profileRequest');

  cy.visit('/login');
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  cy.get('button[type="submit"]').click();
  cy.wait('@loginRequest');
});

Cypress.Commands.add('mockCoursesApi', (courses = []) => {
  cy.intercept('GET', '/api/courses*', {
    statusCode: 200,
    body: courses,
  }).as('getCourses');
});

Cypress.Commands.add('mockAuthApi', (user = null) => {
  if (user) {
    cy.intercept('GET', '/api/auth/me', {
      statusCode: 200,
      body: user,
    }).as('getProfile');
  } else {
    cy.intercept('GET', '/api/auth/me', {
      statusCode: 401,
      body: { message: 'Unauthorized' },
    }).as('getProfile');
  }
});

export {};
