import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { spawnSync } from 'node:child_process'

const temp = mkdtempSync(join(tmpdir(), 'retraa-test-'))
process.env.RETRAA_DATA_DIR = temp
process.env.NODE_ENV = 'test'
const { default: app } = await import('../server/app.js')
const { default: db } = await import('../server/database/db.js')
const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
after(() => {
  server.close()
  db.close()
  rmSync(temp, { recursive: true, force: true })
})

function client() {
  let cookie = ''
  return async (path, method = 'GET', data, expected = 200) => {
    const form = data instanceof FormData
    const headers = { cookie }
    if (data && !form) headers['Content-Type'] = 'application/json'
    const response = await fetch(url + '/api' + path, {
      method,
      headers,
      body: form ? data : JSON.stringify(data ?? undefined),
    })
    cookie = response.headers.get('set-cookie')?.split(';')[0] || cookie
    const result = response.headers.get('content-type')?.includes('json')
      ? await response.json()
      : await response.arrayBuffer()
    assert.equal(
      response.status,
      expected,
      method + ' ' + path + ' returned ' + response.status + ' ' + (result?.message || '')
    )
    return result
  }
}

const buyer = client(),
  seller = client(),
  admin = client(),
  other = client(),
  guest = client()
const sample = new Blob([readFileSync('client/public/images/catalogue/switch.webp')], { type: 'image/webp' })
const listing = {
  title: 'Test console',
  description: 'Includes a case and charger.',
  price: 9000,
  condition: 'Good',
  category_id: 5,
}
const formData = (fields) => {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.append(key, value)
  return form
}
const purchase = (cart, reference, extra = {}) =>
  formData({
    cart,
    reference,
    full_name: 'Demo Player',
    phone: '9800000000',
    address: 'Demo Road 10',
    city: 'Pokhara',
    method: 'Demo QR',
    ...extra,
  })
const add = (user, id, status = 201) => user('/cart', 'POST', { product_id: id }, status)
const verify = (id, expected = 204) =>
  admin('/admin/payments/' + id, 'PATCH', { status: 'Verified' }, expected)
const move = (id, status, expected = 204) => admin('/admin/orders/' + id, 'PATCH', { status }, expected)
const statusOf = (id) => db.prepare('SELECT status FROM products WHERE id=?').get(id).status

test('first start creates an intact, illustrated catalogue with sample orders', async () => {
  assert.equal(db.pragma('integrity_check', { simple: true }), 'ok')
  assert.deepEqual(db.pragma('foreign_key_check'), [])
  const items = await guest('/products')
  assert.equal(items.length, 27)
  assert.equal(new Set(items.map((i) => i.category_id)).size, 8)
  assert.equal((await guest('/categories')).length, 8)
  for (const { image } of db.prepare('SELECT image FROM products').all())
    assert.ok(existsSync('client/public' + image))
  assert.equal((await guest('/products?featured=1')).length, 4)
  assert.equal((await guest('/products?q=SwITch&min=22000&max=30000&category=5&condition=Good'))[0].id, 2)
  for (const sort of ['low', 'high']) {
    const prices = (await guest('/products?sort=' + sort)).map((p) => p.price)
    assert.deepEqual(
      prices,
      [...prices].sort((a, b) => (sort === 'low' ? a - b : b - a))
    )
  }
  await guest('/products?min=invalid', 'GET', null, 400)
  assert.deepEqual(await guest('/products?q=' + encodeURIComponent("' OR 1=1 --")), [])
})

test('registration, password checks, login, role checks and sample dashboard', async () => {
  await guest('/cart', 'GET', null, 401)
  await guest('/admin/users', 'GET', null, 401)
  const account = {
    full_name: 'Test User',
    email: 'test@example.test',
    password: 'Example123!',
    role: 'admin',
  }
  await other('/auth/register', 'POST', account, 400)
  account.confirm_password = account.password
  const user = await other('/auth/register', 'POST', account, 201)
  assert.equal(user.role, 'user')
  assert.ok(!user.password_hash)
  assert.match(db.prepare('SELECT password_hash FROM users WHERE id=?').get(user.id).password_hash, /^\$2/)
  await other('/auth/register', 'POST', account, 409)
  await other('/auth/logout', 'POST', null, 204)
  await other('/orders', 'GET', null, 401)
  await other('/auth/login', 'POST', { ...account, password: 'wrong' }, 401)
  await other('/auth/login', 'POST', account)
  for (const [user, email, password] of [
    [seller, 'seller', 'Seller123!'],
    [buyer, 'buyer', 'Buyer123!'],
    [admin, 'admin', 'Admin123!'],
  ]) {
    await user('/auth/login', 'POST', { email: email + '@retraa.com', password })
  }
  await buyer('/admin/users', 'GET', null, 403)
  await buyer('/admin/products/1', 'PATCH', { approval: 'approved' }, 403)
  assert.deepEqual(await admin('/admin/stats'), {
    users: 8,
    listings: 31,
    available: 27,
    sold: 3,
    orders: 4,
    pending: 1,
    verified: 3,
    delivered: 1,
  })
  assert.equal((await buyer('/orders')).length, 4)
  assert.deepEqual(await other('/orders'), [])
})

