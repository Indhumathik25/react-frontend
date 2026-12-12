import { ArrowRight, Eye, EyeOff, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import InputField from '../components/InputField'
import { api } from '../services/api'

function validateForm({ username, email, password, confirmPassword }) {
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) {
    return 'Username must be 3–30 characters and use only letters, numbers, and underscores.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.'
  if (password.length < 8 || password.length > 72) return 'Password must be 8–72 characters long.'
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include a lowercase letter, an uppercase letter, and a number.'
  }
  if (password !== confirmPassword) return 'Your passwords do not match.'
  return ''
}

export default function Register() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const validationError = validateForm({ username, email, password, confirmPassword })
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await api.register({ username: username.trim(), email: email.trim(), password, role })
      navigate('/login', { replace: true, state: { notice: result?.msg || 'Registration complete. Please log in.' } })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-aside auth-aside-register">
        <div className="auth-aside-content">
          <span className="auth-aside-mark"><ShoppingBag size={25} /></span>
          <span className="eyebrow">Make room for good things</span>
          <h2>Find your<br />kind of Nook.</h2>
          <p>Join as a shopper or share your own finds with a community that cares.</p>
        </div>
        <span className="auth-aside-caption">Thoughtful finds, from good people.</span>
      </div>
      <div className="auth-form-side">
        <form className="auth-form register-form" onSubmit={handleSubmit}>
          <span className="eyebrow">Join the community</span>
          <h1>Create an account</h1>
          <p className="auth-subtitle">A few details and you’re in.</p>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <InputField id="username" label="Username" autoComplete="username" placeholder="Your username" value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={30} required />
          <InputField id="register-email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label className="field role-field" htmlFor="role">
            <span>How will you use Nook?</span>
            <select id="role" value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="buyer">I’m here to discover (buyer)</option>
              <option value="seller">I’d like to sell (seller)</option>
            </select>
          </label>
          <div className="password-field">
            <InputField id="register-password" label="Password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} required />
            <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="password-field">
            <InputField id="confirm-password" label="Confirm password" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Enter your password again" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="password-hint">Use 8–72 characters with a lowercase letter, uppercase letter and number.</p>
          <Button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account...' : <>Create account <ArrowRight size={17} /></>}</Button>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </form>
      </div>
    </div>
  )
}
