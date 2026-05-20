import React, { useEffect, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Auth from './pages/Auth'
import Loader from './components/Loader'
import ErrorBoundary from './components/ErrorBoundary'
import ChatWindow from './components/chat/ChatWindow'
import useStore from './store/store'

const App = () => {
  const { darkMode } = useStore()

  useEffect(() => {
    const htmlElement = document.documentElement
    if (darkMode) {
      htmlElement.classList.add('dark')
    } else {
      htmlElement.classList.remove('dark')
    }
  }, [darkMode])

  return (
    <Router>
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col bg-white dark:bg-dark text-dark dark:text-white">
          <Toaster position="top-right" />
          <Navbar />
          <main className="flex-grow">
            <Suspense fallback={<Loader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/register" element={<Auth />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <ChatWindow />
        </div>
      </ErrorBoundary>
    </Router>
  )
}

export default App
