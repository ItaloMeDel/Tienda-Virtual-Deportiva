import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000
})

API.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (error) {
    console.warn('Error reading token from localStorage:', error)
  }
  return config
}, (error) => {
  return Promise.reject(error)
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  me: () => API.get('/auth/me')
}

export const productAPI = {
  getAll: (filters = {}) => API.get('/products', { params: filters }),
  getById: (id) => API.get(`/products/${id}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`)
}

export const cartAPI = {
  getCart: () => API.get('/cart'),
  addItem: (data) => API.post('/cart/items', data),
  removeItem: (itemId) => API.delete(`/cart/items/${itemId}`),
  updateItem: (itemId, data) => API.patch(`/cart/items/${itemId}`, data),
  getTotal: (coupon) => API.get('/cart/total', { params: { coupon } })
}

export const orderAPI = {
  create: (data) => API.post('/orders', data),
  getById: (id) => API.get(`/orders/${id}`),
  getUserOrders: (params = {}) => API.get('/orders/user', { params }),
  updateStatus: (id, data) => API.patch(`/orders/${id}/status`, data)
}

export default API
