import db from '../database/db.js'
import { check, integer } from '../middleware/validate.js'

export function stats(req, res) {
  res.json(
    db
      .prepare(
        `SELECT
    (SELECT count(*) FROM users) users,
    (SELECT count(*) FROM products WHERE approval!='removed') listings,
    (SELECT count(*) FROM products p JOIN users u ON p.seller_id=u.id
      WHERE status='available' AND approval='approved' AND u.active=1) available,
    (SELECT count(*) FROM products WHERE status='sold') sold,
    (SELECT count(*) FROM orders) orders,
    (SELECT count(*) FROM payments WHERE status='Pending Verification') pending,
    (SELECT count(*) FROM payments WHERE status='Verified') verified,
    (SELECT count(*) FROM orders WHERE delivery_status='Delivered') delivered`
      )
      .get()
  )
}

export function users(req, res) {
  res.json(
    db.prepare('SELECT id,full_name,email,username,active,role,created_at FROM users ORDER BY id DESC').all()
  )
}

export function manageUser(req, res) {
  const id = integer(req.params.id)
  check(typeof req.body.active === 'boolean', 'Set active to true or false.')
  const result = db
    .prepare("UPDATE users SET active=? WHERE id=? AND role!='admin'")
    .run(Number(req.body.active), id)
  check(result.changes, 'Account not found or protected.', 403)
  res.sendStatus(204)
}
