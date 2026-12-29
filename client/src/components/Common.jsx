import { Link } from 'react-router-dom'
import { Heart, ArrowRight, PackageOpen, ShoppingCart, Check } from 'lucide-react'
import { useStore } from '../context/Store'
import { money, api } from '../services/api'

// Clip the white studio backdrops at display time, keeping the local photo files intact.
export function ProductClips() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="clips">
      <defs>
        <clipPath id="dualsense" clipPathUnits="objectBoundingBox">
          <path
            transform="scale(.00166667 .00188324)"
            d="M14 297Q3 278 47 197Q137 31 212 29Q274 37 276 51L282 51Q403 88 475 119L472 128Q483 120 497 125Q565 149 571 200C584 293 537 465 503 485L435 492C414 478 455 319 413 307C346 292 216 239 185 222C166 221 85 339 53 341Z"
          />
        </clipPath>
        <clipPath id="switch" clipPathUnits="objectBoundingBox">
          <path
            transform="scale(.00166667 .00287356)"
            d="M25 197L37 75Q41 24 88 29L111 32L498 83L536 87Q577 95 575 140L560 283Q554 328 506 323L65 256Q18 246 25 197"
          />
        </clipPath>
      </defs>
    </svg>
  )
}

export function ProductImage({ item }) {
  const name = item.image?.startsWith('/images/catalogue/')
    ? item.image.split('/').pop().split('.')[0]
    : 'photo'
  const kind = item.image?.endsWith('.svg') ? 'drawing' : name
  return (
    <div className={'art ' + kind + ' tone-' + name}>
      <img
        src={item.image || '/images/fallback.svg'}
        alt={item.title}
        onError={(e) => {
          e.currentTarget.onerror = null
          if (!e.currentTarget.src.endsWith('fallback.svg')) e.currentTarget.src = '/images/fallback.svg'
        }}
      />
    </div>
  )
}

export function Badge({ value }) {
  return <span className={'badge ' + value.toLowerCase().replaceAll(' ', '-')}>{value}</span>
}

export function Notice({ error, children }) {
  return error ? (
    <p role="alert" className="error">
      {error}
    </p>
  ) : (
    <p className="muted">{children || 'Loading…'}</p>
  )
}

export function Empty({ title, message, link = '/marketplace', action = 'Browse marketplace' }) {
  return (
    <div className="panel empty">
      <PackageOpen size={40} />
      <h2>{title}</h2>
      <p>{message}</p>
      <Link className="btn" to={link}>
        {action} <ArrowRight />
      </Link>
    </div>
  )
}

export function Save({ id }) {
  const { saved, toggleSaved } = useStore()
  const selected = saved.includes(id)
  return (
    <button
      className={'save' + (selected ? ' selected' : '')}
      aria-label={selected ? 'Remove from saved' : 'Save item'}
      aria-pressed={selected}
      onClick={() => toggleSaved(id)}
    >
      <Heart size={18} fill={selected ? 'currentColor' : 'none'} />
    </button>
  )
}

export function Add({ item, small }) {
  const { user, cart, setCart, notify } = useStore()
  if (user?.id === item.seller_id)
    return small ? null : (
      <Link to="/listings" className="btn secondary">
        Manage listing
      </Link>
    )
  if (item.status !== 'available')
    return (
      <button disabled className="btn">
        Unavailable
      </button>
    )
  const inCart = cart.items.some((i) => i.id === item.id)
  const props = { className: small ? 'cart-add' : 'btn', 'aria-label': inCart ? 'View cart' : 'Add to cart' }
  if (inCart)
    return (
      <Link {...props} to="/cart">
        <Check />
        {!small && 'View cart'}
      </Link>
    )
  const label = (
    <>
      <ShoppingCart />
      {!small && 'Add to cart'}
    </>
  )
  if (!user)
    return (
      <Link {...props} to="/login" state={{ from: '/products/' + item.id }}>
        {label}
      </Link>
    )
  async function add() {
    try {
      setCart(await api('/cart', 'POST', { product_id: item.id }))
      notify('Added to your cart')
    } catch (err) {
      notify(err.message)
    }
  }
  return (
    <button {...props} onClick={add}>
      {label}
    </button>
  )
}

export function Grid({ items, error }) {
  if (error || !items) return <Notice error={error} />
  if (!items.length)
    return (
      <Empty
        title="No listings found"
        message="Try another search or choose a different category."
        action="Clear filters"
      />
    )
  return (
    <div className="grid">
      {items.map((item) => (
        <article className="card" key={item.id}>
          <Link to={'/products/' + item.id} className="card-link">
            <ProductImage item={item} />
            <div className="card-text">
              <span className="category-label">{item.category}</span>
              <h3>{item.title}</h3>
              <strong>{money(item.price)}</strong>
              <span className="available-line">
                <i />
                Available
              </span>
            </div>
          </Link>
          <Badge value={item.condition} />
          <Save id={item.id} />
          <Add item={item} small />
        </article>
      ))}
    </div>
  )
}
