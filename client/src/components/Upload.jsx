import { useEffect, useState } from 'react'
import { ImagePlus } from 'lucide-react'

export default function Upload({ current, payment }) {
  const [photo, setPhoto] = useState('')
  const [error, setError] = useState('')
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo)
    },
    [photo]
  )
  function change(event) {
    const input = event.target
    const file = input.files[0]
    const invalid =
      file && (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    setError(invalid ? 'Choose a JPG, PNG or WebP up to 5 MB.' : '')
    if (invalid) input.value = ''
    setPhoto(file && !invalid ? URL.createObjectURL(file) : '')
  }
  return (
    <label>
      {payment ? 'Demo screenshot (optional)' : 'Product image'}
      <div className="upload">
        {photo || current ? <img src={photo || current} alt="Preview" /> : <ImagePlus />}
        <div>
          <input
            type="file"
            name={payment ? 'screenshot' : 'image'}
            accept="image/jpeg,image/png,image/webp"
            onChange={change}
            required={!payment && !current}
          />
          <small>JPG, PNG or WebP up to 5 MB</small>
        </div>
      </div>
      {error && (
        <span role="alert" className="error">
          {error}
        </span>
      )}
    </label>
  )
}
