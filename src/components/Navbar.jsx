import { Menu, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  function logout() {
    signOut()
    setMenuOpen(false)
    navigate('/')
  }

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" aria-label="Nook home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><ShoppingBag size={21} strokeWidth={2.2} /></span>
          <span>nook<span className="brand-dot">.</span></span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`nav-content${menuOpen ? ' nav-open' : ''}`} aria-label="Main navigation">
          <div className="nav-links">
            <NavLink className={linkClass} to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>
            <NavLink className={linkClass} to="/products" onClick={() => setMenuOpen(false)}>Products</NavLink>
            {user?.role === 'seller' && (
              <NavLink className={linkClass} to="/seller" onClick={() => setMenuOpen(false)}>Seller studio</NavLink>
            )}
          </div>
          <div className="nav-actions">
            {user ? (
              <>
                <Link className="nav-profile" to="/profile" onClick={() => setMenuOpen(false)}>
                  <span className="avatar">{user.email.charAt(0).toUpperCase()}</span>
                  <span>My account</span>
                </Link>
                <button className="nav-login" onClick={logout}>Log out</button>
              </>
            ) : (
              <>
                <NavLink className="nav-login" to="/login" onClick={() => setMenuOpen(false)}>Log in</NavLink>
                <Link className="button button-primary nav-register" to="/register" onClick={() => setMenuOpen(false)}>Get started</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
