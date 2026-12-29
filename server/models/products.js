import db from '../database/db.js'

const joined = `SELECT p.*, u.username AS seller, u.active AS seller_active, c.name AS category
  FROM products p JOIN users u ON p.seller_id=u.id JOIN categories c ON p.category_id=c.id`
const visible = "p.approval='approved' AND u.active=1"
export const categories = () => db.prepare('SELECT id,name FROM categories ORDER BY id').all()
export const byId = (id) => db.prepare(joined + ' WHERE p.id=?').get(id)
export const isAvailable = (p) =>
  p && p.approval === 'approved' && p.seller_active && p.status === 'available'

export function catalogue({ q, category, condition, min, max, sort, featured, limit }) {
  const filters = [visible, "p.status='available'", 'p.price BETWEEN ? AND ?']
  const values = [min, max]
  if (q) {
    filters.push('instr(lower(p.title), lower(?)) > 0')
    values.push(q)
  }
  if (category) {
    filters.push('p.category_id=?')
    values.push(category)
  }
  if (condition) {
    filters.push('p.condition=?')
    values.push(condition)
  }
  if (featured) filters.push('p.featured=1')
  const order = { newest: 'p.created_at DESC, p.id DESC', low: 'p.price, p.id', high: 'p.price DESC, p.id' }
  const sql = joined + ' WHERE ' + filters.join(' AND ') + ' ORDER BY ' + order[sort] + ' LIMIT ?'
  return db.prepare(sql).all(...values, limit)
}

export function listings(sellerId) {
  const filter = sellerId ? " WHERE p.seller_id=? AND p.approval!='removed'" : " WHERE p.approval!='removed'"
  return db
    .prepare(joined + filter + " ORDER BY p.approval='pending' DESC, p.updated_at DESC, p.id DESC")
    .all(...(sellerId ? [sellerId] : []))
}

export function create(product) {
  const result = db
    .prepare(
      `INSERT INTO products(title,description,price,category_id,condition,image,seller_id)
    VALUES(@title,@description,@price,@category_id,@condition,@image,@seller_id)`
    )
    .run(product)
  return byId(result.lastInsertRowid)
}

export function edit(product) {
  db.prepare(
    `UPDATE products SET title=@title, description=@description, price=@price, category_id=@category_id,
    condition=@condition, image=@image, approval='pending', featured=0, updated_at=CURRENT_TIMESTAMP WHERE id=@id`
  ).run(product)
  return byId(product.id)
}

export function moderate(id, approval) {
  db.prepare('UPDATE products SET approval=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(approval, id)
  if (approval === 'removed') db.prepare('DELETE FROM cart_items WHERE product_id=?').run(id)
  return byId(id)
}

export function cartItems(userId) {
  return db
    .prepare(
      joined + ' JOIN cart_items ci ON ci.product_id=p.id WHERE ci.user_id=? ORDER BY ci.created_at DESC,p.id'
    )
    .all(userId)
    .map((item) => ({ ...item, available: isAvailable(item) }))
}
