import express from 'express'
import multer from 'multer'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import { port, uploadPath } from './config.js'
import api from './routes/api.js'

const app = express()
app.disable('x-powered-by')
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  if (req.path.startsWith('/api')) res.set('Cache-Control', 'no-store')
  const origin = req.headers.origin
  if (
    !['GET', 'HEAD'].includes(req.method) &&
    origin &&
    (!URL.canParse(origin) || new URL(origin).host !== req.headers.host)
  ) {
    return res.status(403).json({ message: 'Use the Retraa website for this request.' })
  }
  next()
})
app.use(express.json({ limit: '32kb' }))
app.use(
  '/api',
  (req, res, next) => {
    req.body ??= {}
    next()
  },
  api
)
app.use('/uploads', express.static(join(uploadPath, 'products'), { index: false }))
app.use(['/api', '/uploads'], (req, res) => res.status(404).json({ message: 'Resource not found.' }))

const dist = join(import.meta.dirname, '../client/dist')
if (existsSync(join(dist, 'index.html'))) {
  app.use(express.static(dist))
  app.get('/{*path}', (req, res) => res.sendFile(join(dist, 'index.html')))
}

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: 'Upload one JPG, PNG or WebP image up to 5 MB.' })
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message })
  }
  console.error(error)
  res.status(500).json({ message: 'There was a server error. Please try again.' })
})

export default app
if (process.argv[1] === import.meta.filename) {
  app.listen(port, '127.0.0.1', (error) => {
    if (error) throw error
    console.log('Retraa API ready at http://127.0.0.1:' + port)
  })
}
