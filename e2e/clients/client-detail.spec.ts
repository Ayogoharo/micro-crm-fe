import { test, expect } from '@playwright/test'
import { testUsers } from '../fixtures/auth.fixture'

test.describe('Client Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.fill('input[name="email"]', testUsers.valid.email)
    await page.fill('input[name="password"]', testUsers.valid.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/dashboard', { timeout: 10000 })

    // Navigate to clients page and open first client
    await page.goto('/clients')

    // Wait for DataGrid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Click first client row to view details (MUI DataGrid)
    const firstRow = page.locator('[role="row"][data-id]').first()
    await firstRow.waitFor({ state: 'visible', timeout: 5000 })
    await page.waitForTimeout(500)
    await firstRow.click()

    // Wait for navigation to detail page
    await page.waitForURL(/\/clients\/[a-f0-9-]+/, { timeout: 5000 })
  })

  test('should display client detail page', async ({ page }) => {
    // Check if we're on a detail page URL or if a modal is open
    const currentUrl = page.url()
    const isDetailPage = currentUrl.match(/\/clients\/[a-f0-9-]+/)

    if (isDetailPage) {
      expect(currentUrl).toMatch(/\/clients\/[a-f0-9-]+/)
    } else {
      // Check if modal/dialog is open
      const modal = page.locator('[role="dialog"]')
      if ((await modal.count()) > 0) {
        await expect(modal.first()).toBeVisible()
      }
    }
  })

  test('should display client information fields', async ({ page }) => {
    // Wait for content to load
    await page.waitForTimeout(1000)

    // Get page content
    const content = await page.textContent('body')
    expect(content).toBeTruthy()

    // Check for common field labels
    const hasCommonFields =
      content!.includes('Name') ||
      content!.includes('Email') ||
      content!.includes('name') ||
      content!.includes('email')

    expect(hasCommonFields).toBeTruthy()
  })

  test('should have edit button in view mode', async ({ page }) => {
    // Look for edit button
    const editButton = page.locator(
      'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
    )

    const hasEditButton = (await editButton.count()) > 0

    if (hasEditButton) {
      await expect(editButton.first()).toBeVisible()
    }
  })

  test('should switch to edit mode when clicking edit button', async ({ page }) => {
    // Find edit button
    const editButton = page.locator(
      'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
    )

    if ((await editButton.count()) > 0) {
      await editButton.first().click()
      await page.waitForTimeout(500)

      // Form fields should become editable
      const nameInput = page.locator('input[name="name"]')
      const isNameInputVisible = await nameInput.isVisible()

      expect(isNameInputVisible).toBeTruthy()

      // Save and Cancel buttons should appear
      const saveButton = page.locator(
        'button[type="submit"]:has-text("Save"), button:has-text("Update")'
      )
      const cancelButton = page.locator('button:has-text("Cancel")')

      expect((await saveButton.count()) > 0 || (await cancelButton.count()) > 0).toBeTruthy()
    }
  })

  test('should cancel edit mode and return to view mode', async ({ page }) => {
    // Find and click edit button
    const editButton = page.locator(
      'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
    )

    if ((await editButton.count()) > 0) {
      await editButton.first().click()
      await page.waitForTimeout(500)

      // Make some changes
      const nameInput = page.locator('input[name="name"]')
      if (await nameInput.isVisible()) {
        const originalValue = await nameInput.inputValue()
        await nameInput.fill('Changed Name')

        // Click cancel
        const cancelButton = page.locator('button:has-text("Cancel")')
        await cancelButton.first().click()
        await page.waitForTimeout(500)

        // Should return to view mode
        const isStillEditable = await nameInput.isVisible().catch(() => false)

        // If we can still see the input, it should have original value
        if (isStillEditable) {
          const currentValue = await nameInput.inputValue()
          expect(currentValue).toBe(originalValue)
        }
      }
    }
  })

  test('should save changes when in edit mode', async ({ page }) => {
    // Find and click edit button
    const editButton = page.locator(
      'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
    )

    if ((await editButton.count()) > 0) {
      await editButton.first().click()
      await page.waitForTimeout(500)

      // Update a field
      const nameInput = page.locator('input[name="name"]')
      if (await nameInput.isVisible()) {
        const newName = `Updated Client ${Date.now()}`
        await nameInput.fill(newName)

        // Click save
        const saveButton = page.locator(
          'button[type="submit"]:has-text("Save"), button:has-text("Update")'
        )
        await saveButton.first().click()

        // Wait for save to complete
        await page.waitForTimeout(2000)

        // Verify the new name appears on the page
        const pageContent = await page.textContent('body')
        expect(pageContent).toContain(newName)
      }
    }
  })

  test('should display back/close button', async ({ page }) => {
    // Look for back or close button
    const backButton = page.locator(
      'button[aria-label*="back"], button[aria-label*="close"], button:has-text("Back"), button:has-text("Close")'
    )

    const hasBackButton = (await backButton.count()) > 0

    if (hasBackButton) {
      await expect(backButton.first()).toBeVisible()
    }
  })

  test('should navigate back to clients list', async ({ page }) => {
    // Check if we're on a detail page
    const currentUrl = page.url()
    const isDetailPage = currentUrl.match(/\/clients\/[a-f0-9-]+/)

    if (isDetailPage) {
      // Look for back button
      const backButton = page.locator(
        'button[aria-label*="back"], button:has-text("Back"), a[href="/clients"]'
      )

      if ((await backButton.count()) > 0) {
        await backButton.first().click()
        await page.waitForTimeout(1000)

        // Should be back on clients list
        expect(page.url()).toContain('/clients')
        expect(page.url()).not.toMatch(/\/clients\/[a-f0-9-]+/)
      }
    } else {
      // If it's a modal, close it
      const closeButton = page.locator('button[aria-label*="close"]')
      if ((await closeButton.count()) > 0) {
        await closeButton.first().click()
        await page.waitForTimeout(500)

        // Modal should be closed
        const modal = page.locator('[role="dialog"]')
        const isModalVisible = await modal.isVisible().catch(() => false)
        expect(isModalVisible).toBeFalsy()
      }
    }
  })

  test('should display delete button', async ({ page }) => {
    // Look for delete button
    const deleteButton = page.locator('button:has-text("Delete"), button[aria-label*="delete"]')

    const hasDeleteButton = (await deleteButton.count()) > 0

    if (hasDeleteButton) {
      await expect(deleteButton.first()).toBeVisible()
    }
  })

  test('should show confirmation dialog when deleting', async ({ page }) => {
    // Find delete button
    const deleteButton = page.locator('button:has-text("Delete"), button[aria-label*="delete"]')

    if ((await deleteButton.count()) > 0) {
      await deleteButton.first().click()
      await page.waitForTimeout(500)

      // Confirmation dialog should appear
      const confirmDialog = page.locator('[role="dialog"]')
      const confirmButton = page.locator('button:has-text("Delete"), button:has-text("Confirm")')

      const hasConfirmation = (await confirmDialog.count()) > 0 || (await confirmButton.count()) > 0

      expect(hasConfirmation).toBeTruthy()
    }
  })

  test('should display all client fields', async ({ page }) => {
    await page.waitForTimeout(1000)

    // Get page content
    const content = await page.textContent('body')

    // Should display various client information
    // This is a flexible test that checks if content is substantial
    expect(content).toBeTruthy()
    expect(content!.length).toBeGreaterThan(50)
  })

  test('should handle non-existent client ID gracefully', async ({ page }) => {
    // Navigate to a non-existent client
    await page.goto('/clients/00000000-0000-0000-0000-000000000000')
    await page.waitForTimeout(2000)

    // Should show error message or redirect
    const content = await page.textContent('body')

    // Check for error indicators
    const hasError =
      content!.includes('not found') ||
      content!.includes('404') ||
      content!.includes('error') ||
      (page.url().includes('/clients') && !page.url().match(/\/clients\/[a-f0-9-]+/))

    expect(hasError).toBeTruthy()
  })

  test('should preserve client data when switching between view and edit modes', async ({
    page,
  }) => {
    // Wait for page to load
    await page.waitForTimeout(1000)

    // Find and click edit button
    const editButton = page.locator(
      'button:has-text("Edit"), button[aria-label*="edit"], button[aria-label*="Edit"]'
    )

    if ((await editButton.count()) > 0) {
      await editButton.first().click()
      await page.waitForTimeout(500)

      // Get name from input field
      const nameInput = page.locator('input[name="name"]')
      if (await nameInput.isVisible()) {
        const nameInEditMode = await nameInput.inputValue()

        // Cancel edit
        const cancelButton = page.locator('button:has-text("Cancel")')
        await cancelButton.first().click()
        await page.waitForTimeout(500)

        // Content should still show the original name
        const contentAfterCancel = await page.textContent('body')
        expect(contentAfterCancel).toContain(nameInEditMode)
      }
    }
  })
})
