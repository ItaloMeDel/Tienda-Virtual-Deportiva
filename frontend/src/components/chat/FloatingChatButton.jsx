import React from 'react'
import { motion } from 'framer-motion'
import { FiMessageCircle, FiX } from 'react-icons/fi'

const FloatingChatButton = ({ isOpen, onClick }) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? 'Cerrar chat' : 'Abrir chat'}
      className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary via-blue-600 to-cyan-500 text-white shadow-2xl shadow-primary/35 ring-1 ring-white/30 transition focus:outline-none focus:ring-4 focus:ring-cyan-300/40"
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.94 }}
      animate={{
        boxShadow: isOpen
          ? '0 18px 50px rgba(37, 99, 235, 0.28)'
          : '0 18px 60px rgba(6, 182, 212, 0.38)'
      }}
    >
      <motion.span
        initial={false}
        animate={{ rotate: isOpen ? 90 : 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="text-3xl"
      >
        {isOpen ? <FiX /> : <FiMessageCircle />}
      </motion.span>
      {!isOpen && (
        <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-white bg-emerald-400" />
      )}
    </motion.button>
  )
}

export default FloatingChatButton
