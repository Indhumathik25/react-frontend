import { ArrowRight, AtSign, LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import { useAuth } from '../context/useAuth'

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    signOut()
    navigate('/', { replace: true })
  }

  return (
    <section className="profile-page">
      <div className="profile-intro">
        <span className="eyebrow">Your Nook</span>
        <h1>Account<br /><span>details.</span></h1>
        <p>Your sign-in details and account type.</p>
      </div>
      <div className="profile-card">
        <div className="profile-avatar">{user?.email.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          <span className="eyebrow">ACCOUNT INFORMATION</span>
          <div className="profile-row"><AtSign size={18} /><div><span>Email address</span><strong>{user?.email}</strong></div></div>
          <div className="profile-row"><ShieldCheck size={18} /><div><span>Account role</span><strong className="capitalize">{user?.role}</strong></div></div>
          <div className="profile-row"><UserRound size={18} /><div><span>Account ID</span><strong className="profile-id">{user?.id}</strong></div></div>
          <div className="profile-rule" />
          <p className="profile-note">Your account name is not included in the backend login token, so only the available account details are shown here.</p>
          <Button variant="outline" onClick={handleLogout}>Log out <LogOut size={17} /></Button>
        </div>
      </div>
      <div className="profile-back"><button className="text-link" type="button" onClick={() => navigate('/products')}>Continue browsing <ArrowRight size={17} /></button></div>
    </section>
  )
}
