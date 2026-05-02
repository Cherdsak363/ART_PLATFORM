'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Avatar from '../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Palette, 
  MessageCircle, 
  ExternalLink, 
  Search, 
  Filter,
  Zap,
  Sparkles,
  LayoutGrid,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { cn } from '../../lib/utils'

export default function Portfolio() {
  const router = useRouter()
  const { data: session } = useSession()
  const [arts, setArts] = useState([])
  const [loading, setLoading] = useState(true)
  const [creatingChat, setCreatingChat] = useState(false)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const artsPerPage = 12 // 3 columns * 4 rows = 12 items per page

  const handleRefresh = async () => {
    setRefreshing(true)
    setLoading(true)
    try {
      const res = await fetch('/api/arts', { cache: 'no-store' })
      const data = await res.json()
      await new Promise(resolve => setTimeout(resolve, 5000))
      if (res.ok) {
        setArts(Array.isArray(data) ? data : [])
        setCurrentPage(1)
        setSearchQuery('')
      }
    } catch (err) {
      console.error('Refresh error:', err)
    } finally {
      setRefreshing(false)
      setLoading(false)
    }
  }

  // Pagination & Filtering Logic
  const filteredArts = useMemo(() => {
    if (!searchQuery.trim()) return arts
    const q = searchQuery.toLowerCase()
    return arts.filter(art => 
      art.title?.toLowerCase().includes(q) || 
      art.description?.toLowerCase().includes(q) ||
      art?.artist?.name?.toLowerCase().includes(q) ||
      art?.artist?.email?.toLowerCase().includes(q)
    )
  }, [arts, searchQuery])

  const totalPages = Math.ceil(filteredArts.length / artsPerPage)
  const indexOfLastArt = currentPage * artsPerPage
  const indexOfFirstArt = indexOfLastArt - artsPerPage
  const currentArts = filteredArts.slice(indexOfFirstArt, indexOfLastArt)

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  const handleChat = useCallback(async (targetUserId) => {
    if (!session) {
      router.push('/signin')
      return
    }
    if (!targetUserId) return
    if (creatingChat) return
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
      const id = data?.id
      if (typeof id === 'string' && id) {
        router.push(`/messages?c=${encodeURIComponent(id)}`)
      }
    } catch (error) {
      console.error('Chat error:', error)
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setCreatingChat(false)
    }
  }, [creatingChat, router, session])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/arts', { cache: 'no-store' })
        const data = await res.json()
        await new Promise(resolve => setTimeout(resolve, 5000))
        if (!cancelled) {
          if (!res.ok) throw new Error('Failed to fetch')
          setArts(Array.isArray(data) ? data : [])
        }
      } catch {
        // error handled by UI
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="min-h-screen bg-[#020617] pt-32 pb-20 overflow-x-hidden">
      <div className="mesh-gradient" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4 text-center md:text-left"
          >
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase leading-none">
              รวมผลงาน<span className="text-gradient">ศิลปิน</span>
            </h1>
            <p className="text-slate-400 font-medium max-w-xl">
              สำรวจความคิดสร้างสรรค์จากศิลปินมืออาชีพ และค้นหาแรงบันดาลใจสำหรับโปรเจกต์ต่อไปของคุณ
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-4"
          >
            <a href="/sell" className="btn-premium px-10 py-4 rounded-2xl text-sm font-black tracking-widest uppercase shadow-[0_0_30px_rgba(59,130,246,0.3)]">
              <Sparkles size={18} className="mr-2" /> ลงขายผลงาน
            </a>
          </motion.div>
        </div>

        {/* Search Section */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-16">
          <div className="relative flex-1 group w-full">
            <LayoutGrid size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder="ค้นหาชื่อผลงาน, สไตล์ หรือชื่อศิลปิน..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-16 pr-6 py-5 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-lg shadow-inner"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <button 
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-glass px-10 py-5 flex items-center gap-3 h-full group"
          >
            <Zap size={20} className={cn("transition-all duration-500", refreshing ? "animate-pulse text-blue-400" : "group-hover:scale-125")} /> 
            <span className="font-black uppercase tracking-widest text-xs">
              {refreshing ? 'กำลังรีเฟรช...' : 'รีเซ็ตรายการ'}
            </span>
          </button>
        </div>

        {/* Art Feed Section */}
        {loading ? (
          <div className="space-y-12">
            <div className="flex flex-col items-center justify-center py-12 space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                <Zap size={32} className="absolute inset-0 m-auto text-blue-400 animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-black text-white uppercase tracking-[0.3em] animate-pulse">Loading...</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">กำลังดึงข้อมูลล่าสุดจากระบบ</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-square bg-white/5 rounded-[3rem] animate-pulse border border-white/5" />
              ))}
            </div>
          </div>
        ) : filteredArts.length === 0 ? (
          <div className="py-32 text-center glass-panel rounded-[3rem] space-y-6 border border-white/5">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
              <LayoutGrid size={40} className="text-slate-800" />
            </div>
            <div className="space-y-2">
              <p className="text-white font-black uppercase tracking-widest text-xl">ไม่พบผลลัพธ์ที่ค้นหา</p>
              <p className="text-slate-500 font-medium">ลองค้นหาด้วยคำอื่น หรือตรวจสอบตัวสะกดใหม่อีกครั้ง</p>
            </div>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="text-blue-500 font-black uppercase tracking-widest text-[10px] hover:text-blue-400 transition-colors"
              >
                ล้างการค้นหา
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            <motion.div 
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
              }}
              initial="hidden"
              animate="visible"
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10"
            >
              {currentArts.map((art) => {
                const id = art.id || art._id
                const artistName = art?.artist?.name || art?.artist?.email || 'Top Artist'
                
                return (
                  <motion.article 
                    key={id} 
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    className="glass-card group rounded-[3.5rem] overflow-hidden flex flex-col hover:border-blue-500/30 transition-all duration-700 shadow-3xl"
                  >
                    <div className="relative aspect-square m-4 overflow-hidden rounded-[2.8rem] border border-white/5 shadow-2xl">
                      <img src={art.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={art.title} />
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-6 backdrop-blur-md">
                        <a 
                          href={`/arts/${id}`} 
                          className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-slate-900 hover:scale-110 transition-transform shadow-2xl"
                        >
                          <ExternalLink size={28} />
                        </a>
                        {session?.user?.email !== art?.artist?.email && (
                          <button 
                            onClick={() => handleChat(art?.artist?.id)}
                            disabled={creatingChat}
                            className="w-16 h-16 bg-blue-500 rounded-3xl flex items-center justify-center text-white hover:scale-110 transition-transform shadow-2xl shadow-blue-500/30"
                          >
                            <MessageCircle size={28} />
                          </button>
                        )}
                      </div>

                      {/* Price Badge */}
                      {art.price && (
                        <div className="absolute top-8 right-8 px-6 py-3 bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-[1.5rem] shadow-2xl text-[13px] font-black text-blue-400 group-hover:text-purple-400 transition-colors">
                          {art.price.toLocaleString()} THB
                        </div>
                      )}
                    </div>

                    <div className="px-10 pb-12 pt-4 flex flex-col items-center text-center space-y-6">
                      <div className="flex items-center justify-center gap-3 bg-white/5 px-5 py-2 rounded-full border border-white/5 hover:border-white/20 transition-all cursor-default group/artist">
                        <Avatar src={art?.artist?.avatarPath} name={artistName} size={28} className="ring-2 ring-transparent group-hover/artist:ring-blue-500/30 transition-all" />
                        <div className="text-left leading-none">
                          <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">{artistName}</span>
                          <span className="text-[8px] font-bold text-blue-500/60 uppercase tracking-tighter">{art.contact || 'Verified Artist'}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2 w-full">
                        <h3 className="text-3xl font-black text-white group-hover:text-blue-400 transition-colors tracking-tighter leading-none truncate w-full px-4 uppercase">
                          {art.title}
                        </h3>
                        <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed font-medium px-4">
                          {art.description || '-'}
                        </p>
                      </div>

                      {/* Quick Stats/Tags */}
                      <div className="flex items-center gap-4 pt-4 opacity-40">
                        <div className="flex items-center gap-1.5">
                          <Zap size={12} className="text-amber-400" />
                          <span className="text-[9px] font-black text-white tracking-widest uppercase">Pro</span>
                        </div>
                        <div className="w-1 h-1 bg-slate-700 rounded-full" />
                        <div className="text-[9px] font-black text-white tracking-widest uppercase">Exclusive</div>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </motion.div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 py-8">
                <button
                  onClick={() => paginate(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/10 transition-all"
                >
                  <ChevronLeft size={20} />
                </button>
                
                <div className="flex items-center gap-2 px-4">
                  {[...Array(totalPages)].map((_, idx) => (
                    <button
                      key={idx + 1}
                      onClick={() => paginate(idx + 1)}
                      className={cn(
                        "w-10 h-10 rounded-xl text-[12px] font-black transition-all",
                        currentPage === idx + 1 
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                          : "bg-white/5 text-slate-500 hover:bg-white/10"
                      )}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/10 transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
