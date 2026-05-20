import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const useStore = create(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      token: null,
      setUser: (user) => set({ user }),
      setToken: (token) => {
        if (token) {
          localStorage.setItem('token', token)
        } else {
          localStorage.removeItem('token')
        }
        set({ token })
      },
      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null })
      },

      // Cart
      cart: [],
      addToCart: (product) => set((state) => {
        const existing = state.cart.find(item => item.id === product.id)
        if (existing) {
          return {
            cart: state.cart.map(item =>
              item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            )
          }
        }
        return { cart: [...state.cart, { ...product, quantity: 1 }] }
      }),
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter(item => item.id !== productId)
      })),
      updateCart: (productId, quantity) => set((state) => ({
        cart: state.cart.map(item =>
          item.id === productId ? { ...item, quantity } : item
        )
      })),
      clearCart: () => set({ cart: [] }),

      // Dark mode
      darkMode: false,
      toggleDarkMode: () => set((state) => {
        document.documentElement.classList.toggle('dark')
        return { darkMode: !state.darkMode }
      }),

      // Wishlist
      wishlist: [],
      addToWishlist: (product) => set((state) => {
        if (state.wishlist.find(item => item.id === product.id)) {
          return state
        }
        return { wishlist: [...state.wishlist, product] }
      }),
      removeFromWishlist: (productId) => set((state) => ({
        wishlist: state.wishlist.filter(item => item.id !== productId)
      }))
    }),
    {
      name: 'sportstore-storage',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      merge: (persistedState, currentState) => {
        const state = { ...currentState, ...(persistedState || {}) }

        return {
          ...state,
          cart: Array.isArray(state.cart) ? state.cart : [],
          wishlist: Array.isArray(state.wishlist) ? state.wishlist : [],
          darkMode: Boolean(state.darkMode)
        }
      }
    }
  )
)

export default useStore
