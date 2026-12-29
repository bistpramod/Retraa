import { Router } from 'express'
import { requireUser, requireAdmin } from '../middleware/auth.js'
import { imageUpload } from '../middleware/upload.js'
import * as auth from '../controllers/auth.js'
import * as products from '../controllers/products.js'
import * as orders from '../controllers/orders.js'
import * as admin from '../controllers/admin.js'
import { categories, listings } from '../models/products.js'
import { orders as listOrders, sales } from '../models/orders.js'

const api = Router()
api.post('/auth/register', auth.register)
api.post('/auth/login', auth.login)
api.post('/auth/logout', auth.logout)
api.get(
  '/auth/me',
  (req, res, next) => {
    if (!req.headers.cookie?.includes('retraa=')) return res.json(null)
    requireUser(req, res, next)
  },
  (req, res) => res.json(req.user)
)
api.get('/categories', (req, res) => res.json(categories()))
api.get('/products', products.search)
api.get('/products/:id', products.detail)

api.use(requireUser)
api.post('/products', imageUpload('image'), products.create)
api.put('/products/:id', imageUpload('image'), products.changeListing)
api.delete('/products/:id', products.changeListing)
api.get('/seller/listings', (req, res) => res.json(listings(req.user.id)))
api.get('/seller/sales', (req, res) => res.json(sales(req.user.id)))
api.get('/cart', products.cart)
api.post('/cart', products.addToCart)
api.delete('/cart/:id', products.removeFromCart)
api.get('/orders', (req, res) => res.json(listOrders(req.user.id)))
api.post('/orders', imageUpload('screenshot'), orders.checkout)

api.use('/admin', requireAdmin)
api.get('/admin/stats', admin.stats)
api.get('/admin/users', admin.users)
api.patch('/admin/users/:id', admin.manageUser)
api.get('/admin/products', (req, res) => res.json(listings()))
api.patch('/admin/products/:id', products.moderate)
api.delete('/admin/products/:id', products.moderate)
api.get('/admin/orders', (req, res) => res.json(listOrders()))
api.get('/admin/payments/:id/screenshot', orders.screenshot)
api.patch('/admin/payments/:id', orders.review)
api.patch('/admin/orders/:id', orders.delivery)

export default api
