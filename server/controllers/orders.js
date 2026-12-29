import { join } from 'node:path'
import db from '../database/db.js'
import { uploadPath } from '../config.js'
import * as model from '../models/orders.js'
import { check, choice, field, integer } from '../middleware/validate.js'

export function checkout(req, res) {
  const body = req.body
  const phone = field(body.phone, 'Phone', 7, 20)
  check(
    /^\+?[\d ()-]+$/.test(phone) && /^\d{7,15}$/.test(phone.replace(/\D/g, '')),
    'Enter a valid phone number.'
  )
  choice(body.method, ['Demo QR'], 'payment method')
  const data = {
    full_name: field(body.full_name, 'Full name', 2, 80),
    phone,
    city: field(body.city, 'City', 2, 80),
    address: field(body.address, 'Address', 5, 250),
    reference: field(body.reference, 'Demo reference', 4, 60),
    cart: body.cart,
  }
  res.status(201).json(model.checkout.immediate(req.user.id, data, req.image))
}

export function screenshot(req, res) {
  const payment = db.prepare('SELECT screenshot FROM payments WHERE order_id=?').get(integer(req.params.id))
  check(payment?.screenshot, 'No screenshot uploaded.', 404)
  res.sendFile(join(uploadPath, 'payments', payment.screenshot))
}

export function review(req, res) {
  const decision = choice(req.body.status, ['Verified', 'Rejected'], 'payment decision')
  model.review.immediate(integer(req.params.id), decision, req.user.id)
  res.sendStatus(204)
}

export function delivery(req, res) {
  const stage = choice(req.body.status, [...model.stages, 'Cancelled'], 'delivery status')
  model.advance.immediate(integer(req.params.id), stage, req.user.id)
  res.sendStatus(204)
}
