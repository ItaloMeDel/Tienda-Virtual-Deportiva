import { AppError } from '../middlewares/errorHandler.js'

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password) => {
  if (password.length < 6) {
    throw new AppError('Contraseña debe tener al menos 6 caracteres', 400)
  }
  return true
}

export const validatePrice = (price) => {
  if (isNaN(price) || price < 0) {
    throw new AppError('Precio inválido', 400)
  }
  return true
}

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  return input.trim().replace(/[<>]/g, '')
}

export const paginate = (page, limit) => {
  const pageNum = Math.max(1, parseInt(page) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10))
  return {
    page: pageNum,
    limit: limitNum,
    offset: (pageNum - 1) * limitNum
  }
}
