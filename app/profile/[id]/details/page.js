'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Avatar from '../../../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronLeft, 
  ChevronRight, 
  MessageCircle, 
  ExternalLink,
  Tag,
  Calendar,
  Zap,
  ArrowLeft,
  Briefcase,
  Star,
  Globe,
  Mail,
  Palette,
  LayoutGrid,
  Info,
  User
} from 'lucide-react'
import { cn } from '../../../../lib/utils'

const resolvePath = (raw) => {
  if (!raw || typeof raw !== 'string' || raw.trim() === '') return 'https://www.svgrepo.com/show/503056/link.svg'
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  return raw.startsWith('/') ? raw : `/${raw}`
}

export default function ArtistDetailPage({ params }) {
  const resolvedParams = use(params)
  const id = resolvedParams.id
  const router = useRouter()
  const { data: session } = useSession()
  const [artist, setArtist] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchArtist = async () => {
      try {
        const res = await fetch(`/api/profile/${id}`, { cache: 'no-store' })
        if (res.ok) {
          const data = await res.json()
          setArtist(data)
        } else {
          router.push('/artists')
        }
      } catch (error) {
        console.error('Fetch artist detail error:', error)
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchArtist()
  }, [id, router])

  const SocialIcon = ({ type }) => {
    const iconProps = { size: 18 };
    const socialIcons = {
      facebook: "https://www.svgrepo.com/show/475647/facebook-color.svg",
      instagram: "https://www.svgrepo.com/show/475654/instagram-color.svg",
      twitter: "https://www.svgrepo.com/show/475689/twitter-color.svg",
      youtube: "https://www.svgrepo.com/show/475692/youtube-color.svg",
      tiktok: "https://www.svgrepo.com/show/331607/tiktok.svg",
      github: "https://www.svgrepo.com/show/475651/github-color.svg",
      discord: "https://www.svgrepo.com/show/353655/discord-icon.svg",
      line: "https://www.svgrepo.com/show/354005/line-icon.svg",
      link: "https://www.svgrepo.com/show/503056/link.svg"
    };

    if (socialIcons[type]) {
      return (
        <img 
          src={socialIcons[type]} 
          alt={type} 
          className="w-5 h-5 object-contain"
        />
      );
    }

    return <Globe {...iconProps} className="text-slate-400" />;
  }

  const handleChat = async () => {
    if (!session) {
      router.push('/signin')
      return
    }
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: artist.id }),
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

  if (!artist) return null

  return (
    <div className="min-h-screen bg-[#020617] pt-32 pb-20 relative overflow-hidden">
      <div className="mesh-gradient opacity-30" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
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

        <div className="grid lg:grid-cols-[1fr_400px] gap-12">
          {/* Left Column: Artist Info & Banner */}
          <div className="space-y-12">
            {/* Main Service Info Card */}
            <div className="space-y-8">
              <div className="space-y-4">
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]"
                >
                  <Palette size={14} className="text-blue-500" />
                  {artist.artistCategory || 'Professional Artist'}
                </motion.div>
                <motion.h1 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic leading-none"
                >
                  {artist.artistTitle || artist.name}
                </motion.h1>
                
                <div className="flex flex-wrap gap-4 pt-4">
                  <div className="px-5 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                    <Tag size={20} className="text-emerald-400" />
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">ราคาเริ่มต้น</span>
                      <span className="text-xl font-black text-emerald-400">{artist.artistMinPrice ? `${Number(artist.artistMinPrice).toLocaleString()} ฿` : 'ติดต่อสอบถาม'}</span>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center gap-3">
                    <Star size={20} className="text-amber-400 fill-amber-400" />
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">เรทติ้ง</span>
                      <span className="text-xl font-black text-white">{artist.artistRating?.toFixed(1) || '5.0'}</span>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                    <Briefcase size={20} className="text-blue-400" />
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">งานที่สำเร็จ</span>
                      <span className="text-xl font-black text-white">{artist._count?.artistJobs || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Banner */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Service Benner
                </h3>
                <div className="relative aspect-[16/9] rounded-[3rem] overflow-hidden border border-white/10 bg-slate-950 shadow-2xl group/banner">
                  {artist.artistPortfolios && artist.artistPortfolios.length > 0 ? (
                    <img 
                      src={artist.artistPortfolios[0].path} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/banner:scale-105" 
                      alt="Service Banner" 
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-800">
                      <ImageIcon size={64} />
                      <p className="mt-4 font-black uppercase tracking-widest text-xs">ยังไม่มีรูปภาพแบนเนอร์บริการ</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-60" />
                </div>
              </div>

              {/* Service Details */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  รายละเอียดบริการ
                </h3>
                <div className="glass-panel p-10 rounded-[3rem] border-white/10">
                  <p className="text-slate-300 leading-relaxed font-medium text-lg whitespace-pre-wrap">
                    {artist.artistDescription || artist.bio || 'ไม่มีรายละเอียดเพิ่มเติม'}
                  </p>
                </div>
              </div>

              {/* Additional Information Grid */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  ข้อมูลเพิ่มเติม
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { title: 'ชื่อ-นามสกุล', value: artist.firstName ? `${artist.firstName} ${artist.lastName || ''}` : artist.name, icon: <User size={16} /> },
                    { title: 'อีเมลติดต่อ', value: artist.email, icon: <Mail size={16} /> },
                    { title: 'ทักษะ/ความถนัด', value: artist.artistSkills || 'ยังไม่ได้ระบุ', icon: <Zap size={16} /> },
                    { title: 'สมาชิกเมื่อ', value: new Date(artist.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }), icon: <Calendar size={16} /> }
                  ].map((item, idx) => (
                    <div key={idx} className="glass-panel p-6 rounded-[2rem] border-white/5 flex flex-col gap-3 group hover:border-blue-500/30 transition-all duration-500 hover:bg-blue-500/5">
                      <div className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">
                        {item.icon}
                        {item.title}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-white tracking-wide truncate">{item.value}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="space-y-8">
            {/* Artist Card Profile Sidebar */}
            <div className="glass-panel p-8 rounded-[3rem] border-white/10 space-y-8 sticky top-32">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full blur opacity-40 group-hover:opacity-100 transition duration-500" />
                  <div className="relative bg-[#0d1117] rounded-full p-1.5">
                    <Avatar 
                      src={artist.avatarPath} 
                      size={120} 
                      className="rounded-full border-4 border-[#0d1117]" 
                    />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic leading-none">{artist.name}</h2>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">UID: {artist.uid || '000000000'}</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-2 h-2 rounded-full shadow-[0_0_10px]",
                    artist.status === 'ONLINE' ? "bg-emerald-500 shadow-emerald-500/50" : 
                    artist.status === 'AWAY' ? "bg-amber-500 shadow-amber-500/50" : 
                    artist.status === 'BUSY' ? "bg-rose-500 shadow-rose-500/50" :
                    "bg-slate-500 shadow-slate-500/50"
                  )} />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-300">
                    {artist.status === 'ONLINE' ? 'ออนไลน์' : 
                     artist.status === 'AWAY' ? 'ไม่อยู่' : 
                     artist.status === 'BUSY' ? 'ยุ่งอยู่' : 
                     artist.status === 'OFFLINE' ? 'ออฟไลน์' : 'ออฟไลน์'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleChat}
                  className="w-full btn-premium py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-blue-600/20"
                >
                  <MessageCircle size={20} />
                  <span className="font-black uppercase tracking-widest text-xs">จ้างงานตอนนี้</span>
                </button>
                <button 
                  className="w-full py-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all font-black text-[10px] tracking-[0.2em] uppercase text-white"
                >
                  ดูผลงานทั้งหมด
                </button>
              </div>

              {/* Social Channels */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ช่องทางติดต่อ</h4>
                <div className="flex flex-wrap gap-3">
                  {artist.socialLinks ? JSON.parse(artist.socialLinks).map((link, idx) => (
                    <a 
                      key={idx} 
                      href={link.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-blue-500/50 transition-all group"
                    >
                      <SocialIcon type={link.type} />
                    </a>
                  )) : (
                    <p className="text-[10px] font-black text-slate-600 italic">ไม่มีช่องทางติดต่ออื่น</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
