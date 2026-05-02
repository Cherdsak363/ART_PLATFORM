'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (isLogin) {
      const result = await signIn('credentials', {
        email,
        password,
        callbackUrl: '/',
        redirect: false
      })

      if (result?.error) {
        setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
      } else {
        window.location.href = '/'
      }
    } else {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      })

      const data = await response.json().catch(() => ({}))

      if (response.ok) {
        setIsLogin(true)
        setError('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ')
      } else {
        setError(data.error || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#1e202c] flex items-center justify-center p-6 font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#60519b]/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#60519b]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] pointer-events-none mix-blend-overlay" />

      <div className="w-full max-w-[440px] relative z-10">
        {/* Logo / Brand */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 bg-[#60519b] rounded-2xl flex items-center justify-center shadow-2xl shadow-[#60519b]/30 mb-4 border border-white/10">
            <div className="w-6 h-6 border-4 border-white rounded-full border-t-transparent animate-spin-slow" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tighter italic uppercase leading-none">ARTHIRE</h1>
          <p className="text-[#bfc0d1]/60 text-[10px] font-bold uppercase tracking-[0.3em] mt-2">
            {isLogin ? 'Mission Authentication' : 'Initialize New Identity'}
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#31323e]/60 rounded-[2.5rem] shadow-[0_40px_80px_rgba(0,0,0,0.4)] p-8 lg:p-10 border border-white/5 backdrop-blur-3xl relative overflow-hidden group">
          <div className="absolute inset-0 border border-white/5 group-hover:border-[#60519b]/30 rounded-[2.5rem] transition-colors pointer-events-none" />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-2"
                >
                  <label className="text-[10px] font-black text-[#bfc0d1]/40 uppercase tracking-widest ml-1">Identity Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#bfc0d1]/40" size={18} />
                    <input
                      type="text"
                      placeholder="Username"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#1e202c]/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#60519b]/50 focus:border-[#60519b]/50 transition-all text-white placeholder:text-[#bfc0d1]/20 text-sm"
                      required={!isLogin}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#bfc0d1]/40 uppercase tracking-widest ml-1">Network Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#bfc0d1]/40" size={18} />
                <input
                  type="email"
                  placeholder="name@vaulthub.sys"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1e202c]/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#60519b]/50 focus:border-[#60519b]/50 transition-all text-white placeholder:text-[#bfc0d1]/20 text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-[#bfc0d1]/40 uppercase tracking-widest">Access Key</label>
                {isLogin && <button type="button" className="text-[10px] text-[#60519b] hover:text-[#bfc0d1] font-black uppercase tracking-widest transition-colors">Forgot?</button>}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#bfc0d1]/40" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1e202c]/50 border border-white/5 rounded-2xl py-4 pl-12 pr-12 focus:ring-2 focus:ring-[#60519b]/50 focus:border-[#60519b]/50 transition-all text-white placeholder:text-[#bfc0d1]/20 text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#bfc0d1]/40 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={cn(
                  "p-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-center border",
                  error.includes('สำเร็จ') 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                )}
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#60519b] text-white font-black py-4 rounded-2xl hover:bg-[#60519b]/80 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-2xl shadow-[#60519b]/40 mt-4 uppercase tracking-[0.2em] text-xs"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? 'Execute' : 'Initialize'}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center gap-4">
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
              }}
              className="group flex flex-col items-center gap-1"
            >
              <span className="text-[10px] font-black text-[#bfc0d1]/40 uppercase tracking-[0.3em] group-hover:text-white transition-colors">
                {isLogin ? '// Register_New_Node' : '// Existing_Identity'}
              </span>
              <div className="h-[1px] w-0 bg-[#60519b] group-hover:w-full transition-all duration-300" />
            </button>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[#bfc0d1]/20 text-[9px] font-bold uppercase tracking-[0.5em] mt-10">
          2026 ARTHIRE PLATFORM. SECURE CONNECTION ESTABLISHED.
        </p>
      </div>
    </div>
  )
}
