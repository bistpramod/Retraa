import multer from 'multer'
import sharp from 'sharp'
import { randomUUID } from 'node:crypto'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { uploadPath } from '../config.js'
import { check } from './validate.js'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 15, fieldSize: 8192 },
})

export function imageUpload(name) {
  return [
    upload.single(name),
    async (req, res, next) => {
      if (!req.file) return next()
      const { mimetype, buffer } = req.file
      const formats = { 'image/jpeg': 'jpeg', 'image/png': 'png', 'image/webp': 'webp' }
      const error = 'Choose a valid JPG, PNG or WebP image under 5 MB (up to 25 megapixels).'
      check(buffer.length && Object.hasOwn(formats, mimetype), error)
      const image = sharp(buffer, { limitInputPixels: 25000000 })
      const info = await image.metadata().catch(() => null)
      check(info?.format === formats[mimetype], error)
      // Decode and re-encode the image, dropping metadata and any extra file content.
      const data = await image
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 88 })
        .toBuffer()
        .catch(() => null)
      check(data, error)
      const folder = name === 'image' ? 'products' : 'payments'
      const filename = randomUUID() + '.webp'
      const directory = join(uploadPath, folder)
      mkdirSync(directory, { recursive: true })
      const file = join(directory, filename)
      writeFileSync(file, data)
      req.image = folder === 'products' ? '/uploads/' + filename : filename
      res.on('finish', () => {
        if (res.statusCode >= 400) rmSync(file, { force: true })
      })
      next()
    },
  ]
}
