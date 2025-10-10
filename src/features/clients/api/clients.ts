import apiClient from '@/infrastructure/api/axios'

export interface Client {
  id: number
  name: string
  email: string
  phone?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface CreateClientRequest {
  name: string
  email: string
  phone?: string
  notes?: string
}

export interface UpdateClientRequest {
  name?: string
  email?: string
  phone?: string
  notes?: string
}

export interface ClientsListResponse {
  data: Client[]
  total: number
  page: number
  page_size: number
}

export const clientsApi = {
  getClients: async (params?: {
    page?: number
    page_size?: number
    search?: string
  }): Promise<ClientsListResponse> => {
    const response = await apiClient.get('/clients', { params })
    return response.data
  },

  getClientById: async (id: number): Promise<Client> => {
    const response = await apiClient.get(`/clients/${id}`)
    return response.data
  },

  createClient: async (data: CreateClientRequest): Promise<Client> => {
    const response = await apiClient.post('/clients', data)
    return response.data
  },

  updateClient: async (id: number, data: UpdateClientRequest): Promise<Client> => {
    const response = await apiClient.put(`/clients/${id}`, data)
    return response.data
  },

  deleteClient: async (id: number): Promise<void> => {
    await apiClient.delete(`/clients/${id}`)
  },
}
