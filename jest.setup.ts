// @ts-nocheck
/// <reference types="@types/jest" />

// Configure environment variables for tests
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-32-characters-long';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-characters-long';
process.env.COOKIE_SECRET = 'test-cookie-secret';

// Setup global mocks if needed
// For example, you might want to mock certain modules here

// Set a longer timeout for tests (in milliseconds)
jest.setTimeout(30000);

// Global test setup can go here
beforeAll(async () => {
  // Any setup that needs to happen before tests run
});

afterAll(async () => {
  // Cleanup after all tests
});

// Global test teardown
afterEach(async () => {
  // Cleanup after each test
  jest.clearAllMocks();
});
