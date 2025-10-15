import { test, expect } from '@playwright/test'
import { testUsers } from '../fixtures/auth.fixture'

test.describe('Clients List Page', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.fill('input[name="email"]', testUsers.valid.email)
    await page.fill('input[name="password"]', testUsers.valid.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/dashboard', { timeout: 10000 })

    // Navigate to clients page
    await page.goto('/clients')

    // Wait for page to load
    await page.waitForTimeout(2000)
  })

  test('should display clients page', async ({ page }) => {
    // Verify we're on the clients page
    expect(page.url()).toContain('/clients')

    // Verify page heading
    const heading = page.locator('h1:has-text("Clients")')
    await expect(heading).toBeVisible()
  })

  test('should display data grid with clients', async ({ page }) => {
    // Wait for data grid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Verify data grid is visible
    const dataGrid = page.locator('[role="grid"]')
    await expect(dataGrid).toBeVisible()

    // Verify columns exist
    const columns = page.locator('[role="columnheader"]')
    const columnCount = await columns.count()
    expect(columnCount).toBeGreaterThan(0)
  })

  test('should display "Create Client" button', async ({ page }) => {
    // Look for create client button
    const createButton = page.locator('button:has-text("Create Client")')
    await expect(createButton).toBeVisible()
  })

  test('should navigate to create client page when clicking create button', async ({ page }) => {
    // Click create client button
    const createButton = page.locator('button:has-text("Create Client")')
    await createButton.click()

    // Wait for navigation
    await page.waitForURL('/clients/create', { timeout: 5000 })

    // Verify we're on the create page
    expect(page.url()).toContain('/clients/create')
  })

  test('should display search functionality', async ({ page }) => {
    // Look for search input
    const searchInput = page.locator('input[placeholder*="Search"]')
    await expect(searchInput).toBeVisible()
  })

  test('should filter clients by search term', async ({ page }) => {
    // Wait for data grid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Get initial row count (MUI DataGrid uses role="row")
    const initialRows = await page.locator('[role="row"][data-id]').count()
    expect(initialRows).toBeGreaterThan(0)

    // Search for a specific client
    const searchInput = page.locator('input[placeholder*="Search"]')
    await searchInput.fill('Client 1')

    // Wait for debounce and filtering
    await page.waitForTimeout(1500)

    // Get filtered row count
    const filteredRows = await page.locator('[role="row"][data-id]').count()

    // Should show fewer results (clients matching "Client 1")
    expect(filteredRows).toBeLessThan(initialRows)
    expect(filteredRows).toBeGreaterThan(0)
  })

  test('should display pagination controls', async ({ page }) => {
    // MUI DataGrid pagination
    const pagination = page.locator('.MuiTablePagination-root')
    await expect(pagination).toBeVisible()
  })

  test('should navigate between pages if multiple pages exist', async ({ page }) => {
    // Wait for data grid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Look for next page button
    const nextButton = page.locator('button[aria-label="Go to next page"]')

    if (await nextButton.isEnabled()) {
      // Get first row data before navigation
      const firstRowBefore = await page.locator('[role="row"][data-id]').first().textContent()

      // Click next page
      await nextButton.click()
      await page.waitForTimeout(1000)

      // Get first row data after navigation
      const firstRowAfter = await page.locator('[role="row"][data-id]').first().textContent()

      // Content should be different on page 2
      expect(firstRowAfter).not.toBe(firstRowBefore)
    }
  })

  test('should navigate to client detail on row click', async ({ page }) => {
    // Wait for data grid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Get first client row (MUI DataGrid)
    const firstRow = page.locator('[role="row"][data-id]').first()
    await firstRow.click()

    // Wait for navigation
    await page.waitForTimeout(1000)

    // Verify navigation to detail page
    const currentUrl = page.url()
    const isDetailPage = currentUrl.match(/\/clients\/[a-f0-9-]+/)
    expect(isDetailPage).toBeTruthy()
  })

  test('should display proper column headers', async ({ page }) => {
    // Wait for grid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Get all column headers (MUI DataGrid)
    const headers = page.locator('[role="columnheader"]')
    const headerTexts = await headers.allTextContents()

    // Should have Name, Email, Phone columns
    const hasNameColumn = headerTexts.some(text => /name/i.test(text))
    const hasEmailColumn = headerTexts.some(text => /email/i.test(text))
    const hasPhoneColumn = headerTexts.some(text => /phone/i.test(text))

    expect(hasNameColumn).toBeTruthy()
    expect(hasEmailColumn).toBeTruthy()
    expect(hasPhoneColumn).toBeTruthy()
  })

  test('should display client data in rows', async ({ page }) => {
    // Wait for data grid to load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Get client rows
    const rows = page.locator('[role="row"][data-id]')
    const rowCount = await rows.count()

    // Should have at least one client
    expect(rowCount).toBeGreaterThan(0)

    // First row should contain client data
    const firstRowText = await rows.first().textContent()
    expect(firstRowText).toBeTruthy()
    expect(firstRowText!.length).toBeGreaterThan(0)
  })

  test('should maintain state after navigation and return', async ({ page }) => {
    // Wait for initial load
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Get current page data
    const initialData = await page.locator('[role="row"][data-id]').first().textContent()

    // Navigate away
    await page.goto('/dashboard')
    await page.waitForTimeout(500)

    // Navigate back
    await page.goto('/clients')
    await page.waitForTimeout(2000)

    // Wait for grid to load again
    await page.waitForSelector('[role="grid"]', { timeout: 10000 })

    // Page should load successfully again
    const dataGrid = page.locator('[role="grid"]')
    await expect(dataGrid).toBeVisible()

    // Should show the same data (first page)
    const returnedData = await page.locator('[role="row"][data-id]').first().textContent()
    expect(returnedData).toBe(initialData)
  })
})
