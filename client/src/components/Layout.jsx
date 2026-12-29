import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  Plus,
  ChevronDown,
  Store,
  LogOut,
  Package,
  Tags,
  ShieldCheck,
} from 'lucide-react'
import { api } from '../services/api'
import { useStore } from '../context/Store'

function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/images/mark.svg" alt="" width="39" height="30" />
      Retraa
    </Link>
  )
}

function SearchBar() {
  const ref = useRef()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get('q') || '')
  }, [location])
  useEffect(() => {
    function focus(event) {
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
        event.preventDefault()
        ref.current.focus()
      }
    }
    document.addEventListener('keydown', focus)
    return () => document.removeEventListener('keydown', focus)
  }, [])
  function search(event) {
    event.preventDefault()
    const params =
      location.pathname === '/marketplace' ? new URLSearchParams(location.search) : new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    else params.delete('q')
    navigate('/marketplace?' + params)
    ref.current.blur()
  }
  return (
    <form className="search" role="search" onSubmit={search}>
      <button aria-label="Search">
        <Search size={19} />
      </button>
      <input
        type="search"
        placeholder="Search games, consoles, gear..."
        aria-label="Search marketplace"
        value={query}
        maxLength={100}
        onChange={(event) => setQuery(event.target.value)}
        ref={ref}
      />
      <kbd>/</kbd>
    </form>
  )
}

export function Header() {
  const { user, setUser, cart, saved, notify } = useStore()
  const [open, setOpen] = useState(false)
  const menu = useRef()
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    setOpen(false)
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location.pathname, location.hash])
  useEffect(() => {
    function outside(e) {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !menu.current?.contains(e.target)))
        setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', outside)
    }
  }, [])
  async function logout() {
    try {
      await api('/auth/logout', 'POST')
      setUser(null)
      navigate('/')
    } catch (error) {
      notify(error.message)
    }
  }

  return (
    <header>
      <nav className="container topbar" aria-label="Main">
        <Brand />
        <NavLink to="/marketplace" className="nav-market">
          Marketplace
        </NavLink>
        <NavLink to="/sell" className="nav-sell">
          Sell
        </NavLink>
        <SearchBar />
        <div className="quick">
          <NavLink to="/saved" className="icon" aria-label="Saved items">
            <Heart />
            {saved.length > 0 && <i>{saved.length}</i>}
          </NavLink>
          <NavLink to="/cart" className="icon" aria-label="Cart">
            <ShoppingCart />
            {cart.items.length > 0 && <i>{cart.items.length}</i>}
          </NavLink>
        </div>
        {user === null && (
          <div className="guest">
            <Link to="/login">Log in</Link>
            <Link to="/register" className="btn">
              Sign up
            </Link>
          </div>
        )}
        <div className={'menu ' + (user ? 'signed' : '')} ref={menu}>
          <button
            className="account"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Account menu"
          >
            {user ? (
              <>
                <b>{user.full_name[0].toUpperCase()}</b>
                <span>{user.full_name.split(' ')[0]}</span>
                <ChevronDown size={16} />
              </>
            ) : open ? (
              <X />
            ) : (
              <Menu />
            )}
          </button>
          {open && (
            <div className="dropdown" onClick={() => setOpen(false)}>
              {user && (
                <div className="menu-info">
                  {user.full_name}
                  <small>@{user.username}</small>
                </div>
              )}
              <Link to="/marketplace">
                <Store />
                Marketplace
              </Link>
              <Link to="/sell">
                <Plus />
                Sell your gear
              </Link>
              {user ? (
                <>
                  <Link to="/orders">
                    <Package />
                    My orders
                  </Link>
                  <Link to="/listings">
                    <Tags />
                    My listings
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin">
                      <ShieldCheck />
                      Admin dashboard
                    </Link>
                  )}
                  <button onClick={logout}>
                    <LogOut />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">Log in</Link>
                  <Link to="/register">Sign up</Link>
                </>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}

export function Footer() {
  return (
    <footer>
      <div className="container">
        <Brand />
        <span>Buy. Sell. Play Again.</span>
        <Link to="/marketplace">Marketplace</Link>
        <Link to="/sell">Sell your gear</Link>
        <Link to="/#how">How it works</Link>
        <a href="/credits.html">Image credits</a>
        <small>© {new Date().getFullYear()} Retraa</small>
      </div>
    </footer>
  )
}
