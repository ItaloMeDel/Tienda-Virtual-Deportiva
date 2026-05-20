import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/store'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

export const useAuth = () => {
  const { user, token, setUser, setToken, logout } = useStore()
  const navigate = useNavigate()

  const register = async (data) => {
    try {
      const res = await authAPI.register(data)
      setUser(res.data.data.user)
      setToken(res.data.data.token)
      toast.success('Registro exitoso')
      navigate('/dashboard')
      return res.data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al registrarse')
      throw error
    }
  }

  const login = async (data) => {
    try {
      const res = await authAPI.login(data)
      setUser(res.data.data.user)
      setToken(res.data.data.token)
      toast.success('Login exitoso')
      navigate('/dashboard')
      return res.data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al iniciar sesión')
      throw error
    }
  }

  return { user, token, register, login, logout, isAuthenticated: !!token }
}

export const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${import.meta.env.VITE_API_URL}${url}`)
        if (!res.ok) throw new Error('Error al cargar')
        const json = await res.json()
        setData(json.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [url])

  return { data, loading, error }
}

export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(error)
      return initialValue
    }
  })

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(error)
    }
  }

  return [storedValue, setValue]
}
export { default as useChat } from './useChat'
