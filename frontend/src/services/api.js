import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials)
}

// Swipe API calls  
export const swipeAPI = {
  getPotential: () => api.get('/api/swipes/potential'),
  swipe: (data) => api.post('/api/swipes', data)
}

// Message API calls
export const messageAPI = {
  send: (data) => api.post('/api/messages', data),
  getMessages: (matchId) => api.get(`/api/messages/${matchId}`)
}

export default api
