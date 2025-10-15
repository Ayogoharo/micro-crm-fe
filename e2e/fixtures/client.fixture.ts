import { Page } from '@playwright/test'

/**
 * Test data for client tests
 */
export const testClients = {
  valid: {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    address: '123 Main St, City, Country',
    notes: 'VIP client',
  },
  updated: {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+9876543210',
    address: '456 Oak Ave, Town, Country',
    notes: 'Updated notes',
  },
  minimal: {
    name: 'Minimal Client',
    email: 'minimal@example.com',
  },
}

/**
 * Helper function to create a new client via UI
 */
export async function createClientViaUI(
  page: Page,
  client: {
    name: string
    email: string
    phone?: string
    address?: string
    notes?: string
  }
) {
  // Navigate to clients page
  await page.goto('/clients')

  // Click "Add Client" button
  await page.click('button:has-text("Add Client")')

  // Wait for dialog/form to appear
  await page.waitForSelector('input[name="name"]', { timeout: 5000 })

  // Fill in the form
  await page.fill('input[name="name"]', client.name)
  await page.fill('input[name="email"]', client.email)

  if (client.phone) {
    await page.fill('input[name="phone"]', client.phone)
  }

  if (client.address) {
    await page.fill('input[name="address"]', client.address)
  }

  if (client.notes) {
    await page.fill('textarea[name="notes"]', client.notes)
  }

  // Submit the form
  await page.click('button[type="submit"]:has-text("Save")')

  // Wait for success message or navigation
  await page.waitForTimeout(1000)
}

/**
 * Helper function to search for a client
 */
export async function searchClient(page: Page, searchTerm: string) {
  await page.goto('/clients')
  await page.fill('input[placeholder*="Search"]', searchTerm)
  await page.waitForTimeout(500) // Wait for debounce
}

/**
 * Helper function to delete a client via UI
 */
export async function deleteClientViaUI(page: Page, clientName: string) {
  await page.goto('/clients')

  // Find the client row
  const row = page.locator(`tr:has-text("${clientName}")`)

  // Click delete button in the row
  await row.locator('button[aria-label*="delete"]').click()

  // Confirm deletion in dialog
  await page.click('button:has-text("Delete")')

  // Wait for deletion to complete
  await page.waitForTimeout(1000)
}

/**
 * Helper function to get client count from the page
 */
export async function getClientCount(page: Page): Promise<number> {
  await page.goto('/clients')
  await page.waitForSelector('table tbody tr', { timeout: 5000 })

  const rows = await page.locator('table tbody tr').count()
  return rows
}

/**
 * Helper function to navigate to client detail page
 */
export async function navigateToClientDetail(page: Page, clientName: string) {
  await page.goto('/clients')

  // Find and click the client row
  const row = page.locator(`tr:has-text("${clientName}")`)
  await row.click()

  // Wait for navigation to detail page
  await page.waitForURL(/\/clients\/[a-f0-9-]+/, { timeout: 5000 })
}
