'use client'

import { useState, useEffect, use, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import Avatar from '../../../components/Avatar'
import { 
  Globe, 
  Share2, 
  Calendar, 
  MapPin, 
  Mail, 
  Phone, 
  Link as LinkIcon, 
  ExternalLink, 
  MessageCircle, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  LayoutGrid, 
  History, 
  User, 
  Image as ImageIcon,
  CheckCircle2,
  Zap,
  Palette,
  Users,
  Info,
  Briefcase,
  Star
} from 'lucide-react'
import { cn } from '../../../lib/utils'

const resolvePath = (raw) => {
  if (!raw || typeof raw !== 'string' || raw.trim() === '') return 'https://www.svgrepo.com/show/503056/link.svg'
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  const cleanPath = raw.startsWith('/') ? raw : `/${raw}`
  return cleanPath
}

export default function PublicProfilePage({ params }) {
  const resolvedParams = use(params)
  const { data: session, status } = useSession()
  const id = resolvedParams.id
  const router = useRouter()
  
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [creatingChat, setCreatingChat] = useState(false)

  const [unreadCount, setUnreadCount] = useState(0)
  const [tab, setTab] = useState('arts') // 'arts' or 'about'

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
    if (!id) return
    
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/profile/${id}`, { cache: 'no-store' })
        if (!res.ok) {
          if (res.status === 404) {
            setUser(null)
          }
          setLoading(false)
          return
        }
        const data = await res.json()
        setUser(data)
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [id])

  const handleChat = async () => {
    if (!session) {
      router.push('/signin')
      return
    }
    if (!id || id === session?.user?.id) return
    if (creatingChat) return
    setCreatingChat(true)

    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: id }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => null)
        alert(err?.error || 'ไม่สามารถเริ่มการสนทนาได้')
        return
      }

      const data = await res.json().catch(() => null)
      const convId = data?.id
      if (convId) {
        router.push(`/messages?c=${encodeURIComponent(convId)}`)
      }
    } catch (error) {
      console.error('Chat error:', error)
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setCreatingChat(false)
    }
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="profile-error">
        <h2>ไม่พบผู้ใช้งาน</h2>
        <button onClick={() => router.back()}>กลับไปก่อนหน้า</button>
      </div>
    )
  }

  const isMe = session?.user?.id === user.id || 
               (session?.user?.uid && user.uid && String(session.user.uid) === String(user.uid)) ||
               (session?.user?.id && user.uid && String(session.user.id) === String(user.uid)) ||
               (session?.user?.uid && user.id && String(session.user.uid) === String(user.id))

    let socialLinks = []
    if (user.socialLinks) {
      try {
        const parsed = typeof user.socialLinks === 'string' ? JSON.parse(user.socialLinks) : user.socialLinks
        socialLinks = Array.isArray(parsed) ? parsed : []
      } catch (e) {
        console.error('Error parsing socialLinks:', e)
      }
    }

    // Helper function to get social colors and icons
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
    }

    const getSocialConfig = (type) => {
      const config = {
        facebook: { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', hoverBorder: 'hover:border-blue-500/40', icon: <Globe size={14} /> },
        instagram: { color: 'text-pink-500', bg: 'bg-pink-500/10', border: 'border-pink-500/20', hoverBorder: 'hover:border-pink-500/40', icon: <Globe size={14} /> },
        twitter: { color: 'text-sky-400', bg: 'bg-sky-400/10', border: 'border-sky-400/20', hoverBorder: 'hover:border-sky-400/40', icon: <Share2 size={14} /> },
        youtube: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', hoverBorder: 'hover:border-red-500/40', icon: <Globe size={14} /> },
        tiktok: { color: 'text-white', bg: 'bg-white/10', border: 'border-white/20', hoverBorder: 'hover:border-white/40', icon: <Zap size={14} /> },
        line: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', hoverBorder: 'hover:border-emerald-500/40', icon: <MessageCircle size={14} /> },
        github: { color: 'text-white', bg: 'bg-white/10', border: 'border-white/20', hoverBorder: 'hover:border-white/40', icon: <Globe size={14} /> },
        discord: { color: 'text-indigo-400', bg: 'bg-indigo-400/10', border: 'border-indigo-400/20', hoverBorder: 'hover:border-indigo-400/40', icon: <MessageCircle size={14} /> },
        link: { color: 'text-slate-400', bg: 'bg-white/5', border: 'border-white/10', hoverBorder: 'hover:border-white/20', icon: <LinkIcon size={14} /> }
      }
      return config[type] || config.link
    }

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 md:px-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(circle_at_50%_0%,rgba(56,189,248,0.08),transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[url('/images/grid.svg')] opacity-[0.02] bg-[length:40px_40px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-black/50"
        >
          {/* Banner */}
          <div className="h-48 md:h-64 relative group overflow-hidden">
            {user.bannerPath ? (
              <img 
                src={resolvePath(user.bannerPath)} 
                alt="Banner" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                style={{ objectPosition: user.bannerPosition || 'center' }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
          </div>

          {/* Profile Header Content */}
          <div className="px-6 md:px-12 pb-10 -mt-16 md:-mt-24 relative">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-10">
              {/* Avatar Area */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full blur opacity-40 group-hover:opacity-100 transition duration-500" />
                <div className="relative bg-[#0d1117] rounded-full p-1.5">
                  <Avatar 
                    src={user.avatarPath} 
                    name={user.name || user.email} 
                    size={160} 
                    position={user.avatarPosition || 'center'}
                    className="rounded-full object-cover border-4 border-[#0d1117]" 
                  />
                  {/* Status Indicator */}
                  <div className={`absolute bottom-4 right-4 w-6 h-6 rounded-full border-4 border-[#0d1117] shadow-lg ${
                    user.status === 'BUSY' ? 'bg-red-500' : user.status === 'AWAY' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`} />
                </div>
              </div>

              {/* Info Area */}
              <div className="flex-1 text-center md:text-left pt-2">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase leading-none">
                    {user.name || 'Anonymous'}
                  </h1>
                  {user.isArtist && (
                    <div className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <Palette size={12} />
                      Artist
                    </div>
                  )}
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                    user.status === 'BUSY' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                    user.status === 'AWAY' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {user.status === 'BUSY' ? 'ห้ามรบกวน' : user.status === 'AWAY' ? 'ไม่อยู่' : 'ออนไลน์'}
                  </div>
                </div>
                <p className="text-white font-black tracking-[0.2em] text-[11px] uppercase mt-2 mb-4 bg-white/5 w-fit px-4 py-1.5 rounded-full border border-white/10 shadow-lg shadow-black/20">
                  UID: <span className="text-blue-400">{user.uid ? String(user.uid).padStart(9, '0') : '000000000'}</span>
                </p>
                {user.artistCategory && (
                  <p className="text-blue-400/80 text-[11px] font-black uppercase tracking-[0.2em] mb-6 flex items-center justify-center md:justify-start gap-2">
                    <Zap size={14} className="animate-pulse" />
                    {user.artistCategory}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 border-t border-white/5 pt-6">
                  <div className="flex flex-col">
                    <span className="text-2xl font-black text-white">{user.arts?.length || 0}</span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Palette size={12} className="text-blue-400" /> ผลงาน
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl font-black text-white">{user._count?.artistJobs || 0}</span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Briefcase size={12} className="text-emerald-400" /> งานที่สำเร็จ
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl font-black text-white">{user.artistRating?.toFixed(1) || '5.0'}</span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Star size={12} className="text-amber-400" /> เรทติ้ง
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 md:pt-0">
                {isMe ? (
                  <button 
                    onClick={() => router.push('/edit-profile')}
                    className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all font-black text-[11px] tracking-[0.2em] uppercase text-white group"
                  >
                    <Settings size={16} className="group-hover:rotate-90 transition-transform duration-500" />
                    แก้ไขโปรไฟล์
                  </button>
                ) : (
                  <button 
                    onClick={handleChat}
                    disabled={creatingChat}
                    className="flex items-center gap-3 px-10 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-600/20 transition-all font-black text-[11px] tracking-[0.2em] uppercase text-white group"
                  >
                    <MessageCircle size={16} className="group-hover:scale-110 transition-transform" />
                    {creatingChat ? 'Connecting...' : 'ส่งข้อความ'}
                  </button>
                )}
              </div>
            </div>

            {/* Social Links */}
            {socialLinks && socialLinks.length > 0 && (
              <div className="mt-10 flex flex-wrap justify-center md:justify-start gap-3">
                {socialLinks.map((link, idx) => {
                  const config = getSocialConfig(link.type);
                  return (
                    <a 
                      key={idx} 
                      href={link.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-2xl border transition-all duration-300 group/link",
                        config.bg,
                        config.border,
                        config.hoverBorder
                      )}
                    >
                      <div className="w-8 h-8 rounded-xl bg-slate-900/50 flex items-center justify-center overflow-hidden p-1.5 shadow-inner">
                        <img 
                          src={socialIcons[link.type] || socialIcons.link} 
                          alt={link.type}
                          className={cn(
                            "w-full h-full object-contain transition-transform group-hover/link:scale-110",
                            link.type === 'link' || link.type === 'tiktok' || link.type === 'github' ? "invert" : ""
                          )}
                        />
                      </div>
                      <span className={cn("text-xs font-bold tracking-wide truncate max-w-[150px]", config.color)}>
                        {link.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}
                      </span>
                      <ExternalLink size={12} className="ml-auto opacity-0 group-hover/link:opacity-100 transition-opacity" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Tabs & Content Section */}
        <div className="mt-16">
          <div className="flex items-center gap-8 border-b border-white/5 mb-12 overflow-x-auto whitespace-nowrap pb-4 no-scrollbar">
            {[
              { id: 'arts', label: `ผลงานทั้งหมด (${user.arts?.length || 0})`, icon: LayoutGrid },
              { id: 'about', label: 'เกี่ยวกับศิลปิน', icon: Info },
              { id: 'reviews', label: 'รีวิวจากลูกค้า', icon: Star }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex items-center gap-3 px-2 py-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative group",
                  tab === item.id ? "text-blue-500" : "text-slate-500 hover:text-slate-300"
                )}
              >
                <item.icon size={16} />
                {item.label}
                {tab === item.id && (
                  <motion.div 
                    layoutId="tab-underline"
                    className="absolute bottom-[-2px] left-0 right-0 h-0.5 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === 'arts' ? (
              <motion.div 
                key="arts"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
              >
                {user.arts && user.arts.length > 0 ? (
                  user.arts.map((art, index) => (
                    <motion.article 
                      key={art.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="group relative h-[400px] w-full cursor-pointer"
                      onClick={() => router.push(`/sell/${art.id}`)}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10 rounded-[2.5rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                      
                      <div className="relative h-full bg-[#0a0c14] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col transition-all duration-500 group-hover:border-blue-500/50 group-hover:-translate-y-2 shadow-2xl">
                        <div className="relative h-full w-full overflow-hidden">
                          <img 
                            src={resolvePath(art.image)} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                            alt={art.title} 
                            loading="lazy"
                            onError={(e) => {
                              console.error('Image load error:', art.image);
                              e.target.src = 'https://www.svgrepo.com/show/503056/link.svg'; 
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          
                          <div className="absolute bottom-6 inset-x-6 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                            <h3 className="text-xl font-black text-white uppercase italic tracking-tighter truncate mb-2">{art.title}</h3>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-black text-blue-400">{art.price ? `${Number(art.price).toLocaleString()} THB` : 'Contact'}</span>
                              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg">
                                <ExternalLink size={14} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))
                ) : (
                  <div className="col-span-full py-32 text-center glass-panel rounded-[3rem] space-y-6 border border-white/5">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
                      <Palette size={40} className="text-slate-800" />
                    </div>
                    <p className="text-white font-black uppercase tracking-widest text-xl">ศิลปินยังไม่มีผลงานที่ลงขาย</p>
                  </div>
                )}
              </motion.div>
            ) : tab === 'about' ? (
              <motion.div 
                key="about"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full grid lg:grid-cols-[1fr_350px] gap-12"
              >
                <div className="space-y-12">
                  <div className="grid md:grid-cols-2 gap-8 items-start">
                    {/* ข้อมูลบริการหลัก */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3 italic">
                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                        {user.artistTitle || 'ประวัติโดยย่อ'}
                      </h3>
                      <div className="glass-panel p-8 rounded-[2.5rem] border-white/10 relative overflow-hidden h-full min-h-[250px]">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] -mr-32 -mt-32" />
                        <div className="space-y-6 relative z-10">
                          <p className="text-slate-300 leading-relaxed font-medium text-lg">
                            {user.artistDescription || user.bio || `ยินดีต้อนรับสู่พื้นที่สร้างสรรค์ของผม! ผมเป็นศิลปินที่หลงใหลในการวาดภาพประกอบและออกแบบตัวละครที่มีเอกลักษณ์เฉพาะตัว ผลงานส่วนใหญ่ของผมเน้นไปที่ความละเอียดประณีตและการใช้สีที่สื่อถึงอารมณ์ได้ดี หากคุณกำลังมองหางานศิลปะที่มีคุณภาพ ผมพร้อมที่จะร่วมงานกับคุณเพื่อสร้างสรรค์สิ่งใหม่ๆ ออกมาด้วยกันครับ`}
                          </p>
                          {user.artistMinPrice && (
                            <div className="pt-6 border-t border-white/5 flex items-center gap-4">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ราคาเริ่มต้น</span>
                                <span className="text-3xl font-black text-emerald-400">{user.artistMinPrice.toLocaleString()} <span className="text-sm">฿</span></span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Benner (Service Image) */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3 italic">
                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                        Benner
                      </h3>
                      <div className="relative aspect-[16/9] rounded-[2.5rem] overflow-hidden border border-white/10 bg-white/5 shadow-2xl group cursor-pointer">
                        {user.artistPortfolios && user.artistPortfolios.length > 0 ? (
                          <img 
                            src={user.artistPortfolios[0].path} 
                            alt="Service Benner" 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-700">
                            <ImageIcon size={48} />
                            <span className="text-[10px] font-black uppercase tracking-widest mt-2">No Service Banner</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3 italic">
                      <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                      ข้อมูลเพิ่มเติม
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { title: 'ชื่อ-นามสกุล', value: user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.name, icon: <User size={14} /> },
                        { title: 'อีเมลติดต่อ', value: user.email, icon: <Mail size={14} /> },
                        { title: 'ทักษะ/ความถนัด', value: user.artistSkills || 'ยังไม่ได้ระบุ', icon: <Zap size={14} /> },
                        { title: 'สมาชิกเมื่อ', value: new Date(user.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }), icon: <Calendar size={14} /> }
                      ].map((item, idx) => (
                        <div key={idx} className="glass-panel p-5 rounded-[2rem] border-white/5 flex flex-col gap-3 group hover:border-blue-500/30 transition-all duration-500 hover:bg-blue-500/5">
                          <div className="flex items-center gap-2 text-[9px] font-black text-blue-400 uppercase tracking-[0.2em]">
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

                <div className="space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.3em]">ช่องทางติดต่อ</h3>
                    <div className="glass-panel p-6 rounded-3xl border-white/10 space-y-4">
                      {socialLinks && socialLinks.length > 0 ? socialLinks.map((link, idx) => (
                        <a key={idx} href={link.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 text-slate-400 hover:text-white transition-colors cursor-pointer group">
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-blue-600/20 group-hover:text-blue-400 transition-all">
                            <Globe size={18} />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest truncate">{link.type}: {link.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</span>
                        </a>
                      )) : (
                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest text-center py-4">ไม่มีช่องทางติดต่ออื่น</p>
                      )}
                    </div>
                  </div>

                  <div className="glass-panel p-6 rounded-3xl border border-blue-500/20 bg-blue-500/5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,1)]" />
                      <span className="text-[10px] font-black text-white uppercase tracking-widest">Artist Activity</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                      ศิลปินท่านนี้พร้อมรับงานจ้างในขณะนี้ คุณสามารถส่งข้อความสอบถามรายละเอียดเพิ่มเติมได้ทันที
                    </p>
                    <button 
                      onClick={handleChat}
                      className="w-full btn-premium py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-600/20"
                    >
                      จ้างงานตอนนี้
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="reviews"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                {/* Review Header Stats */}
                <div className="glass-panel p-8 rounded-[2.5rem] border-white/10 flex flex-col md:flex-row items-center gap-10">
                  <div className="text-center md:border-r border-white/5 md:pr-10">
                    <div className="text-6xl font-black text-white mb-2">{user.artistRating?.toFixed(1) || '5.0'}</div>
                    <div className="flex items-center justify-center gap-1 mb-2">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} size={16} className={cn("fill-amber-500 text-amber-500", i > Math.round(user.artistRating || 5) && "opacity-20")} />
                      ))}
                    </div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">จาก 3 รีวิว</div>
                  </div>
                  <div className="flex-1 w-full space-y-3">
                    {[5,4,3,2,1].map(star => (
                      <div key={star} className="flex items-center gap-4">
                        <span className="text-[10px] font-black text-slate-500 w-4">{star}</span>
                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: star === 5 ? '100%' : '0%' }}
                            className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                          />
                        </div>
                        <span className="text-[10px] font-black text-slate-500 w-8">{star === 5 ? '100%' : '0%'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review List */}
                <div className="space-y-6">
                  {[
                    { name: 'Kamonwan', date: '2 วันที่แล้ว', rating: 5, comment: 'งานสวยมากค่ะ สื่อสารง่าย ทำงานไว แนะนำเลยค่ะ!' },
                    { name: 'Somsak', date: '1 สัปดาห์ที่แล้ว', rating: 5, comment: 'ประทับใจมากครับ ได้งานตรงตามที่ต้องการเป๊ะๆ' },
                    { name: 'Wichai', date: '1 เดือนที่แล้ว', rating: 5, comment: 'ลายเส้นเป็นเอกลักษณ์มากครับ ไว้จะกลับมาใช้บริการอีกแน่นอน' }
                  ].map((review, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="glass-panel p-6 rounded-[2rem] border-white/5 relative overflow-hidden group hover:border-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-4 relative z-10">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center font-black text-white uppercase">
                            {review.name[0]}
                          </div>
                          <div>
                            <h4 className="font-black text-white uppercase tracking-tight">{review.name}</h4>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{review.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map(i => (
                            <Star key={i} size={12} className="fill-amber-500 text-amber-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-300 leading-relaxed relative z-10 pl-16">
                        {review.comment}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
