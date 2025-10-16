import { test as base, expect } from '@playwright/test'

/**
 * Test data for authentication tests
 */
export const testUsers = {
  valid: {
    email: 'test@example.com',
    password: 'Test1234',
    name: 'Test User',
  },
  newUser: {
    email: `test-${Date.now()}@example.com`,
    password: 'NewUser1234',
    name: 'New Test User',
  },
  invalid: {
    email: 'invalid@example.com',
    password: 'wrongpass',
  },
}

/**
 * Extended test fixture with authentication helpers
 */
export const test = base.extend<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  authenticatedPage: any
}>({
  authenticatedPage: async ({ page }, use) => {
    // Navigate to login page
    await page.goto('/login')

    // Fill in login form
    await page.fill('input[name="email"]', testUsers.valid.email)
    await page.fill('input[name="password"]', testUsers.valid.password)

    // Click login button
    await page.click('button[type="submit"]')

    // Wait for navigation to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 })

    // Verify authentication token exists
    const token = await page.evaluate(() => localStorage.getItem('token'))
    expect(token).toBeTruthy()

    await use(page)
  },
})

/**
 * Helper function to clear authentication state
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function clearAuthState(page: any) {
  await page.context().clearCookies()
  try {
    await page.evaluate(() => {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('token')
      }
    })
  } catch {
    // Ignore errors if localStorage is not accessible yet (before page load)
  }
}

/**
 * Helper function to check if user is authenticated
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function isAuthenticated(page: any): Promise<boolean> {
  try {
    const token = await page.evaluate(() => localStorage.getItem('token'))
    return !!token
  } catch {
    return false
  }
}

/**
 * Helper function to manually set authentication token
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function setAuthToken(page: any, token: string) {
  await page.evaluate(t => {
    localStorage.setItem('token', t)
  }, token)
}
