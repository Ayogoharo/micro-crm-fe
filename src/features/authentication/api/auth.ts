import apiClient from '@/infrastructure/api/axios'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name?: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: {
    id: number
    email: string
    name?: string
  }
}

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', data)
    return response.data
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    // Backend only accepts email and password
    const { name: _name, ...registerData } = data
    const response = await apiClient.post('/auth/register', registerData)
    return response.data
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/profile')
    return response.data
  },

  logout: async () => {
    // Backend doesn't have logout endpoint - just clear token client-side
    localStorage.removeItem('token')
    return { success: true }
  },
}
