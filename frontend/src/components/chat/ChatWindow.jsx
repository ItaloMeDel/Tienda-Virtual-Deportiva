import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiRefreshCw, FiSend, FiShield } from 'react-icons/fi'
import useChat from '../../hooks/useChat'
import ChatMessage from './ChatMessage'
import FloatingChatButton from './FloatingChatButton'
import TypingIndicator from './TypingIndicator'

const ChatWindow = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const scrollRef = useRef(null)
  const { messages, isLoading, sendMessage, clearChat } = useChat()

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth'
    })
  }, [messages, isLoading, isOpen])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!draft.trim()) return
    sendMessage(draft)
    setDraft('')
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="fixed bottom-24 right-4 z-50 flex h-[min(680px,calc(100vh-120px))] w-[calc(100vw-32px)] max-w-[410px] flex-col overflow-hidden rounded-2xl border border-white/40 bg-slate-50/95 shadow-2xl shadow-slate-900/20 backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-950/95 sm:right-6"
          >
            <header className="flex items-center justify-between border-b border-white/50 bg-gradient-to-r from-slate-950 via-blue-950 to-cyan-800 px-5 py-4 text-white dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/20">
                    <FiShield />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold leading-tight">Asistente SportStore</h2>
                    <p className="text-xs text-cyan-100">Consulta segura en modo lectura</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={clearChat}
                className="rounded-full p-2 text-cyan-100 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/40"
                aria-label="Limpiar historial"
              >
                <FiRefreshCw />
              </button>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto px-4 py-5"
            >
              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLatest={index === messages.length - 1 && message.role === 'assistant'}
                />
              ))}
              {isLoading && <TypingIndicator />}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-end gap-2 rounded-2xl bg-slate-100 p-2 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-cyan-400 dark:bg-slate-800 dark:ring-slate-700">
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      handleSubmit(event)
                    }
                  }}
                  rows={1}
                  maxLength={1000}
                  placeholder="Pregunta por productos, stock, pedidos..."
                  className="max-h-28 min-h-[42px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-500 dark:text-white"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading || !draft.trim()}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500 text-white shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none dark:disabled:bg-slate-700"
                  aria-label="Enviar mensaje"
                >
                  <FiSend />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <FloatingChatButton isOpen={isOpen} onClick={() => setIsOpen((value) => !value)} />
    </>
  )
}

export default ChatWindow
