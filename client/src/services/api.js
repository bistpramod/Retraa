import { useState, useEffect } from 'react'

export async function api(path, method = 'GET', data) {
  const form = data instanceof FormData
  const response = await fetch('/api' + path, {
    method,
    headers: data && !form ? { 'Content-Type': 'application/json' } : {},
    body: form ? data : JSON.stringify(data),
  })
  if (response.status === 204) return null
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('signed-out'))
    throw new Error(result?.message || 'Could not connect to the marketplace.')
  }
  return result
}

export function useApi(path) {
  const [result, setResult] = useState({})
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    if (path) {
      api(path)
        .then((data) => active && setResult({ data, path }))
        .catch((error) => active && setResult({ error: error.message, path }))
    }
    return () => {
      active = false
    }
  }, [path, version])
  return { ...(result.path === path ? result : {}), reload: () => setVersion((v) => v + 1) }
}

export const conditions = ['Brand New', 'Like New', 'Good', 'Fair']
export const stages = [
  'Order Placed',
  'Payment Verified',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
]
export const money = (value) => 'NPR ' + value.toLocaleString('en-US')
export const date = (value) =>
  new Date(value.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
export const orderNumber = (id) => '#RT-' + String(id).padStart(4, '0')
