 'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Avatar from '../components/Avatar'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { cn } from '../lib/utils'
import { 
  ArrowRight, 
  Zap, 
  Flame, 
  Clock, 
  Palette, 
  MessageCircle,
  ShieldCheck,
  Crown,
  Rocket,
  ArrowUpRight,
  ChevronRight,
  ExternalLink
} from 'lucide-react'

const formatPrice = (price) => {
  if (price === null || price === undefined || Number.isNaN(Number(price))) return null
  return new Intl.NumberFormat('th-TH').format(Number(price))
}

const formatBudgetRange = (min, max) => {
  const mn = Number.isFinite(min) ? min : null
  const mx = Number.isFinite(max) ? max : null
  if (mn !== null && mx !== null) return `${mn.toLocaleString('th-TH')} - ${mx.toLocaleString('th-TH')} บาท`
  if (mn !== null) return `เริ่มต้น ${mn.toLocaleString('th-TH')} บาท`
  if (mx !== null) return `ไม่เกิน ${mx.toLocaleString('th-TH')} บาท`
  return 'ยังไม่ระบุ'
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
}

const itemVariants = {
  hidden: { y: 30, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.8, ease: [0.23, 1, 0.32, 1] }
  }
}

export default function Home() {
  const router = useRouter()
  const { data: session } = useSession()
  const [arts, setArts] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [jobsLoading, setJobsLoading] = useState(true)
  const [creatingChat, setCreatingChat] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeCardIndex, setActiveCardIndex] = useState(0)
  const [textIndex, setTextIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [typingSpeed, setTypingSpeed] = useState(150)
  const [userProfile, setUserProfile] = useState(null)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll()
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -500])

  useEffect(() => {
    if (session) {
      const fetchProfile = async () => {
        try {
          const res = await fetch('/api/profile')
          if (res.ok) {
            const data = await res.json()
            setUserProfile(data.user)
          }
        } catch (err) {
          console.error('Failed to fetch profile:', err)
        }
      }
      fetchProfile()
    }
  }, [session])

  const changingTexts = [
    "นักวาดมืออาชีพ?",
    "โอกาสสร้างรายได้?",
    "ศิลปินระดับท็อป?",
  ]

  useEffect(() => {
    const handleTyping = () => {
      const currentWord = changingTexts[textIndex]
      
      if (isDeleting) {
        setDisplayText(currentWord.substring(0, displayText.length - 1))
        setTypingSpeed(50)
      } else {
        setDisplayText(currentWord.substring(0, displayText.length + 1))
        setTypingSpeed(150)
      }

      if (!isDeleting && displayText === currentWord) {
        setTypingSpeed(2000)
        setIsDeleting(true)
      } else if (isDeleting && displayText === '') {
        setIsDeleting(false)
        setTextIndex((prev) => (prev + 1) % changingTexts.length)
        setTypingSpeed(500)
      }
    }

    const timer = setTimeout(handleTyping, typingSpeed)
    return () => clearTimeout(timer)
  }, [displayText, isDeleting, textIndex, typingSpeed])

  const cards = [
    { id: 1, img: "/images/01.mp4", artist: "Master ART", project: "Oath of the Sword", eth: "0.85" },
    { id: 2, img: "/images/02.mp4", artist: "Creative Mind", project: "Digital Realms", eth: "1.20" },
    { id: 3, img: "/images/03.mp4", artist: "Visionary", project: "Blind Angel", eth: "0.95" },
    { id: 4, img: "/images/04.mp4", artist: "Ethereal", project: "Chisa Sakura", eth: "1.50" },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCardIndex((prev) => (prev + 1) % cards.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [cards.length])

  const handleChat = useCallback(async (targetUserId) => {
    if (!session) {
      router.push('/signin')
      return
    }
    if (!targetUserId || creatingChat) return
    setCreatingChat(true)
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: targetUserId }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        alert(err?.error || 'ไม่สามารถเริ่มการสนทนาได้')
        return
      }
      const data = await res.json().catch(() => null)
      if (data?.id) router.push(`/messages?c=${encodeURIComponent(data.id)}`)
    } catch (error) {
      console.error('Chat error:', error)
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setCreatingChat(false)
    }
  }, [creatingChat, router, session])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    let cancelled = false
    const fetchArts = async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/arts')
        if (!res.ok) throw new Error('Failed to fetch')
        const data = await res.json()
        if (!cancelled) setArts(Array.isArray(data) ? data : [])
      } catch (e) {
        console.error(e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchArts()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    const fetchJobs = async () => {
      try {
        setJobsLoading(true)
        const res = await fetch('/api/jobs', { cache: 'no-store' })
        if (!res.ok) throw new Error('Failed to fetch')
        const data = await res.json()
        if (!cancelled) setJobs(Array.isArray(data) ? data : [])
      } catch (e) {
        console.error(e)
      } finally {
        if (!cancelled) setJobsLoading(false)
      }
    }
    fetchJobs()
    return () => { cancelled = true }
  }, [])

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <div className="mesh-gradient" />
      
      {/* Interactive Cursor Glow */}
      <motion.div 
        className="fixed top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none z-0"
        animate={{
          x: mousePos.x - 300,
          y: mousePos.y - 300,
        }}
        transition={{ type: 'spring', damping: 30, stiffness: 150, mass: 0.5 }}
      />

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[url('/images/grid.svg')] opacity-[0.03] bg-[length:40px_40px]" />
          <motion.div 
            style={{ y: y1 }}
            className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[150px] -mr-96 -mt-96" 
          />
          <motion.div 
            style={{ y: y2 }}
            className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] -ml-48 -mb-48" 
          />
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24">
            {/* Left Content */}
            <div className="w-full lg:w-[50%] space-y-10">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => !session && router.push('/signin')}
                className={cn(
                  "inline-flex items-center gap-3 px-5 py-2.5 rounded-full transition-all duration-500 border",
                  "bg-bg-main shadow-md border-border/60 hover:border-primary/50",
                  !session ? "cursor-pointer" : "cursor-default"
                )}
              >
                <div className="flex">
                  {session && (
                    <div className="relative mr-2">
                      <Avatar src={session.user.image} name={session.user.name} size={24} className="border-2 border-bg-main ring-2 ring-primary/20" />
                      <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full border border-bg-main animate-pulse" />
                    </div>
                  )}
                </div>
                <span className="text-[11px] font-black uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">
                  {session ? (
                    <span className="flex items-center gap-2">
                      ยินดีต้อนรับ, <span className="text-primary">{session.user.name || session.user.email}</span>
                    </span>
                  ) : (
                    "กรุณาเข้าสู่ระบบเพื่อเริ่มต้นใช้งาน"
                  )}
                </span>
                <ChevronRight size={14} className={cn("text-primary transition-transform group-hover:translate-x-1", !session && "animate-pulse")} />
              </motion.div>

              <div className="space-y-6">
                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-tight tracking-tight"
                >
                  <span className="block mb-2">คุณกำลังมองหา</span>
                  <span className="block text-gradient drop-shadow-[0_0_30px_var(--primary-glow)] text-[0.9em] min-h-[1.2em]">
                    {displayText}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "steps(2)" }}
                      className="inline-block w-[3px] h-[0.8em] bg-primary ml-2 align-middle"
                    />
                  </span>
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="text-xl text-muted-foreground leading-relaxed max-w-xl font-medium"
                >
                  ยกระดับงานศิลปะของคุณด้วยแพลตฟอร์มระดับ ที่เชื่อมโยงศิลปินมืออาชีพกับผู้จ้างงานจากทั่วโลก
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap items-center gap-6"
              >
                <a 
                  href="/hire" 
                  className="btn-premium group px-10 py-5 text-sm uppercase tracking-[0.2em]"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    จ้างงานตอนนี้
                    <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
                  </span>
                </a>
                <a href="/sell" className="btn-glass px-10 py-5 text-sm uppercase tracking-[0.2em] group">
                  <span className="flex items-center gap-3">
                    ลงขายผลงาน
                    <Zap size={18} className="text-primary group-hover:scale-110 transition-transform" />
                  </span>
                </a>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-8 pt-12 border-t border-border/10"
              >
                {[
                  { label: 'Security', icon: ShieldCheck, color: 'text-emerald-500' },
                  { label: 'Top Artists', icon: Crown, color: 'text-amber-500' },
                  { label: 'Fast Delivery', icon: Rocket, color: 'text-primary' }
                ].map((item) => (
                  <div key={item.label} className="flex flex-col gap-2">
                    <item.icon size={20} className={cn(item.color, "opacity-80")} />
                    <span className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">{item.label}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right Stage: Dynamic Card Display */}
            <div className="w-full lg:w-1/2 relative h-[800px] flex items-center justify-center">
              {/* EXACT FANNED STACK BASED ON IMAGE */}
              <div className="relative w-full max-w-[420px] h-[600px] perspective-2000">
                {/* Dynamic Ambient Background */}
                <div className="absolute inset-0 bg-blue-600/5 blur-[120px] rounded-full scale-150 animate-pulse z-0" />
                
                <AnimatePresence mode='popLayout'>
                  {cards.map((card, index) => {
                    const isMain = index === activeCardIndex
                    const isNext = index === (activeCardIndex + 1) % cards.length
                    const isPrev = index === (activeCardIndex - 1 + cards.length) % cards.length
                    
                    // IF not one of the 3 visible cards in the fan, don't render
                    if (!isMain && !isNext && !isPrev) return null

                    // Determine Position and Rotation for the 'Fan' effect from the user image
                    let xOffset = 0;
                    let rotation = 0;
                    let zIndex = 10;
                    let opacity = 0;
                    let scale = 0.9;
                    let blurValue = "0px";

                    if (isMain) {
                      xOffset = 0;
                      rotation = 0;
                      zIndex = 30;
                      opacity = 1;
                      scale = 1;
                      blurValue = "0px";
                    } else if (isNext) {
                      xOffset = 120; // Spread right
                      rotation = 15;  // Fan out right
                      zIndex = 20;
                      opacity = 0.6;
                      blurValue = "4px";
                    } else if (isPrev) {
                      xOffset = -120; // Spread left
                      rotation = -15; // Fan out left
                      zIndex = 20;
                      opacity = 0.6;
                      blurValue = "4px";
                    }

                    return (
                      <motion.div
                        key={card.id}
                        initial={false}
                        animate={{ 
                          x: xOffset,
                          rotate: rotation,
                          zIndex: zIndex,
                          opacity: opacity,
                          scale: scale,
                          filter: `blur(${blurValue})`
                        }}
                        transition={{ 
                          type: "spring",
                          stiffness: 90,
                          damping: 20,
                          mass: 1.2
                        }}
                        className="absolute inset-0 cursor-pointer origin-bottom shadow-2xl"
                        onClick={() => setActiveCardIndex(index)}
                      >
                        {/* Premium Card Body */}
                        <div className={cn(
                          "relative h-full w-full rounded-[3.5rem] overflow-hidden border-2 transition-all duration-700",
                          isMain 
                            ? "bg-slate-900 border-white/20 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)]" 
                            : "bg-slate-950 border-white/5 shadow-xl"
                        )}>
                          {/* Visual Content */}
                          <div className="absolute inset-0 z-0">
                            {card.img.endsWith('.mp4') ? (
                              <video src={card.img} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                            ) : (
                              <img src={card.img} alt="" className="w-full h-full object-cover" />
                            )}
                          </div>

                          {/* Cinematic Gradient Overlays */}
                          <div className={cn(
                            "absolute inset-0 z-10 transition-opacity duration-700",
                            isMain ? "bg-gradient-to-t from-black/95 via-black/20 to-transparent" : "bg-black/60"
                          )} />
                          
                          {/* Minimalist Info Interface (Only on Center Card) */}
                          {isMain && (
                            <motion.div 
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="absolute inset-0 p-12 flex flex-col justify-end z-20"
                            >
                              <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-[2px] bg-blue-500 rounded-full" />
                                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.5em]">{card.artist}</span>
                                </div>
                                <h3 className="text-4xl font-black text-white uppercase tracking-tighter leading-none italic">{card.title}</h3>
                                <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                                  <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Floor Price</span>
                                    <span className="text-2xl font-black text-white">{card.price}<span className="text-blue-500 text-sm ml-1">ETH</span></span>
                                  </div>
                                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-black shadow-2xl">
                                    <ArrowUpRight size={28} />
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>

                {/* Cyber-Minimalist Pager Line */}
                <div className="absolute -bottom-24 left-10 right-10 h-[2px] bg-white/5 overflow-hidden rounded-full">
                  <motion.div 
                    initial={false}
                    animate={{ x: `${(activeCardIndex / cards.length) * 100}%` }}
                    className="h-full bg-blue-500 w-1/4 shadow-[0_0_20px_rgba(59,130,246,1)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Jobs Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-6">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-1 bg-primary" />
                      <span className="text-xs font-black text-primary uppercase tracking-[0.3em]">Latest Opportunities</span>
                    </div>
                    <h2 className="text-4xl lg:text-6xl font-black text-foreground tracking-tighter">งานจ้างยอดนิยม</h2>
                  </div>
                  <a href="/hire" className="group btn-glass px-8 py-4 rounded-xl text-[11px] uppercase tracking-widest border-border/10">
                    EXPLORE MISSIONS <ArrowRight size={14} className="ml-3 group-hover:translate-x-1 transition-transform" />
                  </a>
                </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {jobsLoading ? (
              [1, 2, 3, 4].map(i => <div key={i} className="aspect-[4/5] bg-white/5 rounded-3xl animate-pulse border border-white/5" />)
            ) : (
              jobs.slice(0, 4).map((job) => {
                const previewImage = Array.isArray(job?.attachments) && job.attachments[0]?.path ? (job.attachments[0].path.startsWith('/') ? job.attachments[0].path : `/${job.attachments[0].path}`) : ''
                return (
                  <motion.article key={job.id} variants={itemVariants} className="glass-card group rounded-[2rem] overflow-hidden flex flex-col h-full hover:bg-slate-900/60">
                    <div className="p-6 flex items-center gap-4 border-b border-border/10">
                      <Avatar src={job?.client?.avatarPath} name={job?.client?.name} size={40} className="border-primary/20" />
                      <div className="min-w-0">
                        <div className="text-sm font-black text-foreground truncate">{job?.client?.name || job?.client?.email}</div>
                        <div className="text-[9px] text-primary uppercase font-black tracking-widest opacity-80">Employer</div>
                      </div>
                    </div>
                    <div className="relative aspect-[16/11] overflow-hidden m-4 rounded-2xl border border-white/5 shadow-xl group-hover:border-blue-500/30 transition-colors">
                      {previewImage ? (
                        <img src={previewImage} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="" />
                      ) : (
                        <div className="w-full h-full bg-[#0a0a0a] flex items-center justify-center">
                          <Rocket size={32} className="text-slate-800" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="px-6 pb-6 pt-2 flex-1 flex flex-col">
                      <h3 className="text-lg font-black text-foreground mb-3 line-clamp-1 group-hover:text-primary transition-colors tracking-tight uppercase leading-none">{job?.title}</h3>
                      <p className="text-[13px] text-muted-foreground line-clamp-2 mb-6 leading-relaxed font-medium">{job?.description}</p>
                      <div className="mt-auto pt-5 border-t border-border/10 flex items-center justify-between">
                        <div className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 group-hover:bg-primary/20 transition-all">{formatBudgetRange(job?.budgetMin, job?.budgetMax)}</div>
                        <a href={`/jobs/${job.id}`} className="w-10 h-10 bg-secondary/50 rounded-xl flex items-center justify-center text-foreground hover:bg-primary hover:text-white hover:scale-110 transition-all shadow-xl group-hover:shadow-primary/20 border border-border/10"><ExternalLink size={16} /></a>
                      </div>
                    </div>
                  </motion.article>
                )
              })
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer Copy (Integrated in Home for this redesign) */}
      <footer className="py-12 border-t border-white/5 text-center">
        <div className="container mx-auto px-6">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">
            &copy; 2026 ARTHIRE PLATFORM. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </div>
  )
}

