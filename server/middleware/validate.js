export function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status })
}

export function field(value, label, min = 1, max = 100) {
  const clean = typeof value === 'string' ? value.trim() : ''
  check(clean.length >= min && clean.length <= max, label + ' must be ' + min + '–' + max + ' characters.')
  return clean
}

export function integer(value, label = 'ID', min = 1, max = Number.MAX_SAFE_INTEGER) {
  check(
    ['string', 'number'].includes(typeof value) &&
      /^\d+$/.test(value) &&
      Number.isSafeInteger(+value) &&
      +value >= min &&
      +value <= max,
    'Invalid ' + label + '.'
  )
  return Number(value)
}

export function choice(value, allowed, label) {
  check(allowed.includes(value), 'Invalid ' + label + '.')
  return value
}
