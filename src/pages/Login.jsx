import { ArrowRight, Eye, EyeOff, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import InputField from '../components/InputField'
import { useAuth } from '../context/useAuth'
import { api } from '../services/api'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await api.login({ email: email.trim(), password })
      if (!result?.token) throw new Error('The server did not return a login token. Please try again.')
      const loggedInUser = signIn(result.token)
      const destination = location.state?.from?.pathname
      navigate(destination || (loggedInUser.role === 'seller' ? '/seller' : '/products'), { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-aside auth-aside-login">
        <div className="auth-aside-content">
          <span className="auth-aside-mark"><ShoppingBag size={25} /></span>
          <span className="eyebrow">Welcome to Nook</span>
          <h2>Find the<br />good stuff.</h2>
          <p>Sign in to explore thoughtful finds from independent sellers.</p>
        </div>
        <span className="auth-aside-caption">A little more you, every day.</span>
      </div>
      <div className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <span className="eyebrow">Your nook awaits</span>
          <h1>Welcome back</h1>
          <p className="auth-subtitle">Enter your details to sign in to your account.</p>
          {location.state?.notice && <div className="notice-banner" role="status">{location.state.notice}</div>}
          {error && <div className="form-alert" role="alert">{error}</div>}
          <InputField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <div className="password-field">
            <InputField id="password" label="Password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <Button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in...' : <>Sign in <ArrowRight size={17} /></>}</Button>
          <p className="auth-switch">New to Nook? <Link to="/register">Create an account</Link></p>
        </form>
      </div>
    </div>
  )
}
