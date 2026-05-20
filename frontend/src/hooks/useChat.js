import { useCallback, useEffect, useMemo, useState } from 'react'
import chatService from '../services/chatService'

const STORAGE_KEY = 'sportstore_chat_state'

const createSessionId = () => {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  return `chat_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

const welcomeMessage = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hola, soy el asistente de la tienda deportiva. Puedo ayudarte con productos, stock, precios, marcas, categorias, promociones y tus pedidos.',
  timestamp: new Date().toISOString()
}

const readInitialState = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      sessionId: stored.sessionId || createSessionId(),
      messages: stored.messages?.length ? stored.messages : [welcomeMessage]
    }
  } catch (error) {
    return { sessionId: createSessionId(), messages: [welcomeMessage] }
  }
}

export const useChat = () => {
  const initialState = useMemo(readInitialState, [])
  const [sessionId, setSessionId] = useState(initialState.sessionId)
  const [messages, setMessages] = useState(initialState.messages)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sessionId,
      messages: messages.slice(-20)
    }))
  }, [messages, sessionId])

  const sendMessage = useCallback(async (rawMessage) => {
    const content = rawMessage.trim()
    if (!content || isLoading) return

    const userMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    }

    setMessages((current) => [...current, userMessage])
    setIsLoading(true)
    setError('')

    try {
      const recentHistory = messages.slice(-8).map((message) => ({
        role: message.role,
        content: message.content
      }))

      const { data } = await chatService.sendMessage({
        message: content,
        sessionId,
        history: recentHistory
      })

      if (data.sessionId && data.sessionId !== sessionId) {
        setSessionId(data.sessionId)
      }

      setMessages((current) => [...current, {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: data.message,
        sources: data.sources || [],
        timestamp: data.timestamp || new Date().toISOString()
      }])
    } catch (requestError) {
      const fallback = requestError.response?.data?.message || 'No pude conectar con el asistente. Revisa tu conexion e intenta de nuevo.'
      setError(fallback)
      setMessages((current) => [...current, {
        id: `assistant_error_${Date.now()}`,
        role: 'assistant',
        content: fallback,
        isError: true,
        timestamp: new Date().toISOString()
      }])
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, messages, sessionId])

  const clearChat = useCallback(async () => {
    try {
      await chatService.clearHistory(sessionId)
    } catch (error) {
      // El historial local se limpia aunque el backend no este disponible.
    }
    const nextSession = createSessionId()
    setSessionId(nextSession)
    setMessages([{ ...welcomeMessage, timestamp: new Date().toISOString() }])
    setError('')
  }, [sessionId])

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat
  }
}

export default useChat
