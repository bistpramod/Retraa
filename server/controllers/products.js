import * as products from '../models/products.js'
import db from '../database/db.js'
import { field, integer, choice, check } from '../middleware/validate.js'

const conditions = ['Brand New', 'Like New', 'Good', 'Fair']

export function search(req, res) {
  const { q, category, condition, min, max, sort, featured, limit } = req.query
  res.json(
    products.catalogue({
      q: q && field(q, 'Search', 0, 100),
      category: category && integer(category, 'category'),
      condition: condition && choice(condition, conditions, 'condition'),
      min: min ? integer(min, 'minimum price', 0) : 0,
      max: max ? integer(max, 'maximum price', 0) : 10000000,
      sort: choice(sort || 'newest', ['newest', 'low', 'high'], 'sort order'),
      featured: featured === '1',
      limit: limit ? integer(limit, 'limit', 1, 100) : -1,
    })
  )
}

function findListing(id) {
  const item = products.byId(integer(id))
  check(item && item.approval !== 'removed', 'Listing not found.', 404)
  return item
}

export function detail(req, res) {
  const item = findListing(req.params.id)
  check(item.approval === 'approved' && item.seller_active, 'Listing not found.', 404)
  res.json(item)
}

function listingData(req, existing) {
  const { title, description, price, category_id, condition } = req.body
  const category = integer(category_id, 'category')
  check(
    products.categories().some((c) => c.id === category),
    'Choose an existing category.'
  )
  const image = req.image || existing?.image
  check(image, 'Add a product photo.')
  return {
    title: field(title, 'Product name', 3),
    description: field(description, 'Description', 10, 2000),
    price: integer(price, 'price (whole NPR)', 1, 10000000),
    category_id: category,
    condition: choice(condition, conditions, 'condition'),
    image,
    seller_id: req.user.id,
  }
}

export function create(req, res) {
  res.status(201).json(products.create(listingData(req)))
}

export function changeListing(req, res) {
  const result = db
    .transaction(() => {
      const item = findListing(req.params.id)
      check(item.seller_id === req.user.id, 'Only the seller can change this listing.', 403)
      check(item.status === 'available', 'Reserved and sold items cannot be changed.', 409)
      if (req.method === 'DELETE') return products.moderate(item.id, 'removed')
      return products.edit({ id: item.id, ...listingData(req, item) })
    })
    .immediate()
  res.json(result)
}

export function moderate(req, res) {
  const result = db
    .transaction(() => {
      const item = findListing(req.params.id)
      check(item.status === 'available', 'Reserved and sold listings are locked.', 409)
      const approval =
        req.method === 'DELETE' ? 'removed' : choice(req.body.approval, ['approved', 'rejected'], 'decision')
      return products.moderate(item.id, approval)
    })
    .immediate()
  res.json(result)
}

export function cart(req, res) {
  const items = products.cartItems(req.user.id)
  const total = items.reduce((sum, item) => sum + (item.available ? item.price : 0), 0)
  res.json({ items, total })
}

export function addToCart(req, res) {
  const item = findListing(req.body.product_id)
  check(item.seller_id !== req.user.id, 'You cannot buy your own listing.', 403)
  check(products.isAvailable(item), 'This item is no longer available.', 409)
  const result = db
    .prepare('INSERT OR IGNORE INTO cart_items(user_id,product_id) VALUES(?,?)')
    .run(req.user.id, item.id)
  check(result.changes, 'This item is already in your cart.', 409)
  cart(req, res.status(201))
}

export function removeFromCart(req, res) {
  db.prepare('DELETE FROM cart_items WHERE user_id=? AND product_id=?').run(
    req.user.id,
    integer(req.params.id)
  )
  cart(req, res)
}
