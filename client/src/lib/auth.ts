import api from './api.js'

export const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password })
  localStorage.setItem('accessToken', data.accessToken)
}

export const logout = async () => {
  await api.post('/auth/logout')
  localStorage.removeItem('accessToken')
  window.location.href = '/login'
}

export const isAuthenticated = () => {
  return !!localStorage.getItem('accessToken')
}
