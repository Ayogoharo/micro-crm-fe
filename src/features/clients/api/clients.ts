import apiClient from '@/infrastructure/api/axios'

/**
 * Client entity interface matching backend response
 */
export interface Client {
  id: string // UUID from backend
  name: string
  email: string | null
  phone: string | null
  notes: string | null
  userId: string // UUID of the owner
  createdAt: string // ISO date string
  updatedAt: string // ISO date string
}

/**
 * Request payload for creating a new client
 * Only name is required, all other fields are optional
 */
export interface CreateClientRequest {
  name: string
  email?: string
  phone?: string
  notes?: string
}

/**
 * Request payload for updating an existing client
 * All fields are optional (partial update)
 */
export interface UpdateClientRequest {
  name?: string
  email?: string
  phone?: string
  notes?: string
}

/**
 * Paginated list response from backend
 */
export interface ClientsListResponse {
  data: Client[]
  total: number
  page: number
  limit: number
}

/**
 * Query parameters for listing clients
 */
export interface GetClientsParams {
  page?: number
  limit?: number
  search?: string
}

/**
 * Clients API service
 * All endpoints require authentication (JWT token in headers)
 */
export const clientsApi = {
  /**
   * Get paginated list of clients for authenticated user
   * @param params - Pagination and search parameters
   * @returns Paginated list of clients
   */
  getClients: async (params?: GetClientsParams): Promise<ClientsListResponse> => {
    const response = await apiClient.get('/clients', { params })
    return response.data
  },

  /**
   * Get a single client by ID
   * @param id - Client UUID
   * @returns Client details
   * @throws 404 if client not found or doesn't belong to user
   */
  getClientById: async (id: string): Promise<Client> => {
    const response = await apiClient.get(`/clients/${id}`)
    return response.data
  },

  /**
   * Create a new client
   * @param data - Client data (only name is required)
   * @returns Created client with generated ID and timestamps
   */
  createClient: async (data: CreateClientRequest): Promise<Client> => {
    const response = await apiClient.post('/clients', data)
    return response.data
  },

  /**
   * Update an existing client (partial update)
   * @param id - Client UUID
   * @param data - Fields to update
   * @returns Updated client
   * @throws 404 if client not found or doesn't belong to user
   */
  updateClient: async (id: string, data: UpdateClientRequest): Promise<Client> => {
    const response = await apiClient.patch(`/clients/${id}`, data)
    return response.data
  },

  /**
   * Delete a client permanently
   * @param id - Client UUID
   * @returns void (204 No Content)
   * @throws 404 if client not found or doesn't belong to user
   */
  deleteClient: async (id: string): Promise<void> => {
    await apiClient.delete(`/clients/${id}`)
  },
}
