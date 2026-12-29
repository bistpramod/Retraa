import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Trash2 } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useStore } from '../context/Store'
import { Empty, Notice, ProductImage } from '../components/Common'
import Upload from '../components/Upload'
import { api, money, orderNumber } from '../services/api'

export function Cart({ checkout = false }) {
  const { user, cart, setCart, refreshCart, notify } = useStore()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    refreshCart().finally(() => setLoading(false))
  }, [checkout])
  if (loading) return <Notice />
  if (!cart.items.length)
    return <Empty title="Your cart is empty" message="Find a game or a piece of gear to get started." />
  const ready = cart.items.every((item) => item.available)
  async function remove(id) {
    try {
      setCart(await api('/cart/' + id, 'DELETE'))
    } catch (err) {
      setError(err.message)
    }
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      const body = new FormData(event.currentTarget)
      body.set('cart', cart.items.map((i) => i.id + ':' + i.price).join(','))
      const order = await api('/orders', 'POST', body)
      notify('Order ' + orderNumber(order.id) + ' placed')
      setCart({ items: [], total: 0 })
      navigate('/orders', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      {checkout && (
        <Link className="back" to="/cart">
          <ArrowLeft />
          Back to cart
        </Link>
      )}
      <h1>{checkout ? 'Checkout' : 'Shopping cart'}</h1>
      <div className="cart-layout">
        {checkout && ready ? (
          <form id="checkout" onSubmit={submit} className="stack">
            <div className="panel fields">
              <h2>Delivery details</h2>
              <label>
                Full name
                <input
                  name="full_name"
                  autoComplete="name"
                  defaultValue={user.full_name}
                  required
                  minLength={2}
                  maxLength={80}
                />
              </label>
              <div className="two">
                <label>
                  Phone number
                  <input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={20} />
                </label>
                <label>
                  City
                  <input name="city" autoComplete="address-level2" required minLength={2} maxLength={80} />
                </label>
              </div>
              <label>
                Delivery address
                <input
                  name="address"
                  autoComplete="street-address"
                  placeholder="Street, ward and landmark"
                  required
                  minLength={5}
                  maxLength={250}
                />
              </label>
            </div>
            <div className="panel fields">
              <h2>Simulated payment</h2>
              <label>
                Payment method
                <select name="method">
                  <option value="Demo QR">Demo QR</option>
                </select>
              </label>
              <div className="qr">
                <QRCodeSVG
                  value={'Retraa academic demo only. No payment. Mock order total ' + money(cart.total)}
                  size={132}
                  marginSize={3}
                  title="Simulated payment QR"
                />
                <div>
                  <b>Simulated payment QR</b>
                  <p>
                    Academic demonstration only. Do not send money. Enter a made-up, unique reference below
                    and use fictional delivery details.
                  </p>
                </div>
              </div>
              <label>
                Demo transaction reference
                <input name="reference" placeholder="e.g. DEMO-48219" required minLength={4} maxLength={60} />
              </label>
              <Upload payment />
            </div>
          </form>
        ) : (
          <div className="stack">
            {cart.items.map((item) => (
              <div className="panel row" key={item.id}>
                <ProductImage item={item} />
                <div className="grow">
                  <h3>{item.title}</h3>
                  <small>
                    {item.condition} · @{item.seller}
                  </small>
                </div>
                {item.available ? <b>{money(item.price)}</b> : <b className="danger">Unavailable</b>}
                <button
                  className="icon danger"
                  aria-label={'Remove ' + item.title}
                  onClick={() => remove(item.id)}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
        )}
        <aside className="panel summary">
          <h2>Order summary</h2>
          {cart.items
            .filter((i) => i.available)
            .map((i) => (
              <div className="line" key={i.id}>
                <span>{i.title}</span>
                <b>{money(i.price)}</b>
              </div>
            ))}
          <div className="line total">
            <b>Total</b>
            <strong>{money(cart.total)}</strong>
          </div>
          {error && <Notice error={error} />}
          {!ready ? (
            <p className="error">Remove unavailable items to continue.</p>
          ) : checkout ? (
            <button className="btn" type="submit" form="checkout" disabled={busy}>
              Place demo order <ArrowRight />
            </button>
          ) : (
            <Link className="btn" to="/checkout">
              Proceed to checkout <ArrowRight />
            </Link>
          )}
          <small>Each listing is a single item. Delivery is free in this demo.</small>
        </aside>
      </div>
    </>
  )
}
