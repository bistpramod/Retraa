import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { StoreProvider } from './context/Store'
import { Header, Footer } from './components/Layout'
import { Empty, ProductClips } from './components/Common'
import Home from './pages/Home'
import { Marketplace, Detail, Saved } from './pages/Marketplace'
import { Auth, Protected } from './pages/Auth'
import { Listings, Sell } from './pages/Seller'
import { Cart } from './pages/Cart'
import Orders from './pages/Orders'
import Admin from './pages/Admin'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/outfit/index.css'
import './styles/main.css'
import './styles/shop.css'
import './styles/account.css'
import './styles/responsive.css'

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <ProductClips />
        <Header />
        <main className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/products/:id" element={<Detail />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/login" element={<Auth key="login" />} />
            <Route path="/register" element={<Auth key="register" register />} />
            <Route
              path="/sell"
              element={
                <Protected>
                  <Sell />
                </Protected>
              }
            />
            <Route
              path="/listings"
              element={
                <Protected>
                  <Listings />
                </Protected>
              }
            />
            <Route
              path="/listings/:id/edit"
              element={
                <Protected>
                  <Sell />
                </Protected>
              }
            />
            <Route
              path="/cart"
              element={
                <Protected>
                  <Cart />
                </Protected>
              }
            />
            <Route
              path="/checkout"
              element={
                <Protected>
                  <Cart checkout />
                </Protected>
              }
            />
            <Route
              path="/orders"
              element={
                <Protected>
                  <Orders />
                </Protected>
              }
            />
            <Route
              path="/admin"
              element={
                <Protected admin>
                  <Admin />
                </Protected>
              }
            />
            <Route path="*" element={<Empty title="Page not found" />} />
          </Routes>
        </main>
        <Footer />
      </StoreProvider>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)
