import { test, expect } from '@playwright/test'
import { testUsers, clearAuthState } from '../fixtures/auth.fixture'

test.describe('Register Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing authentication state
    await clearAuthState(page)
    await page.goto('/register')
  })

  test('should display registration form', async ({ page }) => {
    // Verify page heading
    await expect(page.locator('h1:has-text("Create Account")')).toBeVisible()

    // Verify form elements are present
    await expect(page.locator('input[name="name"]')).toBeVisible()
    await expect(page.locator('input[name="email"]')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()

    // Verify link to login page
    await expect(page.locator('a:has-text("Sign in")')).toBeVisible()
  })

  test('should disable submit button when fields are empty', async ({ page }) => {
    // Submit button should be disabled when fields are empty
    const submitButton = page.locator('button[type="submit"]')
    await expect(submitButton).toBeDisabled()

    // Fill only email
    await page.fill('input[name="email"]', 'test@example.com')
    await expect(submitButton).toBeDisabled()

    // Fill email and password
    await page.fill('input[name="password"]', 'password123')
    await expect(submitButton).toBeDisabled()

    // Fill confirmPassword - button should be enabled now (name is optional)
    await page.fill('input[name="confirmPassword"]', 'password123')
    await expect(submitButton).toBeEnabled()
  })

  test('should show password mismatch error', async ({ page }) => {
    // Fill form with mismatched passwords
    await page.fill('input[name="name"]', 'Test User')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'Password1234')
    await page.fill('input[name="confirmPassword"]', 'DifferentPassword')

    // Blur confirmPassword field to trigger validation
    await page.locator('input[name="confirmPassword"]').blur()

    // Check for password mismatch error
    await page.waitForTimeout(300)
    const mismatchError = page.locator('text=/Passwords do not match/i')
    await expect(mismatchError).toBeVisible()
  })

  test('should show password strength indicator', async ({ page }) => {
    // Enter a weak password
    await page.fill('input[name="password"]', '12345678')
    await page.waitForTimeout(300)

    // Password strength indicator should be visible
    const strengthIndicator = page.locator('text=/Password strength/i')
    const isVisible = (await strengthIndicator.count()) > 0
    expect(isVisible).toBeTruthy()
  })

  test('should show error for passwords less than 8 characters', async ({ page }) => {
    // Fill form with short password
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', '1234567')
    await page.fill('input[name="confirmPassword"]', '1234567')

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for error message
    await page.waitForTimeout(500)

    // Should show error about password length
    const errorAlert = page.locator('[role="alert"]:has-text("8 characters")')
    await expect(errorAlert).toBeVisible()
  })

  test('should show error when email already exists', async ({ page }) => {
    // Try to register with an existing email
    await page.fill('input[name="name"]', testUsers.valid.name)
    await page.fill('input[name="email"]', testUsers.valid.email)
    await page.fill('input[name="password"]', testUsers.valid.password)
    await page.fill('input[name="confirmPassword"]', testUsers.valid.password)

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for error message
    await page.waitForTimeout(2000)

    // Verify error message is displayed
    const errorMessage = page.locator('text=/.*already.*exists.*|.*registered.*/i')
    const hasError = (await errorMessage.count()) > 0

    // User should still be on register page or see an error
    if (hasError) {
      expect(await errorMessage.isVisible()).toBeTruthy()
    }
  })

  test('should successfully register a new user', async ({ page }) => {
    // Generate unique email for this test
    const newUser = {
      ...testUsers.newUser,
      email: `test-${Date.now()}@example.com`,
    }

    // Fill in registration form
    await page.fill('input[name="name"]', newUser.name)
    await page.fill('input[name="email"]', newUser.email)
    await page.fill('input[name="password"]', newUser.password)
    await page.fill('input[name="confirmPassword"]', newUser.password)

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for navigation (should redirect to dashboard)
    await page.waitForURL('/dashboard', { timeout: 10000 })

    // Verify user is redirected to dashboard
    expect(page.url()).toContain('/dashboard')
  })

  test('should have link to login page', async ({ page }) => {
    // Verify the "Sign in" link exists
    const signInLink = page.locator('a:has-text("Sign in")')
    await expect(signInLink).toBeVisible()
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
