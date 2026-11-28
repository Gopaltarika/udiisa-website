// admin/pages/Login.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaLock, FaEnvelope, FaEye, FaEyeSlash, FaArrowRight } from 'react-icons/fa'
import authService from '../services/authService'
// In production admin runs under /admin/, so use base-aware public asset paths.
const logo = `${import.meta.env.BASE_URL}white-short-logo.webp`
const fallbackLogo = `${import.meta.env.BASE_URL}short-logo.webp`

// ── Field MUST be outside Login component ─────────────────────────────────────
// Defining it inside causes re-mount on every keystroke → input loses focus
function Field({ name, label, type, icon: Icon, placeholder, value, onChange, showPass, onTogglePass, error, delay }) {
  return (
    <div className="login-stagger flex flex-col gap-[7px]" style={{ animationDelay: delay }}>
      <label className="text-[11px] font-bold text-[#8a97b0] uppercase tracking-[1.4px]">
        {label}
      </label>
      <div className="relative group">
        <span className="absolute left-[15px] top-1/2 -translate-y-1/2 text-[#6b7c99] text-[13px] pointer-events-none transition-colors duration-200 group-focus-within:text-[#F05A1A]">
          <Icon />
        </span>
        <input
          type={name === 'password' ? (showPass ? 'text' : 'password') : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={name === 'password' ? 'current-password' : 'email'}
          className={`
            login-input w-full h-[52px] pl-[42px] ${name === 'password' ? 'pr-[46px]' : 'pr-[16px]'} rounded-[16px]
            border ${error ? 'border-red-400/80 bg-red-500/10' : 'border-white/10 bg-white/[0.04]'}
            text-[14px] font-medium text-white placeholder:text-[#5a6a85]
            focus:outline-none focus:border-[#F05A1A]/70 focus:bg-white/[0.07] focus:ring-[3px] focus:ring-[#F05A1A]/15
            transition-all duration-200
          `}
        />
        {name === 'password' && (
          <button
            type="button"
            onClick={onTogglePass}
            aria-label={showPass ? 'Hide password' : 'Show password'}
            className="absolute right-[15px] top-1/2 -translate-y-1/2 text-[#6b7c99] hover:text-white transition-colors"
          >
            {showPass ? <FaEyeSlash className="text-[13px]" /> : <FaEye className="text-[13px]" />}
          </button>
        )}
      </div>
      {error && <p className="text-[11.5px] text-red-400 font-medium">{error}</p>}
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
    <div className="login-root relative min-h-screen overflow-hidden flex">
      {/* ── Animated background layer ── */}
      <div className="absolute inset-0 bg-[#040b1a]" />
      <div className="login-aurora absolute inset-0 pointer-events-none" />
      <div className="login-scan absolute inset-0 pointer-events-none opacity-[0.04]" />

      {/* Floating rings / shapes */}
      <div className="login-ring login-ring-1 pointer-events-none absolute left-[8%] top-[18%] w-[280px] h-[280px] rounded-full border border-[#F05A1A]/20 hidden lg:block" />
      <div className="login-ring login-ring-2 pointer-events-none absolute left-[14%] top-[24%] w-[180px] h-[180px] rounded-full border border-white/10 hidden lg:block" />
      <div className="login-float login-float-a pointer-events-none absolute left-[22%] bottom-[18%] w-3 h-3 rounded-full bg-[#F05A1A]/70 blur-[1px] hidden lg:block" />
      <div className="login-float login-float-b pointer-events-none absolute left-[12%] top-[42%] w-2 h-2 rounded-full bg-white/40 hidden lg:block" />
      <div className="login-float login-float-c pointer-events-none absolute left-[30%] top-[28%] w-1.5 h-1.5 rounded-full bg-[#F05A1A]/50 hidden lg:block" />

      {/* ── Brand panel (desktop) ── */}
      <aside className="relative z-10 hidden lg:flex flex-col justify-between w-[48%] xl:w-[52%] px-14 xl:px-20 py-14">
        <div className="login-brand-in flex items-center gap-3">
          <img
            src={logo}
            alt="UDIISA"
            className="w-10 h-10 object-contain"
            onError={(e) => { e.currentTarget.src = fallbackLogo }}
          />
          <span
            className="text-white text-[28px] leading-none tracking-[0.06em]"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            UDIISA
          </span>
        </div>

        <div className="login-brand-in max-w-[440px]" style={{ animationDelay: '0.12s' }}>
          <p className="text-[#F05A1A] text-[12px] font-bold uppercase tracking-[3px] m-0 mb-4">
            Control Center
          </p>
          <h1
            className="text-white text-[72px] xl:text-[88px] leading-[0.92] tracking-[0.02em] m-0"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            Run the
            <br />
            <span className="login-shine text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FFB089] to-[#F05A1A]">
              game day
            </span>
          </h1>
          <p className="text-white/45 text-[15px] leading-relaxed mt-6 m-0 max-w-[360px]">
            Members, events, blogs, and committees — one secure admin space for UDIISA.
          </p>
        </div>

        <div className="login-brand-in flex items-center gap-3 text-white/30 text-[12px] font-medium" style={{ animationDelay: '0.24s' }}>
          <span className="login-pulse-dot inline-block w-2 h-2 rounded-full bg-[#F05A1A]" />
          Live admin access
        </div>
      </aside>

      {/* ── Form panel ── */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-5 sm:p-8 lg:p-12">
        {/* Mobile brand */}
        <div className="login-panel absolute inset-0 lg:hidden pointer-events-none">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[320px] h-[320px] rounded-full bg-[#F05A1A]/15 blur-3xl" />
        </div>

        <div className="login-panel relative w-full max-w-[420px]">
          <div className="lg:hidden text-center mb-8 flex flex-col items-center gap-2">
            <div className="relative">
              <div className="login-logo-glow absolute inset-0 scale-[1.8] rounded-full bg-[#F05A1A]/35 blur-xl" />
              <img
                src={logo}
                alt="UDIISA"
                className="relative w-14 h-14 object-contain"
                onError={(e) => { e.currentTarget.src = fallbackLogo }}
              />
            </div>
            <h1
              className="text-white text-[44px] leading-none tracking-[0.05em] m-0"
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            >
              UDIISA
            </h1>
            <p className="text-white/40 text-[11px] font-bold uppercase tracking-[2.8px] m-0">Admin Panel</p>
          </div>

          <form
            onSubmit={handleLogin}
            className="
              relative overflow-hidden
              rounded-[28px] border border-white/10
              bg-white/[0.045] backdrop-blur-xl
              shadow-[0_30px_90px_rgba(0,0,0,0.45)]
              p-7 sm:p-8 flex flex-col gap-5
            "
          >
            <div className="login-border-glow absolute inset-0 rounded-[28px] pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F05A1A]/60 to-transparent" />

            <div className="login-stagger" style={{ animationDelay: '0.15s' }}>
              <h2 className="text-[24px] font-extrabold text-white m-0 tracking-tight">Sign in</h2>
              <p className="text-[13px] text-[#7a8aa5] m-0 mt-1">Enter your admin credentials to continue</p>
            </div>

            {apiErr && (
              <div className="bg-red-500/10 border border-red-400/30 rounded-[14px] px-4 py-3 text-red-300 text-[13px] font-semibold">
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
              delay="0.22s"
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
              delay="0.3s"
            />

            <div className="login-stagger" style={{ animationDelay: '0.38s' }}>
              <button
                type="submit"
                disabled={loading}
                className="
                  login-cta group relative mt-1 w-full h-[52px] rounded-[16px] overflow-hidden
                  text-white text-[14px] font-extrabold tracking-wide
                  disabled:opacity-60 disabled:cursor-not-allowed
                  flex items-center justify-center gap-2
                "
              >
                <span className="absolute inset-0 bg-gradient-to-r from-[#E04E12] via-[#F05A1A] to-[#FF8A4A]" />
                <span className="login-cta-shine absolute inset-0" />
                <span className="relative flex items-center gap-2">
                  {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {loading ? 'Signing in…' : 'Sign In'}
                  {!loading && (
                    <FaArrowRight className="text-[11px] transition-transform duration-200 group-hover:translate-x-1" />
                  )}
                </span>
              </button>
            </div>

            <p className="login-stagger text-center text-[12px] text-[#6b7c99] m-0" style={{ animationDelay: '0.46s' }}>
              Forgot password?{' '}
              <a href="/admin/forgot-password" className="text-[#F05A1A] font-bold hover:underline">
                Reset here
              </a>
            </p>
          </form>
        </div>
      </main>

      <style>{`
        @keyframes login-aurora {
          0%, 100% { opacity: 1; transform: scale(1) translate(0, 0); }
          50% { opacity: 0.85; transform: scale(1.08) translate(-2%, 2%); }
        }
        @keyframes login-scan {
          0% { background-position: 0 0; }
          100% { background-position: 0 120px; }
        }
        @keyframes login-brand-in {
          from { opacity: 0; transform: translateX(-22px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes login-panel-in {
          from { opacity: 0; transform: translateY(28px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes login-stagger-in {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes login-ring-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes login-float {
          0%, 100% { transform: translateY(0); opacity: 0.7; }
          50% { transform: translateY(-18px); opacity: 1; }
        }
        @keyframes login-shine {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes login-cta-shine {
          0% { transform: translateX(-120%) skewX(-18deg); }
          100% { transform: translateX(220%) skewX(-18deg); }
        }
        @keyframes login-pulse {
          0%, 100% { transform: scale(1); opacity: 1; box-shadow: 0 0 0 0 rgba(240,90,26,0.55); }
          50% { transform: scale(1.15); opacity: 0.85; box-shadow: 0 0 0 8px rgba(240,90,26,0); }
        }
        @keyframes login-logo-glow {
          0%, 100% { opacity: 0.45; transform: scale(1.6); }
          50% { opacity: 0.8; transform: scale(2); }
        }
        @keyframes login-border-glow {
          0%, 100% { box-shadow: inset 0 0 0 1px rgba(240,90,26,0.08); }
          50% { box-shadow: inset 0 0 0 1px rgba(240,90,26,0.28); }
        }

        .login-aurora {
          background:
            radial-gradient(ellipse 55% 45% at 18% 40%, rgba(240,90,26,0.28), transparent 60%),
            radial-gradient(ellipse 50% 50% at 85% 20%, rgba(30,70,160,0.35), transparent 55%),
            radial-gradient(ellipse 40% 40% at 70% 85%, rgba(240,90,26,0.12), transparent 50%);
          animation: login-aurora 14s ease-in-out infinite;
        }
        .login-scan {
          background-image: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(255,255,255,0.4) 2px,
            rgba(255,255,255,0.4) 3px
          );
          background-size: 100% 120px;
          animation: login-scan 8s linear infinite;
        }
        .login-brand-in {
          animation: login-brand-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .login-panel {
          animation: login-panel-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
        }
        .login-stagger {
          animation: login-stagger-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .login-ring-1 {
          animation: login-ring-spin 28s linear infinite;
        }
        .login-ring-2 {
          animation: login-ring-spin 18s linear infinite reverse;
        }
        .login-float-a { animation: login-float 5s ease-in-out infinite; }
        .login-float-b { animation: login-float 6.5s ease-in-out 0.8s infinite; }
        .login-float-c { animation: login-float 4.2s ease-in-out 1.4s infinite; }
        .login-shine {
          background-size: 200% 200%;
          animation: login-shine 5s ease-in-out infinite;
        }
        .login-cta {
          box-shadow: 0 10px 30px rgba(240,90,26,0.35);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .login-cta:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 14px 36px rgba(240,90,26,0.5);
        }
        .login-cta:active:not(:disabled) { transform: scale(0.985); }
        .login-cta-shine {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
          animation: login-cta-shine 3.2s ease-in-out infinite;
        }
        .login-pulse-dot {
          animation: login-pulse 2s ease-out infinite;
        }
        .login-logo-glow {
          animation: login-logo-glow 3.5s ease-in-out infinite;
        }
        .login-border-glow {
          animation: login-border-glow 4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .login-aurora, .login-scan, .login-brand-in, .login-panel,
          .login-stagger, .login-ring-1, .login-ring-2,
          .login-float-a, .login-float-b, .login-float-c,
          .login-shine, .login-cta-shine, .login-pulse-dot,
          .login-logo-glow, .login-border-glow {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}
