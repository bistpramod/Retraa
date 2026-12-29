import { createContext, useContext, useEffect, useState } from 'react'
import { api, useApi } from '../services/api'

const Store = createContext()
export const useStore = () => useContext(Store)
const emptyCart = { items: [], total: 0 }

export function StoreProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [cart, setCart] = useState(emptyCart)
  const [message, setMessage] = useState('')
  const [saved, setSaved] = useState(() => {
    try {
      const items = JSON.parse(localStorage.getItem('saved'))
      return Array.isArray(items) ? items : []
    } catch {
      return []
    }
  })
  const { data: categories = [], error } = useApi('/categories')

  function toggleSaved(id) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem('saved', JSON.stringify(next))
    } catch {
      setMessage('Saved items will only last for this session.')
      return
    }
    setMessage(saved.includes(id) ? 'Removed from saved items' : 'Added to saved items')
  }

  async function refreshCart() {
    try {
      setCart(await api('/cart'))
    } catch (err) {
      setMessage(err.message)
    }
  }

  useEffect(() => {
    api('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
    const reset = () => setUser(null)
    window.addEventListener('signed-out', reset)
    return () => window.removeEventListener('signed-out', reset)
  }, [])
  useEffect(() => {
    if (user) refreshCart()
    else setCart(emptyCart)
  }, [user])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 2800)
    return () => clearTimeout(timer)
  }, [message])

  return (
    <Store.Provider
      value={{
        user,
        setUser,
        cart,
        setCart,
        refreshCart,
        categories,
        saved,
        toggleSaved,
        notify: setMessage,
      }}
    >
      {error && (
        <div className="error" role="alert">
          Marketplace unavailable. Check the API and reload.
        </div>
      )}
      {children}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </Store.Provider>
  )
}
