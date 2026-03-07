import axios from 'axios'

// Create an axios instance with our base URL and default headers
// All requests will use this instance so we only configure it once
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Important — allows cookies (refresh token) to be sent cross-origin
  withCredentials: true,
})

// Request interceptor — runs before every request
// Attaches the access token from memory to the Authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — runs after every response
// If we get a 401, attempt to refresh the token and retry the request
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // _retry flag prevents infinite loops if refresh itself returns 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        // Attempt to get a new access token using the refresh token cookie
        const { data } = await api.post('/auth/refresh')
        localStorage.setItem('accessToken', data.accessToken)

        // Retry the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return api(originalRequest)
      } catch {
        // Refresh failed — clear token and redirect to login
        localStorage.removeItem('accessToken')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default api
