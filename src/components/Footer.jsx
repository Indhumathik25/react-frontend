import { ArrowUpRight, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand footer-logo" to="/">
            <span className="brand-mark"><ShoppingBag size={20} /></span>
            <span>nook<span className="brand-dot">.</span></span>
          </Link>
          <p>Thoughtful finds for the way you live.</p>
        </div>
        <div className="footer-links">
          <span className="footer-heading">Explore</span>
          <Link to="/">Home</Link>
          <Link to="/products">All products</Link>
        </div>
        <div className="footer-links">
          <span className="footer-heading">Your account</span>
          <Link to="/login">Log in</Link>
          <Link to="/register">Create account</Link>
        </div>
        <Link className="footer-top" to="/" aria-label="Back to home">Back to top <ArrowUpRight size={16} /></Link>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Nook Store</span>
        <span>Made for finding your next favourite thing.</span>
      </div>
    </footer>
  )
}
