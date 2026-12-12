import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatPrice } from '../lib/formatPrice'
import { api, getToken } from '../services/api'

export default function ProductDetails() {
  const { id } = useParams()
  const [result, setResult] = useState({ id: null, product: null, loading: true, error: '' })

  useEffect(() => {
    let active = true
    api.getProduct(id, getToken())
      .then((result) => {
        if (active) setResult({ id, product: result, loading: false, error: '' })
      })
      .catch((requestError) => {
        if (active) setResult({ id, product: null, loading: false, error: requestError.message })
      })
    return () => { active = false }
  }, [id])

  if (result.id !== id || result.loading) return <div className="detail-state"><LoadingSpinner label="Loading product..." /></div>
  if (result.error) {
    return (
      <div className="detail-state state-card state-error" role="alert">
        <h2>We couldn’t open this product</h2><p>{result.error}</p>
        <Link className="button button-outline" to="/products">Back to products</Link>
      </div>
    )
  }
  const product = result.product
  if (!product) return null

  return (
    <section className="detail-page">
      <Link className="back-link" to="/products"><ArrowLeft size={17} /> Back to products</Link>
      <div className="detail-layout">
        <div className="detail-image">
          <img src={product.image} alt={product.title} onError={(event) => {
            event.currentTarget.hidden = true
            event.currentTarget.nextElementSibling.hidden = false
          }} />
          <div className="image-unavailable" hidden>Image unavailable</div>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">A Nook find</span>
          <h1>{product.title}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <div className="detail-divider" />
          <p className="detail-description">The seller has not shared any additional product information.</p>
          <div className="seller-note"><ShieldCheck size={18} /><span>Listed by a Nook seller</span></div>
          <Link className="button button-primary button-large" to="/products">Discover more <ArrowUpRight size={18} /></Link>
          <p className="detail-disclaimer">Product information shown is provided by the seller. This store does not process orders or payments.</p>
        </div>
      </div>
    </section>
  )
}
