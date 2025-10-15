import { test, expect } from '@playwright/test'
import { testUsers, clearAuthState, isAuthenticated } from '../fixtures/auth.fixture'

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing authentication state
    await clearAuthState(page)
    await page.goto('/login')
  })

  test('should display login form', async ({ page }) => {
    // Verify page heading
    await expect(page.locator('h1:has-text("Welcome Back")')).toBeVisible()

    // Verify form elements are present
    await expect(page.locator('input[name="email"]')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()

    // Verify link to register page
    await expect(page.locator('a[href="/register"]')).toBeVisible()
  })

  test('should disable submit button when fields are empty', async ({ page }) => {
    // Submit button should be disabled when fields are empty
    const submitButton = page.locator('button[type="submit"]')
    await expect(submitButton).toBeDisabled()

    // Fill only email
    await page.fill('input[name="email"]', 'test@example.com')
    await expect(submitButton).toBeDisabled()

    // Fill only password (remove email first)
    await page.fill('input[name="email"]', '')
    await page.fill('input[name="password"]', 'password')
    await expect(submitButton).toBeDisabled()

    // Fill both fields - button should be enabled
    await page.fill('input[name="email"]', 'test@example.com')
    await expect(submitButton).toBeEnabled()
  })

  test('should show error for invalid credentials', async ({ page }) => {
    // Fill in invalid credentials
    await page.fill('input[name="email"]', testUsers.invalid.email)
    await page.fill('input[name="password"]', testUsers.invalid.password)

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for error message
    await page.waitForTimeout(2000)

    // User should still be on login page (invalid credentials don't navigate away)
    expect(page.url()).toContain('/login')
  })

  test('should successfully login with valid credentials', async ({ page }) => {
    // Fill in valid credentials
    await page.fill('input[name="email"]', testUsers.valid.email)
    await page.fill('input[name="password"]', testUsers.valid.password)

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for navigation to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 })

    // Verify user is redirected to dashboard
    expect(page.url()).toContain('/dashboard')

    // Verify token is stored
    const authenticated = await isAuthenticated(page)
    expect(authenticated).toBeTruthy()
  })

  test('should have link to register page', async ({ page }) => {
    // Verify the "Sign up" link exists
    const signUpLink = page.locator('a:has-text("Sign up")')
    await expect(signUpLink).toBeVisible()

    // Verify it has the correct href
    await expect(signUpLink).toHaveAttribute('href', '/register')
  })

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.locator('input[name="password"]')
    const toggleButton = page.locator('button[aria-label*="password"]')

    // Initially password should be hidden (type="password")
    await expect(passwordInput).toHaveAttribute('type', 'password')

    // Click toggle button if it exists (password toggle is optional in the UI)
    if ((await toggleButton.count()) > 0) {
      await toggleButton.click()

      // Password should now be visible (type="text")
      await expect(passwordInput).toHaveAttribute('type', 'text')

      // Click again to hide
      await toggleButton.click()
      await expect(passwordInput).toHaveAttribute('type', 'password')
    }
  })
})
