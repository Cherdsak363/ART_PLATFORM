'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Avatar from '../../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronLeft, 
  ChevronRight, 
  MessageCircle, 
  ExternalLink,
  Tag,
  Calendar,
  User,
  Zap,
  Palette,
  ArrowLeft,
  X
} from 'lucide-react'
import { cn } from '../../../lib/utils'

export default function ArtDetail({ params }) {
  const resolvedParams = use(params)
  const id = resolvedParams.id
  const router = useRouter()
  const { data: session } = useSession()
  const [art, setArt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const fetchArt = async () => {
      try {
        const res = await fetch(`/api/arts/${id}`)
        if (res.ok) {
          const data = await res.json()
          setArt(data)
        } else {
          router.push('/sell')
        }
      } catch (error) {
        console.error('Fetch art detail error:', error)
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchArt()
  }, [id, router])

  const handleChat = async () => {
    if (!session) {
      router.push('/signin')
      return
    }
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: art.artistId }),
      })
      if (res.ok) {
        const data = await res.json()
        router.push(`/messages?c=${data.id}`)
      }
    } catch (error) {
      console.error('Chat error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <Zap size={32} className="absolute inset-0 m-auto text-blue-400 animate-pulse" />
        </div>
      </div>
    )
  }

  if (!art) return null

  const images = art.attachments?.length > 0 
    ? art.attachments.map(a => a.path) 
    : [art.image]

  return (
    <div className="min-h-screen bg-[#020617] pt-32 pb-20 relative overflow-hidden">
      <div className="mesh-gradient opacity-30" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Back Button */}
        <button 
          onClick={() => router.back()}
          className="mb-8 flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
        >
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-all">
            <ArrowLeft size={20} />
          </div>
          <span className="font-black uppercase tracking-widest text-xs">ย้อนกลับ</span>
        </button>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left: Image Gallery */}
          <div className="space-y-6">
            <div className="relative aspect-square rounded-[3rem] overflow-hidden border border-white/10 bg-slate-950 shadow-2xl group/gallery">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentIndex}
                  src={images[currentIndex]}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5 }}
                  className="w-full h-full object-cover"
                  alt={art.title}
                />
              </AnimatePresence>

              {/* Watermark Overlay (Manual replication for detail page) */}
              <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden select-none opacity-50">
                <div 
                  className="absolute inset-0" 
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='400' height='400' xmlns='http://www.w3.org/2000/svg'%3E%3Cstyle%3E.line%7Bstroke:rgba(255,255,255,0.4);stroke-width:1;stroke-dasharray:5,5%7D.text%7Bfill:rgba(255,255,255,0.8);font-size:32px;font-weight:bold;font-family:Arial,sans-serif;text-anchor:middle%7D%3C/style%3E%3Cline x1='0' y1='0' x2='400' y2='400' class='line'/%3E%3Cline x1='400' y1='0' x2='0' y2='400' class='line'/%3E%3Ctext x='200' y='200' class='text'%3E©${encodeURIComponent(art.artist?.name || 'Artist')}%3C/text%3E%3C/svg%3E")`,
                    backgroundSize: '200px 200px'
                  }}
                />
              </div>

              {images.length > 1 && (
                <>
                  <button 
                    onClick={() => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)}
                    className="absolute left-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/60 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white border border-white/10 hover:bg-black/80 transition-all z-40"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button 
                    onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/60 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white border border-white/10 hover:bg-black/80 transition-all z-40"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-4">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      "aspect-square rounded-2xl overflow-hidden border-2 transition-all",
                      currentIndex === idx ? "border-blue-500 scale-95" : "border-white/5 opacity-50 hover:opacity-100"
                    )}
                  >
                    <img src={img} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div className="space-y-8">
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]"
              >
                <Zap size={14} className="text-amber-400" />
                Premium Artwork
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase italic leading-none"
              >
                {art.title}
              </motion.h1>
              
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2">
                  <Tag size={16} className="text-blue-400" />
                  <span className="text-sm font-black text-white">{art.price ? `${Number(art.price).toLocaleString()} THB` : 'Contact for Price'}</span>
                </div>
                <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2">
                  <Calendar size={16} className="text-slate-400" />
                  <span className="text-sm font-medium text-slate-300">
                    {new Date(art.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-[2.5rem] border-white/10 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative group/avatar">
                    <div className="absolute -inset-1 bg-blue-500 rounded-full blur opacity-40" />
                    <Avatar src={art.artist?.avatarPath} size={56} className="relative border-2 border-white shadow-2xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none">{art.artist?.name}</h3>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-1">Professional Artist</p>
                  </div>
                </div>
                <button 
                  onClick={handleChat}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 shadow-lg shadow-blue-600/20"
                >
                  ติดต่อสอบถาม
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                รายละเอียดผลงาน
              </h3>
              <div className="glass-panel p-8 rounded-[2.5rem] border-white/10">
                <p className="text-slate-300 leading-relaxed font-medium whitespace-pre-wrap">
                  {art.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                </p>
              </div>
            </div>

            <div className="pt-8 grid grid-cols-2 gap-4">
              <button 
                className="btn-premium py-5 rounded-2xl flex items-center justify-center gap-3"
              >
                <ExternalLink size={20} />
                <span className="font-black uppercase tracking-widest text-xs">ซื้อผลงานนี้</span>
              </button>
              <button 
                onClick={handleChat}
                className="btn-glass py-5 rounded-2xl flex items-center justify-center gap-3"
              >
                <MessageCircle size={20} />
                <span className="font-black uppercase tracking-widest text-xs">แชทคุยกับศิลปิน</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
