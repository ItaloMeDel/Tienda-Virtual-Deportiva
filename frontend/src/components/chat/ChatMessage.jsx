import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiAlertCircle, FiCpu, FiUser } from 'react-icons/fi'

const ChatMessage = ({ message, isLatest }) => {
  const isUser = message.role === 'user'
  const [typedContent, setTypedContent] = useState(isUser || !isLatest ? message.content : '')

  useEffect(() => {
    if (isUser || !isLatest) {
      setTypedContent(message.content)
      return undefined
    }

    let index = 0
    const interval = window.setInterval(() => {
      index += 2
      setTypedContent(message.content.slice(0, index))
      if (index >= message.content.length) window.clearInterval(interval)
    }, 12)

    return () => window.clearInterval(interval)
  }, [isLatest, isUser, message.content])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22 }}
      className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-200">
          {message.isError ? <FiAlertCircle /> : <FiCpu />}
        </div>
      )}

      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isUser
            ? 'rounded-br-md bg-primary text-white shadow-primary/20'
            : message.isError
              ? 'rounded-bl-md bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200'
              : 'rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{typedContent}</p>
      </div>

      {isUser && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900">
          <FiUser />
        </div>
      )}
    </motion.div>
  )
}

export default ChatMessage
