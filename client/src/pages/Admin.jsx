import { useState } from 'react'
import { Badge, Notice, ProductImage } from '../components/Common'
import { useStore } from '../context/Store'
import { api, useApi, money, orderNumber, date, stages } from '../services/api'

const metrics = {
  users: 'Registered users',
  listings: 'Total listings',
  available: 'Available products',
  sold: 'Sold products',
  orders: 'Total orders',
  pending: 'Pending payments',
  verified: 'Verified payments',
  delivered: 'Delivered orders',
}

function Users({ data, update }) {
  return (
    <table>
      <thead>
        <tr>
          <th>User</th>
          <th>Email</th>
          <th>Joined</th>
          <th>Role</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {data.map((user) => (
          <tr key={user.id}>
            <td>
              {user.full_name}
              <small>@{user.username}</small>
            </td>
            <td>{user.email}</td>
            <td>{date(user.created_at)}</td>
            <td>{user.role}</td>
            <td>
              <Badge value={user.active ? 'Active' : 'Suspended'} />
            </td>
            <td>
              {user.role !== 'admin' && (
                <button
                  className="btn secondary small"
                  onClick={() =>
                    update(
                      'users/' + user.id,
                      { active: !user.active },
                      user.active ? 'Suspend this user and hide their listings?' : ''
                    )
                  }
                >
                  {user.active ? 'Suspend' : 'Restore'}
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Listings({ data, update }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Listing</th>
          <th>Seller</th>
          <th>Price</th>
          <th>Approval</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item) => {
          const path = 'products/' + item.id
          return (
            <tr key={item.id}>
              <td>
                <div className="admin-item">
                  <a href={item.image} target="_blank" rel="noreferrer">
                    <ProductImage item={item} />
                  </a>
                  <div>
                    {item.title}
                    <small>
                      {item.category} · {item.condition}
                    </small>
                    <details>
                      <summary>Description</summary>
                      <p>{item.description}</p>
                    </details>
                  </div>
                </div>
              </td>
              <td>@{item.seller}</td>
              <td>{money(item.price)}</td>
              <td>
                <Badge value={item.approval} />
              </td>
              <td>
                <Badge value={item.status} />
              </td>
              <td>
                {item.status === 'available' && (
                  <div className="actions">
                    {item.approval !== 'approved' && (
                      <button className="btn small" onClick={() => update(path, { approval: 'approved' })}>
                        Approve
                      </button>
                    )}
                    {item.approval !== 'rejected' && (
                      <button
                        className="btn small secondary"
                        onClick={() => update(path, { approval: 'rejected' }, 'Reject this listing?')}
                      >
                        Reject
                      </button>
                    )}
                    <button className="danger" onClick={() => update(path, null, 'Remove this listing?')}>
                      Remove
                    </button>
                  </div>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Orders({ data, update }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Order</th>
          <th>Products</th>
          <th>Amount</th>
          <th>Payment</th>
          <th>Delivery</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((order) => {
          const { id, payment_status: payment, delivery_status: stage } = order
          const index = stages.indexOf(stage)
          const next = stages[index + 1]
          return (
            <tr key={id}>
              <td>
                <b>{orderNumber(id)}</b>
                <small>{date(order.created_at)}</small>
                <small>@{order.buyer}</small>
                <details>
                  <summary>Delivery details</summary>
                  <p>
                    {order.full_name}
                    <br />
                    {order.phone}
                    <br />
                    {order.address}, {order.city}
                  </p>
                </details>
              </td>
              <td>
                {order.items.map((i) => (
                  <div key={i.product_id}>
                    {i.title}
                    <small>
                      @{i.seller} · {money(i.price)}
                    </small>
                  </div>
                ))}
              </td>
              <td>{money(order.total)}</td>
              <td>
                <Badge value={payment} />
                <small>{order.method}</small>
                <b>{order.reference}</b>
                {!!order.has_screenshot && (
                  <a
                    href={'/api/admin/payments/' + id + '/screenshot'}
                    target="_blank"
                    rel="noreferrer"
                    className="proof"
                  >
                    View screenshot
                  </a>
                )}
              </td>
              <td>
                <Badge value={stage} />
              </td>
              <td>
                <div className="actions">
                  {payment === 'Pending Verification' && (
                    <>
                      <button
                        className="btn small"
                        onClick={() => update('payments/' + id, { status: 'Verified' })}
                      >
                        Verify payment
                      </button>
                      <button
                        className="btn small secondary"
                        onClick={() =>
                          update(
                            'payments/' + id,
                            { status: 'Rejected' },
                            'Reject payment and release items?'
                          )
                        }
                      >
                        Reject payment
                      </button>
                    </>
                  )}
                  {payment === 'Verified' && next && (
                    <button className="btn small" onClick={() => update('orders/' + id, { status: next })}>
                      Mark {next}
                    </button>
                  )}
                  {index >= 0 && index < 3 && (
                    <button
                      className="danger"
                      onClick={() =>
                        update(
                          'orders/' + id,
                          { status: 'Cancelled' },
                          'Cancel this order and release the items?'
                        )
                      }
                    >
                      Cancel order
                    </button>
                  )}
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const tabs = { orders: 'Orders & payments', products: 'Listings', users: 'Users' }

export default function Admin() {
  const [tab, setTab] = useState('orders')
  const { notify } = useStore()
  const stats = useApi('/admin/stats')
  const { data, error, reload } = useApi('/admin/' + tab)
  const [busy, setBusy] = useState(false)
  const Table = { orders: Orders, products: Listings, users: Users }[tab]
  function refresh() {
    reload()
    stats.reload()
  }
  async function update(path, body, confirmation) {
    if (confirmation && !window.confirm(confirmation)) return
    setBusy(true)
    try {
      await api('/admin/' + path, body ? 'PATCH' : 'DELETE', body || undefined)
      notify('Changes saved')
    } catch (err) {
      notify(err.message)
    }
    refresh()
    setBusy(false)
  }
  return (
    <>
      <div className="heading">
        <h1>Admin dashboard</h1>
        <button className="btn secondary small" onClick={refresh}>
          Refresh
        </button>
      </div>
      {stats.error && <Notice error={stats.error} />}
      <div className="metrics">
        {Object.entries(metrics).map(([key, name]) => (
          <div className="panel" key={key}>
            <small>{name}</small>
            <h2>{stats.data?.[key] ?? '…'}</h2>
          </div>
        ))}
      </div>
      <div className="tabs">
        {Object.entries(tabs).map(([key, name]) => (
          <button
            key={key}
            className={tab === key ? 'current' : ''}
            onClick={() => {
              setTab(key)
              stats.reload()
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {data?.length ? (
        <fieldset className="table-wrap" disabled={busy}>
          <Table data={data} update={update} />
        </fieldset>
      ) : (
        <Notice error={error}>{data ? 'No records yet.' : null}</Notice>
      )}
    </>
  )
}
