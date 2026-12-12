import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/formatPrice'

export default function ProductCard({ product, number }) {
  const id = product._id || product.id

  return (
    <Link className="product-card" to={`/products/${encodeURIComponent(id)}`}>
      <div className="product-image-wrap">
        <img
          className="product-image"
          src={product.image}
          alt={product.title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.hidden = true
            event.currentTarget.nextElementSibling.hidden = false
          }}
        />
        <div className="image-unavailable" hidden>Image unavailable</div>
        <span className="product-number">{String(number).padStart(2, '0')}</span>
        <span className="product-arrow"><ArrowUpRight size={19} /></span>
      </div>
      <div className="product-card-info">
        <h3>{product.title}</h3>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
    </Link>
  )
}