test('reject invalid uploads, moderate, edit, relist and remove with ownership checks', async () => {
  for (const invalid of [
    new Blob(['not a photo'], { type: 'image/jpeg' }),
    new Blob(['text'], { type: 'text/plain' }),
    new Blob([new Uint8Array(5300000)], { type: 'image/png' }),
  ])
    await seller('/products', 'POST', formData({ ...listing, image: invalid }), 400)
  await seller('/products', 'POST', listing, 400)
  await seller('/products', 'POST', formData({ ...listing, price: -5, image: sample }), 400)
  const item = await seller(
    '/products',
    'POST',
    formData({ ...listing, image: sample, approval: 'approved', seller_id: 4 }),
    201
  )
  assert.equal(item.approval, 'pending')
  assert.equal(item.seller_id, 3)
  assert.equal((await fetch(url + item.image)).status, 200)
  const path = '/products/' + item.id
  await guest(path, 'GET', null, 404)
  await other(path, 'PUT', listing, 403)
  await other(path, 'DELETE', null, 403)
  await admin('/admin' + path, 'PATCH', { approval: 'rejected' })
  assert.equal((await seller('/seller/listings')).find((i) => i.id === item.id).approval, 'rejected')
  await admin('/admin' + path, 'PATCH', { approval: 'approved' })
  assert.equal((await guest(path)).title, 'Test console')
  await add(seller, item.id, 403)
  const edited = await seller(path, 'PUT', { ...listing, price: 7800 })
  assert.equal(edited.approval, 'pending')
  assert.equal(edited.price, 7800)
  await seller(path, 'DELETE')
  await guest(path, 'GET', null, 404)
})

test('checkout recalculates prices, protects proof, locks stock and enforces delivery order', async () => {
  await add(buyer, 1)
  await add(buyer, 1, 409)
  await add(buyer, 2)
  assert.equal((await buyer('/cart')).total, 35000)
  await buyer('/cart/2', 'DELETE')
  await buyer('/orders', 'POST', purchase('1:1', 'STALE'), 409)
  await buyer('/orders', 'POST', purchase('1:6500', 'FAIL', { method: 'Cash' }), 400)
  const order = await buyer(
    '/orders',
    'POST',
    purchase('1:6500', 'PAY-1', {
      total: 1,
      status: 'Verified',
      screenshot: sample,
    }),
    201
  )
  assert.equal(order.total, 6500)
  assert.equal(statusOf(1), 'reserved')
  assert.equal((await buyer('/orders'))[0].payment_status, 'Pending Verification')
  assert.equal((await buyer('/cart')).items.length, 0)
  await seller('/products/1', 'DELETE', null, 409)
  await admin('/admin/products/1', 'DELETE', null, 409)
  await add(other, 1, 409)
  const path = '/admin/payments/' + order.id
  await buyer(path, 'PATCH', { status: 'Verified' }, 403)
  await buyer(path + '/screenshot', 'GET', null, 403)
  assert.ok((await admin(path + '/screenshot')).byteLength > 1000)
  await move(order.id, 'Processing', 409)
  await verify(order.id)
  assert.equal(statusOf(1), 'sold')
  await verify(order.id, 409)
  await move(order.id, 'Delivered', 409)
  await move(order.id, 'Processing')
  await move(order.id, 'Shipped')
  await move(order.id, 'Cancelled', 409)
  await move(order.id, 'Out for Delivery')
  await move(order.id, 'Delivered')
  await move(order.id, 'Cancelled', 409)
  await seller('/products/1', 'PUT', listing, 409)
  const sale = (await seller('/seller/sales')).find((s) => s.order_id === order.id)
  assert.equal(sale.price, 6500)
  assert.equal(sale.delivery_status, 'Delivered')
})

