import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import useAuthStore from '../store/authStore'

export default function RegisterPage() {
  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate  = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name, email: form.email, password: form.password,
      })
      login(data.user, data.token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-6 relative overflow-hidden py-16">

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-12">
          <Link to="/" className="inline-block">
            <p className="font-accent text-2xl tracking-[0.22em] text-ink uppercase">Myreva</p>
            <p className="font-display text-sm tracking-[0.12em] text-olive-600 italic">Olfactives</p>
          </Link>
        </div>

        <div className="bg-surface border border-line p-10">
          <div className="mb-8">
            <p className="font-accent text-[10px] tracking-[0.22em] text-olive-600 uppercase mb-2">Join us</p>
            <h1 className="font-display text-4xl text-ink">Create Account</h1>
            <div className="rule mt-4" />
          </div>

          {error && (
            <div className="mb-6 border border-danger-line bg-danger-soft px-4 py-3">
              <p className="font-body text-xs text-danger tracking-wide">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { name: 'name',     label: 'Full Name',       type: 'text',     placeholder: 'Your name' },
              { name: 'email',    label: 'Email',           type: 'email',    placeholder: 'your@email.com' },
              { name: 'password', label: 'Password',        type: 'password', placeholder: '••••••••' },
              { name: 'confirm',  label: 'Confirm Password',type: 'password', placeholder: '••••••••' },
            ].map(({ name, label, type, placeholder }) => (
              <div key={name}>
                <label className="font-accent text-[10px] tracking-[0.2em] text-ink-muted uppercase block mb-2">{label}</label>
                <input
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  required
                  className="field"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-line text-center">
            <p className="font-body text-xs text-ink-muted tracking-wide">
              Already have an account?{' '}
              <Link to="/login" className="text-olive-600 hover:text-olive-700 transition-colors">Sign in</Link>
            </p>
          </div>
        </div>

        <p className="text-center mt-6">
          <Link to="/" className="font-body text-xs text-ink-muted hover:text-ink tracking-widest uppercase transition-colors">
            ← Back to Home
          </Link>
        </p>
      </div>
    </div>
  )
}
