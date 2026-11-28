// admin/pages/Login.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaLock, FaEnvelope, FaEye, FaEyeSlash } from 'react-icons/fa'
import authService from '../services/authService'
// In production admin runs under /admin/, so use base-aware public asset paths.
const logo = `${import.meta.env.BASE_URL}white-short-logo.webp`
const fallbackLogo = `${import.meta.env.BASE_URL}short-logo.webp`

// ── Field MUST be outside Login component ─────────────────────────────────────
// Defining it inside causes re-mount on every keystroke → input loses focus
function Field({ name, label, type, icon: Icon, placeholder, value, onChange, showPass, onTogglePass, error }) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-[1.2px]">
        {label}
      </label>
      <div className="relative group">
        <Icon className="absolute left-[14px] top-1/2 -translate-y-1/2 text-slate-400 text-[13px] pointer-events-none transition-colors group-focus-within:text-[#F05A1A]" />
        <input
          type={name === 'password' ? (showPass ? 'text' : 'password') : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={name === 'password' ? 'current-password' : 'email'}
          className={`
            w-full h-[48px] pl-[40px] ${name === 'password' ? 'pr-[44px]' : 'pr-[14px]'} rounded-[14px]
            border ${error ? 'border-red-400 bg-red-50' : 'border-slate-200/90 bg-slate-50/80'}
            text-[14px] font-medium text-slate-800 placeholder:text-slate-300
            focus:outline-none focus:border-[#F05A1A] focus:bg-white focus:ring-[3px] focus:ring-[#F05A1A]/12
            transition-all duration-200
          `}
        />
        {name === 'password' && (
          <button
            type="button"
            onClick={onTogglePass}
            aria-label={showPass ? 'Hide password' : 'Show password'}
            className="absolute right-[14px] top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            {showPass ? <FaEyeSlash className="text-[13px]" /> : <FaEye className="text-[13px]" />}
          </button>
        )}
      </div>
      {error && <p className="text-[11.5px] text-red-500 font-medium">{error}</p>}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

export default function Login() {
  const navigate = useNavigate()
  const [form,    setForm]    = useState({ email: '', password: '' })
  const [show,    setShow]    = useState(false)
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [apiErr,  setApiErr]  = useState('')

  const validate = () => {
    const err = {}
    if (!form.email)    err.email    = 'Email is required'
    if (!form.password) err.password = 'Password is required'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setApiErr('')
    try {
      const { data } = await authService.login(form)
      localStorage.setItem('adminToken', data.token)
      const loggedInEmail = data?.admin?.email || form.email
      if (loggedInEmail) localStorage.setItem('adminEmail', loggedInEmail)
      navigate('/admin/dashboard')
    } catch (err) {
      setApiErr(err?.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-[16px] sm:p-[24px]">
      {/* Atmosphere */}
      <div className="absolute inset-0 bg-[#06122a]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(240,90,26,0.22),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_80%,rgba(15,50,120,0.45),transparent_45%)]" />
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.55) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)',
        }}
      />
      <div className="login-orb login-orb-a absolute -top-[120px] -right-[80px] w-[420px] h-[420px] rounded-full bg-[rgba(240,90,26,0.14)] blur-3xl pointer-events-none" />
      <div className="login-orb login-orb-b absolute -bottom-[100px] -left-[60px] w-[340px] h-[340px] rounded-full bg-[rgba(56,120,220,0.12)] blur-3xl pointer-events-none" />

      <div className="login-enter relative w-full max-w-[420px]">
        {/* Brand */}
        <div className="text-center mb-[28px] flex justify-center flex-col items-center gap-[6px]">
          <div className="relative mb-[6px]">
            <div className="absolute inset-0 scale-150 rounded-full bg-[#F05A1A]/25 blur-xl" />
            <img
              src={logo}
              alt="UDIISA"
              className="relative w-full max-w-[52px] drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
              onError={(e) => {
                e.currentTarget.src = fallbackLogo
              }}
            />
          </div>
          <h1
            className="text-white text-[42px] sm:text-[48px] leading-none tracking-[0.04em] m-0"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            UDIISA
          </h1>
          <p className="text-white/45 text-[12px] font-semibold uppercase tracking-[2.5px] m-0">
            Admin Panel
          </p>
        </div>

        {/* Card */}
        <form
          onSubmit={handleLogin}
          className="
            relative bg-white/95 backdrop-blur-sm rounded-[28px]
            shadow-[0_28px_80px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.08)]
            p-[28px] sm:p-[32px] flex flex-col gap-[18px]
          "
        >
          <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#F05A1A]/50 to-transparent" />

          <div>
            <h2 className="text-[22px] font-extrabold text-[#0B1E4B] m-0 tracking-tight">Welcome back</h2>
            <p className="text-[13px] text-slate-400 m-0 mt-[4px]">Sign in to manage UDIISA</p>
          </div>

          {apiErr && (
            <div className="bg-red-50 border border-red-200 rounded-[12px] px-[14px] py-[10px] text-red-600 text-[13px] font-semibold">
              {apiErr}
            </div>
          )}

          <Field
            name="email"
            label="Email"
            type="email"
            icon={FaEnvelope}
            placeholder="admin@udisports.in"
            value={form.email}
            onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors(er => ({ ...er, email: '' })) }}
            error={errors.email}
          />

          <Field
            name="password"
            label="Password"
            type="password"
            icon={FaLock}
            placeholder="Enter your password"
            value={form.password}
            onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(er => ({ ...er, password: '' })) }}
            showPass={show}
            onTogglePass={() => setShow(s => !s)}
            error={errors.password}
          />

          <button
            type="submit"
            disabled={loading}
            className="
              mt-[4px] w-full h-[48px] rounded-[14px]
              bg-gradient-to-r from-[#F05A1A] to-[#FF7A38]
              text-white text-[14px] font-extrabold tracking-wide
              shadow-[0_8px_24px_rgba(240,90,26,0.4)]
              hover:shadow-[0_10px_32px_rgba(240,90,26,0.55)] hover:-translate-y-[1px]
              active:scale-[0.985] transition-all duration-200
              disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0
              flex items-center justify-center gap-[8px]
            "
          >
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {loading ? 'Signing in…' : 'Sign In'}
          </button>

          <p className="text-center text-[12px] text-slate-400 m-0">
            Forgot password?{' '}
            <a href="/admin/forgot-password" className="text-[#F05A1A] font-bold hover:underline">
              Reset here
            </a>
          </p>
        </form>

        <p className="text-center text-white/25 text-[11px] mt-[20px] font-medium tracking-wide">
          Secure access · UDIISA Admin
        </p>
      </div>

      <style>{`
        @keyframes login-enter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes login-orb-drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-18px, 12px) scale(1.06); }
        }
        .login-enter {
          animation: login-enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .login-orb-a {
          animation: login-orb-drift 12s ease-in-out infinite;
        }
        .login-orb-b {
          animation: login-orb-drift 16s ease-in-out infinite reverse;
        }
        @media (prefers-reduced-motion: reduce) {
          .login-enter, .login-orb-a, .login-orb-b { animation: none; }
        }
      `}</style>
    </div>
  )
}
