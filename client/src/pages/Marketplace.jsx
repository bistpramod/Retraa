import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronRight, SlidersHorizontal, UserRound, X } from 'lucide-react'
import { useStore } from '../context/Store'
import { Add, Badge, Empty, Grid, Notice, ProductImage, Save } from '../components/Common'
import { conditions, money, useApi } from '../services/api'

export function Marketplace() {
  const { categories } = useStore()
  const [params, setParams] = useSearchParams()
  const { data, error } = useApi('/products?' + params)
  const q = params.get('q')
  function filter(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const bind = (key) => ({ value: params.get(key) || '', onChange: (e) => filter(key, e.target.value) })
  return (
    <>
      <div className="heading">
        <h1>Marketplace</h1>
        <span className="muted">{data && data.length + ' available'}</span>
      </div>
      <div className="filters panel">
        <label>
          Category
          <select {...bind('category')}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Condition
          <select {...bind('condition')}>
            <option value="">All conditions</option>
            {conditions.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div className="price-range">
          Price (NPR)
          <div>
            <input aria-label="Minimum price" type="number" placeholder="Min" min="0" {...bind('min')} /> –
            <input aria-label="Maximum price" type="number" placeholder="Max" min="0" {...bind('max')} />
          </div>
        </div>
        <label>
          Sort by
          <select {...bind('sort')}>
            <option value="">Newest first</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </label>
        <button className="btn secondary" onClick={() => setParams({})}>
          <SlidersHorizontal />
          Reset
        </button>
      </div>
      {q && (
        <button className="chip" onClick={() => filter('q', '')}>
          Results for “{q}” <X size={15} />
        </button>
      )}
      <Grid items={data} error={error} />
    </>
  )
}

export function Saved() {
  const { saved } = useStore()
  const { data, error } = useApi('/products')
  const items = data?.filter((item) => saved.includes(item.id))
  return (
    <>
      <h1>Saved items</h1>
      <p className="intro">Available listings you’ve saved on this device.</p>
      {items?.length === 0 ? (
        <Empty title="Nothing saved yet" message="Tap the heart on a listing to keep it here." />
      ) : (
        <Grid items={items} error={error} />
      )}
    </>
  )
}

export function Detail() {
  const { id } = useParams()
  const { data: item, error } = useApi('/products/' + id)
  if (error) return <Empty title="Listing unavailable" message={error} />
  if (!item) return <Notice />
  return (
    <>
      <div className="crumbs">
        <Link to="/marketplace">Marketplace</Link>
        <ChevronRight />
        <Link to={'/marketplace?category=' + item.category_id}>{item.category}</Link>
      </div>
      <div className="detail">
        <ProductImage item={item} />
        <div>
          <div className="actions">
            <Badge value={item.condition} />
            <Badge value={item.status} />
          </div>
          <h1>{item.title}</h1>
          <h2 className="purple">{money(item.price)}</h2>
          <p>{item.description}</p>
          <div className="seller">
            <UserRound />
            Sold by <b>@{item.seller}</b>
          </div>
          <div className="actions">
            <Add item={item} />
            <Save id={item.id} />
          </div>
        </div>
      </div>
    </>
  )
}
