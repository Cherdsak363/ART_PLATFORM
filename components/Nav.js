'use client'

import { useSession, signOut } from 'next-auth/react'
import { useEffect, useState, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Avatar from './Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeToggle } from './ThemeToggle'
import { 
  Home, 
  Briefcase, 
  Palette, 
  Store, 
  MessageCircle, 
  User, 
  Settings, 
  History, 
  Info, 
  HelpCircle, 
  LogOut,
  ChevronDown,
  LayoutGrid,
  Zap,
  Shield,
  Crown,
  Users
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Nav() {
  const { data: session, status } = useSession()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  const isLoadingSession = status === 'loading'
  const isAuthenticated = status === 'authenticated'

  const [profile, setProfile] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user?.id) return
    const checkNewMessages = async () => {
      try {
        const res = await fetch('/api/conversations', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json().catch(() => [])
        setUnreadCount(Array.isArray(data) ? data.reduce((sum, c) => sum + (c.unreadCount || 0), 0) : 0)
      } catch (error) { console.error(error) }
    }
    checkNewMessages()
    const interval = setInterval(checkNewMessages, 5000)
    return () => clearInterval(interval)
  }, [status, session?.user?.id])

  useEffect(() => {
    if (isAuthenticated && session?.user?.id) {
      fetch('/api/profile', { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
          if (data?.user) {
            setProfile(data.user)
          }
        })
        .catch(console.error)
    }
  }, [session?.user?.id, isAuthenticated])

  // 🔥 Sync Profile from LocalStorage/Event if updated from Edit Profile page
  useEffect(() => {
    const handleProfileUpdate = () => {
      if (isAuthenticated && session?.user?.id) {
        fetch('/api/profile', { cache: 'no-store' })
          .then(res => res.json())
          .then(data => data?.user && setProfile(data.user))
          .catch(console.error)
      }
    }

    window.addEventListener('profile:updated', handleProfileUpdate)
    return () => window.removeEventListener('profile:updated', handleProfileUpdate)
  }, [isAuthenticated, session?.user?.id])

  const updateStatus = async (newStatus) => {
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      if (res.ok) {
        const data = await res.json()
        setProfile(data.user)
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const navItems = [
    { href: '/', icon: Home, label: 'หน้าแรก' },
    { href: '/hire', icon: Briefcase, label: 'จ้างงาน' },
    { href: '/sell', icon: Store, label: 'ตลาดซื้อขาย' },
    { href: '/artists', icon: Users, label: 'ศิลปิน' },
  ]

  const displayName = profile?.name || session?.user?.name || profile?.email || ''

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6",
        scrolled ? "py-4" : "py-8"
      )}
    >
      <div className={cn(
        "max-w-7xl mx-auto flex items-center justify-between px-8 py-3 rounded-[2rem] transition-all duration-700 border",
        scrolled 
          ? "bg-bg-main/90 backdrop-blur-3xl border-border shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]" 
          : "bg-bg-main/40 backdrop-blur-xl border-border/40 shadow-sm"
      )}>
        {/* Brand */}
        <a href="/" className="flex items-center gap-4 group">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-600 to-blue-500 bg-[length:200%_200%] animate-gradient-slow rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 group-hover:scale-110 transition-transform duration-500">
              <img src="/images/logo.png" alt="" className="w-8 h-8 object-contain brightness-110" />
            </div>
            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-2xl font-black tracking-tighter text-foreground">ARTHIRE</span>
            <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mt-1 opacity-70">PLATFORM</span>
          </div>
        </a>

        {/* Links */}
        <nav className="hidden lg:flex items-center gap-2 bg-secondary/40 p-1.5 rounded-2xl border border-border/20">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <a 
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-6 py-2.5 rounded-1.5xl text-[11px] font-black tracking-widest uppercase transition-all flex items-center gap-2.5 group/link overflow-hidden",
                  isActive ? "text-foreground bg-bg-main shadow-sm border border-border/10" : "text-muted-foreground hover:text-foreground hover:bg-bg-main/50"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="nav-bg" 
                    className="absolute inset-0 bg-primary/5" 
                  />
                )}
                <Icon size={15} className={cn("transition-all relative z-10", isActive ? "text-primary scale-110" : "group-hover/link:text-primary group-hover/link:scale-110")} />
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-5">
          <ThemeToggle />
          {!isAuthenticated ? (
            <div className="flex items-center gap-4">
              <a href="/auth" className="text-[11px] font-black tracking-widest uppercase text-slate-400 hover:text-white transition-colors">Sign In</a>
              <a href="/auth" className="btn-premium py-2.5 px-8 text-[11px] font-black tracking-widest uppercase rounded-xl shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:scale-105 active:scale-95">Start Mission</a>
            </div>
          ) : (
            <>
              <a href="/messages" className="relative p-2.5 text-muted-foreground hover:text-primary transition-all hover:scale-110 group">
                <div className="absolute inset-0 bg-primary/10 rounded-xl scale-0 group-hover:scale-100 transition-transform" />
                <MessageCircle size={22} className="relative z-10" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-[10px] font-black flex items-center justify-center rounded-full border-2 border-background text-white shadow-lg shadow-primary/40">
                    {unreadCount}
                  </span>
                )}
              </a>

              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 p-1.5 pl-1.5 pr-4 rounded-2xl bg-secondary/50 border border-border/10 hover:border-primary/30 transition-all group active:scale-95"
                >
                  <Avatar src={profile?.avatarPath || session?.user?.image} name={displayName} size={36} className="border-primary/20 group-hover:border-primary/50 shadow-lg transition-colors" />
                  <div className="hidden sm:flex flex-col items-start leading-none gap-1">
                    <span className="text-[11px] font-black text-foreground truncate max-w-[80px]">{displayName}</span>
                    <div className="flex items-center gap-1.5">
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        profile?.status === 'BUSY' ? 'bg-red-500' : profile?.status === 'AWAY' ? 'bg-amber-500' : 'bg-emerald-500'
                      )} />
                      <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Active</span>
                    </div>
                  </div>
                  <ChevronDown size={14} className={cn("text-muted-foreground transition-transform group-hover:text-primary ml-1", dropdownOpen && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-[-1]" onClick={() => setDropdownOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: 15, scale: 0.95, filter: 'blur(10px)' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="absolute right-0 mt-4 w-72 bg-bg-main/90 backdrop-blur-3xl border border-border rounded-[2rem] overflow-hidden p-3 shadow-[0_30px_60px_rgba(0,0,0,0.2)] dark:shadow-[0_30px_60px_rgba(0,0,0,0.6)] z-[60]"
                      >
                        <div className="p-4 mb-3 flex items-center gap-4 bg-primary/5 rounded-2xl border border-primary/10 relative group/profile transition-colors">
                          <div className="relative">
                            <Avatar src={profile?.avatarPath || session?.user?.image} name={displayName} size={44} className="border-primary/30 shadow-2xl" />
                            <div className={cn(
                              "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-[3px] border-bg-main shadow-xl",
                              profile?.status === 'BUSY' ? 'bg-red-500' : 
                              profile?.status === 'AWAY' ? 'bg-amber-500' : 'bg-emerald-500'
                            )} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[14px] font-black text-foreground truncate leading-tight mb-1">{displayName}</div>
                            <div className="text-[10px] text-primary font-bold uppercase tracking-wider truncate opacity-70">{session?.user?.email}</div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <div className="px-3 py-3 flex flex-col gap-3 bg-secondary/20 rounded-2xl border border-border/10 mb-2">
                            <div className="px-1 text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center justify-between">
                              System Status
                              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { id: 'ONLINE', color: 'bg-emerald-500', label: 'Online' },
                                { id: 'AWAY', color: 'bg-amber-500', label: 'Away' },
                                { id: 'BUSY', color: 'bg-red-500', label: 'DND' }
                              ].map((s) => (
                                <button
                                  key={s.id}
                                  onClick={() => updateStatus(s.id)}
                                  className={cn(
                                    "flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all border-2",
                                    profile?.status === s.id 
                                      ? "bg-primary/10 border-primary/50 text-foreground shadow-[0_0_20px_rgba(0,173,193,0.15)]" 
                                      : "bg-bg-main/20 border-transparent text-muted-foreground hover:text-foreground hover:bg-bg-main/5"
                                  )}
                                >
                                  <div className={cn(
                                    "w-2 h-2 rounded-full",
                                    s.color,
                                    profile?.status === s.id && "shadow-[0_0_8px_currentColor]"
                                  )} />
                                  <span className="text-[9px] font-black uppercase tracking-widest">{s.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {[
                            { href: `/profile/${profile?.uid || session?.user?.id}`, icon: User, label: 'โปรไฟล์' },
                            { href: '/history', icon: History, label: 'ประวัติจ้างงาน' },
                            { href: '/edit-profile', icon: Settings, label: 'ตั้งค่า' },
                          ].map(item => (
                            <a key={item.label} href={item.href} className="flex items-center gap-4 px-5 py-3.5 rounded-2xl text-[12px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-primary/10 transition-all border border-transparent hover:border-primary/10 group/item">
                              <item.icon size={18} className="text-primary/60 group-hover/item:text-primary group-hover/item:scale-110 transition-all" /> 
                              {item.label}
                            </a>
                          ))}
                          
                          <div className="h-px bg-border/10 my-2" />
                          
                          <button onClick={() => signOut()} className="flex items-center gap-4 w-full px-5 py-3.5 rounded-2xl text-[12px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20 group/logout">
                            <LogOut size={18} className="group-hover/logout:translate-x-1 transition-transform" /> 
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.header>
  )
}

