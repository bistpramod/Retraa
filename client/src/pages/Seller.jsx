import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../context/Store'
import { Badge, Empty, ProductImage, Notice } from '../components/Common'
import Upload from '../components/Upload'
import { api, date, money, conditions, orderNumber, useApi } from '../services/api'

export function Sell() {
  const { id } = useParams()
  const { categories, notify } = useStore()
  const { data, error } = useApi(id ? '/seller/listings' : null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const item = data?.find((p) => p.id === Number(id))
  if (id && !data) return <Notice error={error} />
  if (id && item?.status !== 'available')
    return <Empty title="This item can’t be edited" link="/listings" action="My listings" />

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      const body = new FormData(event.currentTarget)
      await api(id ? '/products/' + id : '/products', id ? 'PUT' : 'POST', body)
      notify('Listing sent for approval')
      navigate('/listings')
    } catch (err) {
      setMessage(err.message)
      setBusy(false)
    }
  }
  return (
    <div className="sell-form">
      <Link className="back" to="/listings">
        <ArrowLeft /> My listings
      </Link>
      <h1>{id ? 'Edit listing' : 'Sell your gear'}</h1>
      <p className="intro">
        List one physical item. An admin reviews each new or edited listing before it appears in the
        marketplace.
      </p>
      <form key={id || 'new'} className="panel fields" onSubmit={submit}>
        <label>
          Product name
          <input
            name="title"
            required
            minLength="3"
            maxLength="100"
            defaultValue={item?.title}
            placeholder="e.g. Nintendo Switch Lite"
          />
        </label>
        <div className="two">
          <label>
            Category
            <select
              key={categories.length}
              name="category_id"
              required
              defaultValue={item?.category_id || ''}
            >
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Condition
            <select name="condition" required defaultValue={item?.condition || ''}>
              <option value="" disabled>
                Select condition
              </option>
              {conditions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Price (NPR)
          <input
            name="price"
            type="number"
            min={1}
            max={10000000}
            required
            defaultValue={item?.price}
            placeholder="0"
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            rows={5}
            required
            minLength={10}
            maxLength={2000}
            defaultValue={item?.description}
            placeholder="Describe the condition, any signs of wear, and what’s included."
          />
        </label>
        <Upload current={item?.image} />
        {message && <Notice error={message} />}
        <div className="actions">
          <button className="btn" disabled={busy}>
            {id ? 'Save and resubmit' : 'Submit for approval'}
          </button>
          <Link className="btn secondary" to="/listings">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}

export function Listings() {
  const [tab, setTab] = useState('My listings')
  const { data, error, reload } = useApi('/seller/listings')
  const sales = useApi('/seller/sales')
  const { notify } = useStore()
  async function remove(item) {
    if (!window.confirm('Remove “' + item.title + '” from your listings?')) return
    try {
      await api('/products/' + item.id, 'DELETE')
      reload()
      notify('Listing removed')
    } catch (err) {
      notify(err.message)
    }
  }
  const items = data?.filter((p) => tab === 'My listings' || p.status === 'sold')
  return (
    <>
      <div className="heading">
        <h1>My listings</h1>
        <Link className="btn" to="/sell">
          <Plus />
          New listing
        </Link>
      </div>
      <div className="tabs">
        {['My listings', 'Sold', 'Sales history'].map((label) => (
          <button
            key={label}
            className={tab === label ? 'current' : ''}
            onClick={() => {
              setTab(label)
              if (label === 'Sales history') sales.reload()
              else reload()
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'Sales history' ? (
        <Sales {...sales} />
      ) : !items ? (
        <Notice error={error} />
      ) : items.length ? (
        <div className="stack">
          {items.map((item) => (
            <div className="panel row" key={item.id}>
              <ProductImage item={item} />
              <div className="grow">
                <h3>{item.title}</h3>
                <span>{money(item.price)}</span>
              </div>
              <div className="actions">
                <Badge value={item.approval} />
                {item.approval === 'approved' && <Badge value={item.status} />}
              </div>
              {item.status === 'available' && (
                <div className="actions">
                  <Link to={'/listings/' + item.id + '/edit'} className="btn small secondary">
                    <Pencil />
                    Edit
                  </Link>
                  <button
                    onClick={() => remove(item)}
                    className="icon danger"
                    aria-label={'Remove ' + item.title}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title={tab === 'Sold' ? 'No sold items yet' : 'No listings yet'}
          link="/sell"
          action="Sell your gear"
        />
      )}
    </>
  )
}

function Sales({ data, error }) {
  if (!data) return <Notice error={error} />
  if (!data.length) return <Empty title="No sales yet" link="/sell" action="New listing" />
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Item</th>
            <th>Price</th>
            <th>Date</th>
            <th>Payment</th>
            <th>Delivery</th>
          </tr>
        </thead>
        <tbody>
          {data.map((sale) => (
            <tr key={sale.order_id + '-' + sale.product_id}>
              <td>{orderNumber(sale.order_id)}</td>
              <td>{sale.title}</td>
              <td>{money(sale.price)}</td>
              <td>{date(sale.created_at)}</td>
              <td>
                <Badge value={sale.payment_status} />
              </td>
              <td>
                <Badge value={sale.delivery_status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
