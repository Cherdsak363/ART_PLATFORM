'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  Search, 
  Zap, 
  LayoutGrid, 
  ChevronLeft, 
  ChevronRight,
  Palette,
  ExternalLink,
  MessageCircle,
  X,
  Plus,
  Star,
  Briefcase
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Avatar from '../../components/Avatar'
import { cn } from '../../lib/utils'

export default function Artists() {
  const { data: session } = useSession()
  const router = useRouter()
  const [artists, setArtists] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [creatingChat, setCreatingChat] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const artistsPerPage = 12

  const fetchArtists = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/artists')
      const data = await res.json()
      
      // ตั้งเวลา loading 3 วินาที
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      if (res.ok) {
        setArtists(data)
      }
    } catch (error) {
      console.error('Fetch artists error:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleChat = useCallback(async (targetUserId) => {
    if (!session) {
      router.push('/signin')
      return
    }
    if (!targetUserId || targetUserId === session?.user?.id) return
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
      if (data?.id) {
        router.push(`/messages?c=${encodeURIComponent(data.id)}`)
      }
    } catch (error) {
      console.error('Chat error:', error)
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setCreatingChat(false)
    }
  }, [creatingChat, router, session])

  useEffect(() => {
    fetchArtists()
  }, [fetchArtists])

  const handleRefresh = async () => {
    setRefreshing(true)
    setSearchQuery('')
    setCurrentPage(1)
    await fetchArtists(true)
    setRefreshing(false)
  }

  const filteredArtists = useMemo(() => {
    if (!searchQuery.trim()) return artists
    const q = searchQuery.toLowerCase()
    return artists.filter(a => a.name?.toLowerCase().includes(q))
  }, [artists, searchQuery])

  const totalPages = Math.ceil(filteredArtists.length / artistsPerPage)
  const currentArtists = filteredArtists.slice((currentPage - 1) * artistsPerPage, currentPage * artistsPerPage)

  const ArtistCard = ({ artist }) => {
    return (
      <motion.article 
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        className="group relative bg-[#0a0c14] rounded-3xl overflow-hidden border border-white/10 hover:border-blue-500/50 transition-all duration-500 flex flex-col h-full shadow-2xl hover:-translate-y-2"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        {/* Header: Avatar & Status */}
        <div className="p-5 flex items-center gap-4 border-b border-white/5 relative z-10">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-full blur-sm opacity-0 group-hover:opacity-40 transition-opacity" />
            <Avatar src={artist.avatarPath} size={42} className="relative rounded-full border border-white/10 shadow-xl" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-black text-white truncate group-hover:text-blue-400 transition-colors uppercase tracking-widest italic">{artist.name || 'ศิลปินไร้นาม'}</h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className={cn(
                "w-1.5 h-1.5 rounded-full shadow-[0_0_8px]",
                artist.status === 'ONLINE' ? "bg-emerald-500 shadow-emerald-500/50" : 
                artist.status === 'AWAY' ? "bg-amber-500 shadow-amber-500/50" : 
                artist.status === 'BUSY' ? "bg-rose-500 shadow-rose-500/50" :
                "bg-slate-500 shadow-slate-500/50"
              )} />
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                {artist.status === 'ONLINE' ? 'ออนไลน์' : 
                  artist.status === 'AWAY' ? 'ไม่อยู่' : 
                  artist.status === 'BUSY' ? 'ยุ่งอยู่' : 'ออฟไลน์'}
              </p>
            </div>
          </div>
        </div>

        {/* Thumbnail / Portfolio Preview */}
        <div 
          onClick={() => router.push(`/profile/${artist.uid || artist.id}`)}
          className="relative aspect-[16/9] bg-slate-900 cursor-pointer overflow-hidden border-b border-white/5"
        >
          {/* ลำดับการแสดงรูป: 1. รูป Benner จาก Portfolio (ตัวแรก) 2. รูป Banner ของ Profile */}
          {artist.artistPortfolios && artist.artistPortfolios.length > 0 ? (
            <img src={artist.artistPortfolios[0].path} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
          ) : artist.bannerPath ? (
            <img src={artist.bannerPath} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#050505]">
              <Palette className="text-slate-800" size={48} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c14]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* Body: Title & Content */}
        <div className="p-6 flex-1 flex flex-col gap-4 relative z-10">
          <h3 
            onClick={() => router.push(`/profile/${artist.uid || artist.id}`)}
            className="text-lg font-black text-white line-clamp-2 leading-tight hover:text-blue-400 cursor-pointer transition-colors h-12 tracking-tight uppercase italic"
          >
            {artist.artistTitle || artist.name}
          </h3>

          {/* Stats Line */}
          <div className="flex items-center gap-4 text-[11px] font-black uppercase tracking-widest mt-auto">
            <div className="text-slate-400 flex items-center gap-2">
              <Briefcase size={12} className="text-blue-500" />
              ขายได้ <span className="text-white">{artist._count.artistJobs}</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-800" />
            <div className="flex items-center gap-1.5 text-slate-400">
              <Star size={12} className="text-amber-500 fill-amber-500" />
              <span className="text-white">{artist.artistRating?.toFixed(1) || '5.0'}</span>
              <span className="text-slate-600">(3)</span>
            </div>
          </div>
        </div>

        {/* Footer: Price */}
        <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between relative z-10">
          <div className="flex gap-2">
            <button 
              onClick={() => handleChat(artist.id)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-blue-600 hover:border-blue-400 transition-all active:scale-90 shadow-lg"
            >
              <MessageCircle size={18} />
            </button>
            <button 
              onClick={() => router.push(`/profile/${artist.uid || artist.id}/details`)}
              className="flex items-center gap-2 px-4 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-400 text-[11px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-500 transition-all active:scale-95 shadow-lg"
            >
              ดูรายละเอียด
            </button>
          </div>
          <div className="text-right">
            <span className="block text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">เริ่มต้นที่</span>
            <div className="flex items-center gap-1 text-blue-400">
              <span className="text-2xl font-black tracking-tighter">
                {artist.artistMinPrice ? artist.artistMinPrice.toLocaleString() : '0'}
              </span>
              <span className="text-sm font-black uppercase tracking-tighter italic">฿</span>
            </div>
          </div>
        </div>
      </motion.article>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground pt-32 pb-20 relative overflow-hidden transition-colors duration-500">
      <div className="mesh-gradient opacity-30" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4 text-center md:text-left"
          >
            <h1 className="text-4xl md:text-6xl font-black text-foreground tracking-tighter uppercase leading-none">
              ทำเนียบ <span className="text-primary italic">ศิลปิน</span>
            </h1>
            <p className="text-muted-foreground font-medium max-w-xl">
              ทำความรู้จักกับเหล่าศิลปินมากฝีมือบนแพลตฟอร์มของเรา ติดตามผลงาน และเริ่มต้นจ้างงานศิลปินที่คุณชื่นชอบ
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-4"
          >
            <button 
              onClick={() => router.push('/edit-profile?section=artist')}
              className="relative group px-10 py-4 rounded-2xl text-sm font-black tracking-widest uppercase transition-all duration-500 overflow-hidden shadow-lg shadow-primary/20 text-white"
            >
              <div className="absolute inset-0 bg-primary" />
              <span className="relative z-10 flex items-center gap-2">
                <Plus size={18} /> ลงทะเบียนเป็นศิลปิน
              </span>
            </button>
          </motion.div>
        </div>

        {/* Search Bar & Actions */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-16 max-w-4xl mx-auto">
          <div className="relative flex-1 group w-full">
            <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="ค้นหาชื่อศิลปิน..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-secondary border border-border rounded-3xl pl-16 pr-6 py-6 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all text-lg shadow-2xl"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            )}
          </div>
          <button 
            onClick={handleRefresh} 
            disabled={refreshing} 
            className="btn-glass px-10 py-6 flex items-center gap-3 h-full group rounded-3xl"
          >
            <Zap size={20} className={cn("transition-all duration-500", refreshing ? "animate-pulse text-blue-400" : "group-hover:scale-125")} /> 
            <span className="font-black uppercase tracking-widest text-xs">{refreshing ? 'กำลังรีเฟรช...' : 'รีเซ็ตรายการ'}</span>
          </button>
        </div>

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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="h-[400px] bg-white/5 rounded-[2.5rem] animate-pulse border border-white/5" />
              ))}
            </div>
          </div>
        ) : filteredArtists.length === 0 ? (
          <div className="py-32 text-center glass-panel rounded-[3rem] space-y-6 border border-white/5">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
              <Users size={40} className="text-slate-800" />
            </div>
            <p className="text-white font-black uppercase tracking-widest text-xl">ไม่พบศิลปินที่คุณค้นหา</p>
          </div>
        ) : (
          <div className="space-y-16">
            <motion.div 
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
              initial="hidden" animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {currentArtists.map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </motion.div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/10 transition-all"
                >
                  <ChevronLeft size={24} />
                </button>
                <div className="flex items-center gap-2 px-6">
                  {[...Array(totalPages)].map((_, idx) => (
                    <button
                      key={idx + 1}
                      onClick={() => setCurrentPage(idx + 1)}
                      className={cn(
                        "w-12 h-12 rounded-2xl text-xs font-black transition-all",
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
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/10 transition-all"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
