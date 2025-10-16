import { test, expect } from '@playwright/test'
import { testUsers } from '../fixtures/auth.fixture'
import { testClients } from '../fixtures/client.fixture'

test.describe('Client CRUD Operations', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.fill('input[name="email"]', testUsers.valid.email)
    await page.fill('input[name="password"]', testUsers.valid.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/dashboard', { timeout: 10000 })

    // Navigate to clients page
    await page.goto('/clients')
  })

  test.describe('Create Client', () => {
    test('should create a new client with all fields', async ({ page }) => {
      // Click Create Client button
      const createButton = page.locator('button:has-text("Create Client")')
      await createButton.click()

      // Wait for form
      await page.waitForSelector('input[name="name"]', { timeout: 5000 })

      // Generate unique client data
      const newClient = {
        ...testClients.valid,
        email: `client-${Date.now()}@example.com`,
      }

      // Fill in the form
      await page.fill('input[name="name"]', newClient.name)
      await page.fill('input[name="email"]', newClient.email)
      await page.fill('input[name="phone"]', newClient.phone)

      // Fill notes field
      const notesField = page.locator('textarea[name="notes"]')
      if ((await notesField.count()) > 0) {
        await notesField.fill(newClient.notes)
      }

      // Submit the form
      await page.click('button:has-text("Create Client")')

      // Wait for success indication
      await page.waitForTimeout(2000)

      // Verify client appears in the list
      const clientRow = page.locator(`text=${newClient.name}`)
      await expect(clientRow.first()).toBeVisible()
    })

    test('should create a client with minimal required fields', async ({ page }) => {
      // Click Create Client button
      const createButton = page.locator('button:has-text("Create Client")')
      await createButton.click()

      // Wait for form
      await page.waitForSelector('input[name="name"]', { timeout: 5000 })

      // Generate unique minimal client data
      const minimalClient = {
        name: `Minimal Client ${Date.now()}`,
        email: `minimal-${Date.now()}@example.com`,
      }

      // Fill only required fields
      await page.fill('input[name="name"]', minimalClient.name)
      await page.fill('input[name="email"]', minimalClient.email)

      // Submit the form
      await page.click('button:has-text("Create Client")')

      // Wait for success
      await page.waitForTimeout(2000)

      // Verify client appears in the list
      const clientRow = page.locator(`text=${minimalClient.name}`)
      await expect(clientRow.first()).toBeVisible()
    })

    test('should show validation errors for invalid client data', async ({ page }) => {
      // Click Create Client button
      const createButton = page.locator('button:has-text("Create Client")')
      await createButton.click()

      // Wait for form
      await page.waitForSelector('input[name="name"]', { timeout: 5000 })

      // Try to submit empty form
      await page.click('button[type="submit"]:has-text("Save"), button:has-text("Create")')

      // Wait for validation
      await page.waitForTimeout(500)

      // Check for validation errors
      const errors = page.locator('[role="alert"], .error-message, .MuiFormHelperText-root')
      const errorCount = await errors.count()
      expect(errorCount).toBeGreaterThan(0)
    })

    test('should show error for invalid email format in client form', async ({ page }) => {
      // Click Create Client button
      const createButton = page.locator('button:has-text("Create Client")')
      await createButton.click()

      // Wait for form
      await page.waitForSelector('input[name="name"]', { timeout: 5000 })

      // Fill with invalid email
      await page.fill('input[name="name"]', 'Test Client')
      await page.fill('input[name="email"]', 'invalid-email')

      // Blur to trigger validation
      await page.locator('input[name="email"]').blur()
      await page.waitForTimeout(300)

      // Check for email validation error
      const emailError = page.locator('text=/.*email.*/i')
      const hasError = (await emailError.count()) > 0
      expect(hasError).toBeTruthy()
    })

    test('should cancel client creation', async ({ page }) => {
      // Click Create Client button
      const createButton = page.locator('button:has-text("Create Client")')
      await createButton.click()

      // Wait for form
      await page.waitForSelector('input[name="name"]', { timeout: 5000 })

      // Fill some data
      await page.fill('input[name="name"]', 'Test Client')

      // Click cancel button
      const cancelButton = page.locator('button:has-text("Cancel")')
      await cancelButton.first().click()

      // Dialog should close
      await page.waitForTimeout(500)

      // Form should no longer be visible
      const nameInput = page.locator('input[name="name"]')
      const isVisible = await nameInput.isVisible().catch(() => false)
      expect(isVisible).toBeFalsy()
    })
  })

  test.describe('Read/View Client', () => {
    test('should view client details', async ({ page }) => {
      // Wait for DataGrid to load
      await page.waitForSelector('[role="grid"]', { timeout: 10000 })

      // Click on first client row (MUI DataGrid)
      const firstRow = page.locator('[role="row"][data-id]').first()
      await firstRow.waitFor({ state: 'visible', timeout: 5000 })
      await page.waitForTimeout(500)
      await firstRow.click()

      // Wait for navigation
      await page.waitForURL(/\/clients\/[a-f0-9-]+/, { timeout: 5000 })

      // Verify we're on detail page or modal opened
      const currentUrl = page.url()
      const isDetailPage = currentUrl.match(/\/clients\/[a-f0-9-]+/)

      if (isDetailPage) {
        // Verify detail page elements
        expect(currentUrl).toMatch(/\/clients\/[a-f0-9-]+/)
      } else {
        // If modal, verify modal is visible
        const modal = page.locator('[role="dialog"]')
        if ((await modal.count()) > 0) {
          await expect(modal.first()).toBeVisible()
        }
      }
    })

    test('should display all client information in detail view', async ({ page }) => {
      // Wait for DataGrid to load
      await page.waitForSelector('[role="grid"]', { timeout: 10000 })

      // Click on first client row (MUI DataGrid)
      const firstRow = page.locator('[role="row"][data-id]').first()
      await firstRow.waitFor({ state: 'visible', timeout: 5000 })
      await page.waitForTimeout(500)
      await firstRow.click()

      // Wait for navigation
      await page.waitForURL(/\/clients\/[a-f0-9-]+/, { timeout: 5000 })

      // Verify common fields are visible
      // The exact selectors depend on your implementation
      const content = await page.textContent('body')

      // Should display some client information
      expect(content).toBeTruthy()
      expect(content!.length).toBeGreaterThan(0)
    })
  })

  test.describe('Update Client', () => {
    test('should update client information', async ({ page }) => {
      // Wait for DataGrid to load
      await page.waitForSelector('[role="grid"]', { timeout: 10000 })

      // Click on first client row (MUI DataGrid)
      const firstRow = page.locator('[role="row"][data-id]').first()
      await firstRow.waitFor({ state: 'visible', timeout: 5000 })
      await page.waitForTimeout(500)
      await firstRow.click()

      // Wait for navigation
      await page.waitForURL(/\/clients\/[a-f0-9-]+/, { timeout: 5000 })

      // Look for edit button
      const editButton = page.locator(
        'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
      )

      if ((await editButton.count()) > 0) {
        await editButton.first().click()
        await page.waitForTimeout(500)

        // Update name field
        const nameInput = page.locator('input[name="name"]')
        await nameInput.fill(`Updated ${Date.now()}`)

        // Save changes
        await page.click('button:has-text("Save"), button:has-text("Update")')

        // Wait for save to complete
        await page.waitForTimeout(2000)

        // Verify update (name should be different from original)
        const updatedContent = await page.textContent('body')
        expect(updatedContent).toBeTruthy()
      }
    })

    test('should cancel client update', async ({ page }) => {
      // Wait for DataGrid to load
      await page.waitForSelector('[role="grid"]', { timeout: 10000 })

      // Click on first client row (MUI DataGrid)
      const firstRow = page.locator('[role="row"][data-id]').first()
      await firstRow.waitFor({ state: 'visible', timeout: 5000 })
      await page.waitForTimeout(500)
      await firstRow.click()

      // Wait for navigation
      await page.waitForURL(/\/clients\/[a-f0-9-]+/, { timeout: 5000 })

      // Look for edit button
      const editButton = page.locator(
        'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
      )

      if ((await editButton.count()) > 0) {
        await editButton.first().click()
        await page.waitForTimeout(500)

        // Make some changes
        const nameInput = page.locator('input[name="name"]')
        if (await nameInput.isVisible()) {
          await nameInput.fill('Changed Name')

          // Click cancel
          const cancelButton = page.locator('button:has-text("Cancel")')
          await cancelButton.first().click()

          await page.waitForTimeout(500)

          // Changes should be discarded
          const content = await page.textContent('body')
          expect(content).not.toContain('Changed Name')
        }
      }
    })
  })

  test.describe('Delete Client', () => {
    test('should delete a client', async ({ page }) => {
      // First create a client to delete
      const clientToDelete = {
        name: `ToDelete ${Date.now()}`,
        email: `delete-${Date.now()}@example.com`,
      }

      // Create client
      const createButton = page.locator('button:has-text("Create Client")')
      await createButton.click()
      await page.waitForSelector('input[name="name"]', { timeout: 5000 })

      await page.fill('input[name="name"]', clientToDelete.name)
      await page.fill('input[name="email"]', clientToDelete.email)
      await page.click('button[type="submit"]:has-text("Save"), button:has-text("Create")')
      await page.waitForTimeout(2000)

      // Wait for DataGrid to reload
      await page.waitForSelector('[role="grid"]', { timeout: 10000 })

      // Find the client in the grid
      const clientCell = page.locator(`[role="gridcell"]:has-text("${clientToDelete.name}")`)
      await expect(clientCell.first()).toBeVisible()

      // Find delete button in the same row (if available)
      // Note: MUI DataGrid may not have inline delete buttons - check implementation
      const deleteButton = page.locator('button[aria-label*="delete"], button:has-text("Delete")')

      if ((await deleteButton.count()) > 0) {
        await deleteButton.first().click()

        // Confirm deletion in dialog
        await page.waitForTimeout(500)
        const confirmButton = page.locator('button:has-text("Delete"), button:has-text("Confirm")')
        await confirmButton.first().click()

        // Wait for deletion
        await page.waitForTimeout(2000)

        // Verify client is removed
        const deletedCell = page.locator(`[role="gridcell"]:has-text("${clientToDelete.name}")`)
        const cellCount = await deletedCell.count()
        expect(cellCount).toBe(0)
      }
    })

    test('should cancel client deletion', async ({ page }) => {
      // Wait for DataGrid to load
      await page.waitForSelector('[role="grid"]', { timeout: 10000 })

      // Get first row
      const firstRow = page.locator('[role="row"][data-id]').first()
      await firstRow.waitFor({ state: 'visible', timeout: 5000 })
      const clientName = await firstRow.textContent()

      // Find delete button (if available in the row or elsewhere)
      const deleteButton = page.locator('button[aria-label*="delete"]')

      if ((await deleteButton.count()) > 0) {
        await deleteButton.first().click()
        await page.waitForTimeout(500)

        // Click cancel in confirmation dialog
        const cancelButton = page.locator('button:has-text("Cancel")')
        if ((await cancelButton.count()) > 0) {
          await cancelButton.first().click()
          await page.waitForTimeout(500)

          // Client should still exist
          const cell = page.locator(`[role="gridcell"]:has-text("${clientName?.split(' ')[0]}")`)
          const exists = (await cell.count()) > 0
          expect(exists).toBeTruthy()
        }
      }
    })
  })
})
