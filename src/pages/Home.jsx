import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/useAuth'
import { api, getToken } from '../services/api'

function ProductShelf({ title, eyebrow, products, emptyMessage }) {
  return (
    <section className="section-block">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
        </div>
        <Link className="text-link" to="/products">Explore all <ArrowRight size={17} /></Link>
      </div>
      {products.length ? (
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductCard key={product._id || product.id} product={product} number={index + 1} />
          ))}
        </div>
      ) : (
        <div className="empty-shelf">
          <Sparkles size={22} />
          <p>{emptyMessage}</p>
        </div>
      )}
    </section>
  )
}

export default function Home() {
  const { user } = useAuth()
  const [catalog, setCatalog] = useState({ userId: null, products: [], loading: true, error: '' })

  useEffect(() => {
    if (!user) return

    let active = true
    api.listProducts(getToken())
      .then((result) => {
        if (active) setCatalog({
          userId: user.id,
          products: Array.isArray(result) ? result : [],
          loading: false,
          error: '',
        })
      })
      .catch((requestError) => {
        if (active) setCatalog({ userId: user.id, products: [], loading: false, error: requestError.message })
      })
    return () => { active = false }
  }, [user])

  const loading = Boolean(user && (catalog.userId !== user.id || catalog.loading))
  const error = user && catalog.userId === user.id ? catalog.error : ''
  const products = user && catalog.userId === user.id ? catalog.products : []
  const latestProducts = [...products]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4)
  const featuredProducts = products.slice(0, 4)

  return (
    <div>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="hero-kicker"><span className="kicker-line" /> A little more you, every day</span>
          <h1>Good things.<br /><span>Found here.</span></h1>
          <p>Discover thoughtful finds from independent sellers, made to bring a little joy to everyday living.</p>
          <div className="hero-actions">
            <Link className="button button-primary button-large" to="/products">Explore the collection <ArrowRight size={18} /></Link>
            {!user && <Link className="hero-secondary" to="/register">Join the community</Link>}
          </div>
          <div className="hero-note"><ArrowDown size={16} /> Scroll to discover</div>
        </div>
        <div className="hero-art" role="img" aria-label="A curated selection of home and lifestyle pieces">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <img
            src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85"
            alt="Warm, thoughtfully styled living space"
          />
          <div className="hero-image-label"><span>THE EVERYDAY EDIT</span><strong>Find your little<br />something.</strong></div>
          <span className="hero-sticker">A good<br />find ↗</span>
        </div>
        <div className="hero-index">01 <span>/</span> 03</div>
      </section>

      <div className="trust-strip">
        <span>Curated with care</span><i />
        <span>Independent sellers</span><i />
        <span>Everyday favourites</span>
      </div>

      {loading ? (
        <div className="home-loading"><LoadingSpinner label="Finding the latest products..." /></div>
      ) : error ? (
        <section className="section-block">
          <div className="inline-error" role="alert">{error}</div>
          <div className="section-heading"><div><span className="eyebrow">From our sellers</span><h2>Find your next favourite</h2></div></div>
          <p className="muted-copy">Product shelves could not be loaded. Please try again from the products page.</p>
          <Link className="text-link" to="/products">Open products <ArrowRight size={17} /></Link>
        </section>
      ) : user ? (
        <>
          <ProductShelf
            eyebrow="A few good things"
            title="Featured finds"
            products={featuredProducts}
            emptyMessage="No products are available yet. Check back soon to see what our sellers have added."
          />
          <section className="soft-section">
            <ProductShelf
              eyebrow="Fresh from the shop"
              title="Latest arrivals"
              products={latestProducts}
              emptyMessage="New arrivals will appear here as soon as sellers add products."
            />
          </section>
        </>
      ) : (
        <>
          <section className="member-shelf">
            <div className="member-shelf-mark"><Sparkles size={23} /></div>
            <div><span className="eyebrow">A better little browse</span><h2>See what’s in store</h2><p>Sign in to browse the live product collection from our sellers.</p></div>
            <Link className="button button-dark" to="/login">Log in to explore <ArrowRight size={17} /></Link>
          </section>
          <ProductShelf
            eyebrow="A few good things"
            title="Featured finds"
            products={[]}
            emptyMessage="Sign in to see featured products from the live collection."
          />
          <section className="soft-section">
            <ProductShelf
              eyebrow="Fresh from the shop"
              title="Latest arrivals"
              products={[]}
              emptyMessage="Sign in to browse the latest products added by sellers."
            />
          </section>
        </>
      )}

      <section className="seller-callout">
        <div className="seller-callout-art">
          <img src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=85" alt="Creative workspace with a notebook and supplies" loading="lazy" />
          <span>Made by you. Found by them.</span>
        </div>
        <div className="seller-callout-copy">
          <span className="eyebrow">For the makers & finders</span>
          <h2>Have something<br />good to share?</h2>
          <p>Bring your products to a community that loves finding something special.</p>
          <Link className="text-link" to={user?.role === 'seller' ? '/seller' : user ? '/products' : '/register'}>
            {user?.role === 'seller' ? 'Open seller studio' : user ? 'Browse the collection' : 'Become a seller'} <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  )
}