test('one of two simultaneous buyers wins, rejection releases, failed multi-item order rolls back', async () => {
  await Promise.all([add(buyer, 2), add(other, 2)])
  const race = (user) =>
    user('/orders', 'POST', purchase('2:28500', 'RACE-' + (user === buyer ? 'A' : 'B')), 201)
  const responses = await Promise.allSettled([race(buyer), race(other)])
  assert.equal(responses.filter((r) => r.status === 'fulfilled').length, 1)
  assert.match(responses.find((r) => r.status === 'rejected').reason.message, /returned 409/)
  const winner = responses.find((r) => r.status === 'fulfilled').value
  await admin('/admin/payments/' + winner.id, 'PATCH', { status: 'Rejected' }, 204)
  assert.equal(statusOf(2), 'available')
  await buyer('/cart/2', 'DELETE')
  await other('/cart/2', 'DELETE')
  await add(buyer, 2)
  await add(buyer, 3)
  const cart = (await buyer('/cart')).items.map((i) => i.id + ':' + i.price).join(',')
  await buyer('/orders', 'POST', purchase(cart, 'PAY-1'), 409)
  assert.equal(statusOf(2), 'available')
  assert.equal(statusOf(3), 'available')
  const order = await buyer('/orders', 'POST', purchase(cart, 'MULTI'), 201)
  assert.equal(order.total, 30900)
  await verify(order.id)
  await move(order.id, 'Cancelled')
  assert.equal(statusOf(2), 'available')
  assert.equal(statusOf(3), 'available')
  await move(order.id, 'Processing', 409)
  await buyer('/orders', 'POST', purchase(cart, 'EMPTY'), 409)
})

test('suspension, admin removal, own payment protection, cancellation and restart', async () => {
  await admin('/admin/users/3', 'PATCH', { active: false }, 204)
  await seller('/seller/listings', 'GET', null, 401)
  await guest('/products/5', 'GET', null, 404)
  await admin('/admin/users/3', 'PATCH', { active: true }, 204)
  await admin('/admin/users/1', 'PATCH', { active: false }, 403)
  await admin('/admin/products/6', 'DELETE')
  await guest('/products/6', 'GET', null, 404)
  await add(admin, 5)
  const order = await admin('/orders', 'POST', purchase('5:8900', 'MY-ORDER'), 201)
  await verify(order.id, 403)
  await move(order.id, 'Cancelled')
  assert.equal(statusOf(5), 'available')
  const before = await admin('/admin/stats')
  const restart = spawnSync(process.execPath, ['server/database/db.js'], { encoding: 'utf8' })
  assert.equal(restart.status, 0, restart.stderr)
  assert.deepEqual(await admin('/admin/stats'), before)
  assert.deepEqual(db.pragma('foreign_key_check'), [])
})

test('the Vite proxy allows same-origin form posts and rejects other origins', async () => {
  const { createServer } = await import('vite')
  process.env.PORT = String(server.address().port)
  const vite = await createServer({
    root: 'client',
    cacheDir: join(temp, 'vite-cache'),
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    await vite.listen()
    const base = 'http://127.0.0.1:' + vite.httpServer.address().port
    const login = (origin) =>
      fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: { origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'buyer@retraa.com', password: 'Buyer123!' }),
      })
    assert.equal((await login(base)).status, 200)
    assert.equal((await login('https://example.test')).status, 403)
  } finally {
    await vite.close()
  }
})

test('production requires a private key and skips demo users and products', () => {
  const env = { ...process.env, NODE_ENV: 'production', JWT_SECRET: '' }
  const missing = spawnSync(process.execPath, ['server/database/db.js'], { env, encoding: 'utf8' })
  assert.match(missing.stderr, /Set JWT_SECRET/)
  env.JWT_SECRET = 'test-only-isolated-secret-for-configuration-checks'
  const result = spawnSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
    import db from './server/database/db.js'
    console.log(['categories','users','products'].map(name => db.prepare('SELECT count(*) FROM ' + name).pluck().get()).join(','))
  `,
    ],
    { env, encoding: 'utf8' }
  )
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), '8,0,0')
})
