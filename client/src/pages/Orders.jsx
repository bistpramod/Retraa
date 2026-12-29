import { Check } from 'lucide-react'
import { Badge, Empty, Notice, ProductImage } from '../components/Common'
import { date, money, orderNumber, stages, useApi } from '../services/api'

function Timeline({ stage }) {
  if (stage === 'Cancelled') return <p className="error">Order cancelled. The items have been released.</p>
  const index = stages.indexOf(stage)
  return (
    <ol className="timeline">
      {stages.map((label, i) => (
        <li
          key={label}
          className={i <= index ? 'reached' : ''}
          aria-current={i === index ? 'step' : undefined}
        >
          <span>{i <= index ? <Check size={15} /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}

export default function Orders() {
  const { data, error, reload } = useApi('/orders')
  if (!data) return <Notice error={error} />
  return (
    <>
      <div className="heading">
        <h1>My orders</h1>
        <button onClick={reload} className="btn secondary small">
          Refresh
        </button>
      </div>
      {!data.length && (
        <Empty title="No orders yet" message="Your purchases and delivery progress will appear here." />
      )}
      <div className="stack">
        {data.map((order) => (
          <article className="panel order" key={order.id}>
            <div className="row">
              <div className="grow">
                <h3>Order {orderNumber(order.id)}</h3>
                <small>{date(order.created_at)}</small>
              </div>
              <div>
                <small>Payment</small>
                <Badge value={order.payment_status} />
              </div>
              <div>
                <small>Delivery</small>
                <Badge value={order.delivery_status} />
              </div>
              <div>
                <small>Total</small>
                <b>{money(order.total)}</b>
              </div>
            </div>
            {order.items.map((item) => (
              <div className="row order-product" key={item.product_id}>
                <ProductImage item={item} />
                <div className="grow">
                  <b>{item.title}</b>
                  <small>@{item.seller}</small>
                </div>
                <span>{money(item.price)}</span>
              </div>
            ))}
            <Timeline stage={order.delivery_status} />
          </article>
        ))}
      </div>
    </>
  )
}
