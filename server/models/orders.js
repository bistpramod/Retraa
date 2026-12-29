import db from '../database/db.js'
import { cartItems } from './products.js'
import { check } from '../middleware/validate.js'

export const stages = [
  'Order Placed',
  'Payment Verified',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
]

const base = `SELECT o.*, u.username AS buyer, p.status AS payment_status, p.method, p.reference,
  (p.screenshot IS NOT NULL) AS has_screenshot
  FROM orders o JOIN users u ON u.id=o.buyer_id JOIN payments p ON p.order_id=o.id`

export function orders(buyerId) {
  const filter = buyerId ? ' WHERE o.buyer_id=?' : ''
  const list = db
    .prepare(base + filter + ' ORDER BY o.created_at DESC,o.id DESC')
    .all(...(buyerId ? [buyerId] : []))
  const items = db.prepare(`SELECT i.*, u.username AS seller FROM order_items i
    JOIN users u ON u.id=i.seller_id WHERE i.order_id=?`)
  return list.map((order) => ({ ...order, items: items.all(order.id) }))
}

export function sales(sellerId) {
  return db
    .prepare(
      `SELECT i.*,o.created_at,o.delivery_status,p.status AS payment_status
    FROM order_items i JOIN orders o ON o.id=i.order_id JOIN payments p ON p.order_id=o.id
    WHERE i.seller_id=? ORDER BY o.created_at DESC,o.id DESC`
    )
    .all(sellerId)
}

// BEGIN IMMEDIATE takes the SQLite write lock before we inspect availability.
export const checkout = db.transaction((buyerId, data, screenshot) => {
  const items = cartItems(buyerId)
  check(items.length, 'Your cart is empty.', 409)
  check(
    items.every((item) => item.available && item.seller_id !== buyerId),
    'One or more items are unavailable. Review your cart.',
    409
  )
  const snapshot = items.map((item) => item.id + ':' + item.price).join(',')
  check(snapshot === data.cart, 'Your cart or a price changed. Review your cart before checking out.', 409)
  const total = items.reduce((sum, item) => sum + item.price, 0)
  const order = db
    .prepare(
      `INSERT INTO orders(buyer_id,full_name,phone,address,city,total)
    VALUES(?,?,?,?,?,?)`
    )
    .run(buyerId, data.full_name, data.phone, data.address, data.city, total)
  const id = order.lastInsertRowid
  const reserve = db.prepare(`UPDATE products SET status='reserved',updated_at=CURRENT_TIMESTAMP
    WHERE id=? AND status='available' AND approval='approved'`)
  const insert = db.prepare(`INSERT INTO order_items(order_id,product_id,seller_id,title,image,price)
    VALUES(?,?,?,?,?,?)`)
  for (const item of items) {
    check(reserve.run(item.id).changes, 'This item was just reserved.', 409)
    insert.run(id, item.id, item.seller_id, item.title, item.image, item.price)
  }
  const payment = db
    .prepare(
      `INSERT OR IGNORE INTO payments(order_id,method,reference,screenshot)
    VALUES(?,'Demo QR',?,?)`
    )
    .run(id, data.reference, screenshot || null)
  check(payment.changes, 'That demo reference has already been used. Enter a new one.', 409)
  db.prepare('DELETE FROM cart_items WHERE user_id=?').run(buyerId)
  return { id, total }
})

function openOrder(id) {
  const order = db.prepare(base + ' WHERE o.id=?').get(id)
  check(order, 'Order not found.', 404)
  check(!['Delivered', 'Cancelled'].includes(order.delivery_status), 'This order is closed.', 409)
  return order
}

function updateDelivery(id, stage) {
  db.prepare('UPDATE orders SET delivery_status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(stage, id)
}

function updatePayment(id, status, adminId) {
  db.prepare('UPDATE payments SET status=?,reviewed_by=?,updated_at=CURRENT_TIMESTAMP WHERE order_id=?').run(
    status,
    adminId,
    id
  )
}

function updateStock(id, status) {
  db.prepare(
    `UPDATE products SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id IN
    (SELECT product_id FROM order_items WHERE order_id=?)`
  ).run(status, id)
}

export const review = db.transaction((id, decision, adminId) => {
  const order = openOrder(id)
  check(order.buyer_id !== adminId, 'You cannot review your own payment.', 403)
  check(order.payment_status === 'Pending Verification', 'This payment was already reviewed.', 409)
  const verified = decision === 'Verified'
  updatePayment(id, decision, adminId)
  updateStock(id, verified ? 'sold' : 'available')
  updateDelivery(id, verified ? 'Payment Verified' : 'Cancelled')
})

export const advance = db.transaction((id, stage, adminId) => {
  const order = openOrder(id)
  if (stage === 'Cancelled') {
    check(stages.indexOf(order.delivery_status) < 3, 'Shipped orders cannot be cancelled.', 409)
    updateStock(id, 'available')
    updatePayment(id, 'Cancelled', adminId)
  } else {
    const next = stages[stages.indexOf(order.delivery_status) + 1]
    check(
      order.payment_status === 'Verified' && stage === next,
      'Verify payment first and follow the delivery stages in order.',
      409
    )
  }
  updateDelivery(id, stage)
})
