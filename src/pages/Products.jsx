import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import LoadingSpinner from '../components/LoadingSpinner'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../context/useAuth'
import { api, getToken } from '../services/api'

export default function Products() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    api.listProducts(getToken())
      .then((result) => {
        if (active) setProducts(Array.isArray(result) ? result : [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [user])

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) =>
      String(product.title || '').toLowerCase().includes(search.trim().toLowerCase()))
    return filtered.sort((a, b) => {
      if (sort === 'price-low') return Number(a.price) - Number(b.price)
      if (sort === 'price-high') return Number(b.price) - Number(a.price)
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    })
  }, [products, search, sort])

  return (
    <div className="catalog-page">
      <section className="catalog-intro">
        <div><span className="eyebrow">The Nook collection</span><h1>Find something<br /><span>to love.</span></h1></div>
        <p>Good design, useful objects, and little things that make every day feel a bit more special.</p>
      </section>
      {user ? (
        <>
          <div className="catalog-toolbar">
            <label className="search-box">
              <Search size={19} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." aria-label="Search products by name" />
              {search && <button type="button" className="clear-search" onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}
            </label>
            <label className="sort-control">
              <SlidersHorizontal size={17} />
              <span className="sort-label">Sort</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
                <option value="newest">Latest first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
          {loading ? <LoadingSpinner /> : error ? (
            <div className="state-card state-error" role="alert">
              <h2>We couldn’t load the collection</h2><p>{error}</p>
              <Button onClick={() => window.location.reload()}>Try again</Button>
            </div>
          ) : visibleProducts.length ? (
            <>
              <div className="catalog-result-count">{visibleProducts.length} {visibleProducts.length === 1 ? 'find' : 'finds'} to explore</div>
              <div className="product-grid catalog-grid">
                {visibleProducts.map((product, index) => <ProductCard key={product._id || product.id} product={product} number={index + 1} />)}
              </div>
            </>
          ) : (
            <div className="state-card state-empty">
              <span className="empty-graphic"><Search size={23} /></span>
              <h2>{products.length ? 'No matches just yet' : 'The shelves are taking shape'}</h2>
              <p>{products.length ? 'Try another search or clear the search field.' : 'There are no products in the live collection yet. Please check back soon.'}</p>
              {products.length > 0 && search && <Button variant="outline" onClick={() => setSearch('')}>Clear search</Button>}
              {!products.length && <Link className="text-link" to="/">Back home <span aria-hidden="true">→</span></Link>}
            </div>
          )}
        </>
      ) : (
        <div className="state-card state-empty">
          <span className="empty-graphic"><Search size={23} /></span>
          <h2>Sign in to browse the collection</h2>
          <p>The live catalog is available to authenticated shoppers.</p>
          <Link className="button button-primary" to="/login">Log in to continue</Link>
        </div>
      )}
    </div>
  )
}
