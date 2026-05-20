import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiShoppingCart, FiUser, FiMenu, FiX, FiSearch, FiHeart } from 'react-icons/fi'
import { useAuth } from '../hooks'
import useStore from '../store/store'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout, isAuthenticated } = useAuth()
  const { cart, wishlist, darkMode, toggleDarkMode } = useStore()
  const navigate = useNavigate()

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-dark/80 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="font-bold text-xl hidden sm:inline">SportStore</span>
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-sm mx-8">
            <div className="w-full relative">
              <input
                type="text"
                placeholder="Buscar productos..."
                className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 focus:outline-none"
              />
              <FiSearch className="absolute right-3 top-2.5 text-gray-500" />
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/catalog" className="text-gray-700 dark:text-gray-300 hover:text-primary transition">
              Catálogo
            </Link>
            <Link to="/offers" className="text-gray-700 dark:text-gray-300 hover:text-primary transition">
              Ofertas
            </Link>

            {/* Icons */}
            <div className="flex items-center gap-4">
              <button onClick={toggleDarkMode} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                {darkMode ? '☀️' : '🌙'}
              </button>

              <Link to="/wishlist" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <FiHeart size={20} />
                {wishlist.length > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link to="/cart" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <FiShoppingCart size={20} />
                {cart.length > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{user?.firstName}</span>
                  <button
                    onClick={logout}
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link to="/login" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                  <FiUser size={20} />
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="md:hidden pb-4">
            <Link to="/catalog" className="block py-2 text-gray-700 dark:text-gray-300">
              Catálogo
            </Link>
            <Link to="/cart" className="block py-2 text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <FiShoppingCart /> Carrito ({cart.length})
            </Link>
            <Link to="/wishlist" className="block py-2 text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <FiHeart /> Favoritos ({wishlist.length})
            </Link>
            {isAuthenticated ? (
              <button
                onClick={logout}
                className="block w-full text-left py-2 px-4 mt-2 bg-primary text-white rounded-lg"
              >
                Logout
              </button>
            ) : (
              <Link to="/login" className="block py-2 text-gray-700 dark:text-gray-300">
                Login
              </Link>
            )}
          </motion.div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
