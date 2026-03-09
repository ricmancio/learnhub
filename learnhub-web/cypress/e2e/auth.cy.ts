describe('Authentication Flow', () => {
  beforeEach(() => {
    cy.mockCoursesApi([]);
  });

  describe('Login', () => {
    it('should display the login form', () => {
      cy.visit('/login');
      cy.contains('h1', 'Login').should('be.visible');
      cy.get('input[type="email"]').should('be.visible');
      cy.get('input[type="password"]').should('be.visible');
      cy.get('button[type="submit"]').should('contain.text', 'Login');
    });

    it('should show demo account credentials', () => {
      cy.visit('/login');
      cy.contains('admin@learnhub.com').should('be.visible');
      cy.contains('student@learnhub.com').should('be.visible');
    });

    it('should display error on failed login', () => {
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 401,
        body: { message: 'Invalid credentials' },
      }).as('loginFailed');

      cy.visit('/login');
      cy.get('input[type="email"]').type('bad@email.com');
      cy.get('input[type="password"]').type('wrongpass');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginFailed');
      cy.get('.alert-error').should('be.visible');
    });

    it('should login successfully and show user name in navbar', () => {
      cy.login('student@learnhub.com', 'student123');

      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.contains('Test User').should('be.visible');
      cy.contains('Logout').should('be.visible');
      cy.contains('a', 'Login').should('not.exist');
    });

    it('should logout and return to guest state', () => {
      cy.login('student@learnhub.com', 'student123');

      cy.contains('Test User').should('be.visible');
      cy.contains('button', 'Logout').click();

      cy.contains('a', 'Login').should('be.visible');
      cy.contains('Test User').should('not.exist');
    });
  });

  describe('Registration', () => {
    it('should display the registration form', () => {
      cy.visit('/register');
      cy.contains('h1', 'Sign Up').should('be.visible');
      cy.get('input[placeholder*="name" i]').should('be.visible');
      cy.get('input[type="email"]').should('be.visible');
      cy.get('input[type="password"]').should('be.visible');
    });

    it('should register and redirect to home', () => {
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 201,
        body: {
          accessToken: 'new-token',
          user: { id: '99', email: 'new@user.com', name: 'New User', role: 'student' },
        },
      }).as('register');

      cy.intercept('GET', '/api/auth/me', {
        statusCode: 200,
        body: { id: '99', email: 'new@user.com', name: 'New User', role: 'student' },
      });

      cy.visit('/register');
      cy.get('input[placeholder*="name" i]').type('New User');
      cy.get('input[type="email"]').type('new@user.com');
      cy.get('input[type="password"]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@register');
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.contains('New User').should('be.visible');
    });

    it('should show error when email is already taken', () => {
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 409,
        body: { message: 'Email already registered' },
      }).as('registerFailed');

      cy.visit('/register');
      cy.get('input[placeholder*="name" i]').type('Test');
      cy.get('input[type="email"]').type('existing@user.com');
      cy.get('input[type="password"]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@registerFailed');
      cy.get('.alert-error').should('be.visible');
    });

    it('should navigate between login and register', () => {
      cy.visit('/login');
      cy.contains('a', 'Sign up').click();
      cy.url().should('include', '/register');

      cy.contains('a', 'Login').click();
      cy.url().should('include', '/login');
    });
  });
});
