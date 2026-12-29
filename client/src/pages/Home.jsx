import { Link } from 'react-router-dom'
import { ArrowRight, Plus, Search, PackageCheck, ScanQrCode, Clock3 } from 'lucide-react'
import { useStore } from '../context/Store'
import { useApi } from '../services/api'
import { PixelIcon, PixelStar } from '../components/Pixels'
import { Grid } from '../components/Common'

const labels = [
  'PC Games',
  'PlayStation',
  'Xbox',
  'Nintendo',
  'Consoles',
  'Accessories',
  'Retro Games',
  'Collectibles',
]

function Collection({ title, icon, featured }) {
  const { data, error } = useApi('/products?limit=4' + (featured ? '&featured=1' : ''))
  if (!data?.length && !error) return null
  return (
    <section>
      <div className="heading">
        <h2>
          {icon}
          {title}
        </h2>
        <Link to="/marketplace" className="purple">
          View all <ArrowRight />
        </Link>
      </div>
      <Grid items={data} error={error} />
    </section>
  )
}

export default function Home() {
  const { categories } = useStore()
  return (
    <div className="home">
      <div className="hero">
        <h1>
          Buy. Sell.
          <br />
          <span>Play Again.</span>
        </h1>
        <p>Nepal’s marketplace for pre-owned games, consoles, and gear.</p>
        <div className="actions">
          <Link to="/marketplace" className="btn">
            Browse Marketplace <ArrowRight />
          </Link>
          <Link to="/sell" className="btn secondary">
            <Plus /> Sell Your Gear
          </Link>
        </div>
      </div>
      <section className="browse">
        <div className="heading">
          <h2>Browse by category</h2>
        </div>
        <div className="categories">
          {categories.map((c) => (
            <Link to={'/marketplace?category=' + c.id} key={c.id} title={c.name}>
              <PixelIcon id={c.id} />
              {labels[c.id - 1] || c.name}
            </Link>
          ))}
        </div>
      </section>
      <Collection title="Featured listings" icon={<PixelStar />} featured />
      <Collection title="Recently listed" icon={<Clock3 className="purple" />} />
      <section id="how">
        <div className="heading">
          <h2>How Retraa works</h2>
        </div>
        <div className="steps">
          <div>
            <Search />
            <h3>Find or list gear</h3>
            <p>
              Shop from other players or list your own gear. An admin reviews each listing before it goes
              live.
            </p>
          </div>
          <div>
            <ScanQrCode />
            <h3>Reserve your find</h3>
            <p>Add it to your cart and submit a demo payment reference. No real money changes hands.</p>
          </div>
          <div>
            <PackageCheck />
            <h3>Track the delivery</h3>
            <p>Once an admin verifies the payment, follow your order from processing to delivery.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
