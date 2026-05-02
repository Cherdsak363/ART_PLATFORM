'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Avatar from '../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Store, 
  Tag, 
  Image as ImageIcon, 
  Phone, 
  Plus, 
  Sparkles,
  Info,
  Zap,
  Search,
  X,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  ExternalLink,
  MessageCircle,
  Palette
} from 'lucide-react'
import { cn } from '../../lib/utils'

export default function Sell() {
  const router = useRouter()
  const { data: session, status } = useSession()
  
  const [arts, setArts] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [replaceIndex, setReplaceIndex] = useState(-1)
  const [creatingChat, setCreatingChat] = useState(false)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const artsPerPage = 20 // Adjusted to match Hire page 4 columns
  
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

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    image: ''
  })

  const fetchArts = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/arts', { cache: 'no-store' })
      const data = await res.json()
      
      // ตั้งเวลา loading 3 วินาที
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      if (res.ok) {
        setArts(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('Fetch arts error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchArts()
  }, [fetchArts])

  const handleRefresh = async () => {
    setRefreshing(true)
    setSearchQuery('')
    setCurrentPage(1)
    await fetchArts()
    setRefreshing(false)
  }

  // Filtering & Pagination
  const filteredArts = useMemo(() => {
    if (!searchQuery.trim()) return arts
    const q = searchQuery.toLowerCase()
    return arts.filter(art => 
      art.title?.toLowerCase().includes(q) || 
      art.description?.toLowerCase().includes(q) ||
      art?.artist?.name?.toLowerCase().includes(q)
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

  // Frontend Watermark Overlay Component
  const WatermarkOverlay = ({ username }) => (
    <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden select-none">
      <div 
        className="absolute inset-0 opacity-[0.8]" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='400' height='400' xmlns='http://www.w3.org/2000/svg'%3E%3Cstyle%3E.line%7Bstroke:rgba(255,255,255,0.4);stroke-width:1;stroke-dasharray:5,5%7D.text%7Bfill:rgba(255,255,255,0.8);font-size:32px;font-weight:bold;font-family:Arial,sans-serif;text-anchor:middle%7D%3C/style%3E%3Cline x1='0' y1='0' x2='400' y2='400' class='line'/%3E%3Cline x1='400' y1='0' x2='0' y2='400' class='line'/%3E%3Ctext x='200' y='200' class='text'%3E©${encodeURIComponent(username || 'Artist')}%3C/text%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px'
        }}
      />
    </div>
  )

  // Job-like Card Image Component
  const ArtCardImage = ({ images, artId, artistName }) => {
    const [currentIndex, setCurrentIndex] = useState(0)

    useEffect(() => {
      if (!images || images.length <= 1) return
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length)
      }, 5000)
      return () => clearInterval(interval)
    }, [images])

    if (!images || images.length === 0) {
      return (
        <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
            <Palette size={24} className="text-slate-700" />
          </div>
        </div>
      )
    }

    return (
      <div className="relative w-full h-full select-none" onContextMenu={(e) => e.preventDefault()}>
        <AnimatePresence mode="wait">
          <motion.img
            key={`${artId}-${currentIndex}`}
            src={images[currentIndex]}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            alt=""
            draggable={false}
          />
        </AnimatePresence>
        
        {/* CSS Watermark Overlay */}
        <WatermarkOverlay username={artistName} />
        
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 flex gap-1 z-40">
            {images.map((_, idx) => (
              <div 
                key={idx}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all duration-500",
                  idx === currentIndex ? "bg-blue-500 w-4" : "bg-white/30"
                )}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (status !== 'authenticated') {
      router.push('/signin')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/arts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: formData.price === '' ? null : parseFloat(formData.price)
        })
      })
      if (response.ok) {
        alert('ลงขายผลงานสำเร็จ!')
        setFormData({ title: '', description: '', price: '', image: '', contact: '' })
        fetchArts(false)
      } else {
        const err = await response.json()
        alert(err?.error || 'เกิดข้อผิดพลาด')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const postSectionRef = useRef(null)
  const headerRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [filePreview, setFilePreview] = useState(null)
  const fileInputRef = useRef(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || [])
    const imageFiles = files.filter((f) => f && f.type && f.type.startsWith('image/'))

    if (imageFiles.length === 0) return

    setAttachments((prev) => {
      const combined = [...prev, ...imageFiles]
      if (combined.length > 5) {
        alert(`จำกัดรูปภาพไม่เกิน 5 รูป`)
        return combined.slice(0, 5)
      }
      return combined
    })
    e.target.value = ''
  }

  const deleteAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  const [localPreviewUrls, setLocalPreviewUrls] = useState([])
  const [previewIndex, setPreviewIndex] = useState(0)

  useEffect(() => {
    setPreviewIndex(0)
    if (!attachments?.length) {
      setLocalPreviewUrls([])
      return
    }
    const urls = attachments
      .filter((f) => typeof f?.type === 'string' && f.type.startsWith('image/'))
      .slice(0, 5)
      .map((f) => URL.createObjectURL(f))
    setLocalPreviewUrls(urls)
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [attachments])

  const handlePostSubmit = async (e) => {
    e.preventDefault()
    if (!session) {
      router.push('/signin')
      return
    }

    if (!attachments.length) {
      alert('กรุณาเลือกรูปภาพผลงานอย่างน้อย 1 รูป')
      return
    }

    setSubmitting(true)
    try {
      // 1. Create the art record first
      const res = await fetch('/api/arts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: formData.price ? parseFloat(formData.price) : null,
          image: '/images/placeholder.png' // temporary, will be updated or replaced by first attachment
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'เกิดข้อผิดพลาด')
      }

      const createdArt = await res.json()
      const artId = createdArt.id

      // 2. Upload multiple attachments if any
      if (artId && attachments.length) {
        const fd = new FormData()
        for (const f of attachments) {
          fd.append('files', f)
        }

        const uploadRes = await fetch(`/api/arts/${artId}/attachments`, {
          method: 'POST',
          body: fd,
        })

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json().catch(() => ({}));
          console.error('Attachment upload failed:', errorData.error || uploadRes.statusText);
        }
      }

      alert('ลงขายผลงานสำเร็จ!')
      setIsPostModalOpen(false)
      setFormData({ title: '', description: '', price: '' })
      setAttachments([])
      
      // Fetch arts immediately and then again after a short delay to ensure DB sync
      fetchArts(false)
      setTimeout(() => fetchArts(false), 1000)
    } catch (error) {
      console.error('Post error:', error)
      alert(error.message || 'เกิดข้อผิดพลาดในการลงขาย')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground pt-32 pb-20 overflow-x-hidden relative transition-colors duration-500">
      <div className="mesh-gradient opacity-30" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4 text-center md:text-left"
          >
            <h1 className="text-4xl md:text-6xl font-black text-foreground tracking-tighter uppercase leading-none">
              ตลาดซื้อขาย <span className="text-primary italic">ผลงาน</span>
            </h1>
            <p className="text-muted-foreground font-medium max-w-xl">
              สำรวจผลงานศิลปะพรีเมียมจากศิลปินทั่วโลก หรือวางขายผลงานของคุณเองเพื่อเริ่มสร้างรายได้
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-4"
          >
            <button 
              onClick={() => {
                setIsPostModalOpen(!isPostModalOpen)
                if (!isPostModalOpen) {
                  setTimeout(() => postSectionRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
                }
              }}
              className={cn(
                "relative group px-10 py-4 rounded-2xl text-sm font-black tracking-widest uppercase transition-all duration-500 overflow-hidden shadow-lg shadow-primary/20 text-white",
                isPostModalOpen 
                  ? "bg-bg-secondary text-foreground border border-border" 
                  : "bg-primary text-white border border-primary"
              )}
            >
              {!isPostModalOpen && (
                <div className="absolute inset-0 bg-primary" />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {isPostModalOpen ? (
                  <>
                    <X size={18} /> ปิดหน้าต่าง
                  </>
                ) : (
                  <>
                    <Plus size={18} /> ลงขายผลงาน
                  </>
                )}
              </span>
            </button>
          </motion.div>
        </div>

        {/* Post Form Section (Inline like Hire) */}
        <AnimatePresence>
          {isPostModalOpen && (
            <motion.div
              ref={postSectionRef}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-20"
            >
              {status !== 'authenticated' ? (
                <div className="glass-panel p-12 rounded-[2.5rem] text-center space-y-8 max-w-2xl mx-auto border-white/10 shadow-3xl">
                  <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto border border-white/10">
                    <Lock size={32} className="text-slate-500" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight">กรุณาเข้าสู่ระบบเพื่อลงขายผลงาน</h3>
                    <p className="text-slate-400 font-medium">คุณต้องมีบัญชีผู้ใช้เพื่อลงขายผลงานบนแพลตฟอร์มของเรา</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4">
                    <button onClick={() => router.push('/signin')} className="btn-premium px-10 py-4">เข้าสู่ระบบ</button>
                    <button onClick={() => setIsPostModalOpen(false)} className="btn-glass px-10 py-4">ยกเลิก</button>
                  </div>
                </div>
              ) : (
                <div className="grid lg:grid-cols-[1fr_400px] gap-10">
                  {/* Actual Form */}
                  <div className="glass-panel p-8 md:p-12 rounded-[2.5rem] border-white/10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] -mr-32 -mt-32" />
                    
                    <form onSubmit={handlePostSubmit} className="space-y-10 relative z-10">
                      <div className="grid gap-10">
                        {/* Title & Description Group */}
                        <div className="space-y-6">
                          <div className="space-y-3">
                            <label className="text-[11px] font-black text-blue-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                              ชื่อผลงานให้น่าสนใจ
                            </label>
                            <input 
                              type="text" 
                              name="title" 
                              value={formData.title} 
                              onChange={handleInputChange} 
                              required 
                              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-lg font-bold"
                              placeholder="เช่น วาดภาพประกอบสไตล์สีน้ำ, ออกแบบสติกเกอร์ไลน์" 
                            />
                          </div>

                          <div className="space-y-3">
                            <label className="text-[11px] font-black text-blue-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                              รายละเอียดผลงาน
                            </label>
                            <textarea 
                              name="description" 
                              value={formData.description} 
                              onChange={handleInputChange} 
                              required 
                              rows={8}
                              className="w-full bg-white/5 border border-white/10 rounded-3xl px-6 py-5 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all resize-none leading-relaxed"
                              placeholder="อธิบายรายละเอียดผลงานของคุณอย่างละเอียด เช่น เทคนิคที่ใช้, ขนาดไฟล์ต้นฉบับ, สิ่งที่จะได้รับ..." 
                            />
                          </div>
                        </div>

                        {/* Price Group */}
                        <div className="space-y-3">
                          <label className="text-[11px] font-black text-blue-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            ราคาเริ่มต้น (บาท)
                          </label>
                          <div className="relative">
                            <Tag size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                              type="number" 
                              name="price" 
                              value={formData.price} 
                              onChange={handleInputChange} 
                              required
                              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-14 pr-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all font-bold"
                              placeholder="0.00" 
                            />
                          </div>
                        </div>

                        {/* File Upload Section */}
                        <div className="space-y-4">
                          <label className="text-[11px] font-black text-blue-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            รูปภาพผลงานจริง (สูงสุด 5 รูป)
                          </label>
                          <div className="relative">
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept="image/*" className="hidden" id="file-upload-sell" />
                            <label 
                              htmlFor="file-upload-sell"
                              className="flex flex-col items-center justify-center w-full min-h-[160px] bg-white/5 border-2 border-dashed border-white/10 rounded-[2.5rem] cursor-pointer hover:bg-white/10 hover:border-blue-500/30 transition-all group"
                            >
                              <div className="flex flex-col items-center justify-center py-8">
                                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-blue-500/10 transition-all">
                                  <Plus size={28} className="text-slate-500 group-hover:text-blue-400" />
                                </div>
                                <p className="text-[12px] font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-300 transition-colors">คลิกเพื่อเพิ่มรูปภาพ</p>
                              </div>
                            </label>
                          </div>

                          {localPreviewUrls.length > 0 && (
                            <div className="grid grid-cols-5 gap-4">
                              {localPreviewUrls.map((src, idx) => (
                                <div key={src} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group/img">
                                  <img src={src} className="w-full h-full object-cover" alt="" />
                                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setReplaceIndex(idx);
                                        fileInputRef.current?.click();
                                      }} 
                                      className="p-2 bg-blue-500 rounded-lg text-white hover:scale-110 transition-transform"
                                    >
                                      <Pencil size={14} />
                                    </button>
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteAttachment(idx);
                                      }} 
                                      className="p-2 bg-red-500 rounded-lg text-white hover:scale-110 transition-transform"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        disabled={submitting}
                        className="btn-premium w-full py-5 rounded-[1.5rem] text-lg font-black uppercase tracking-[0.2em] shadow-[0_0_40px_rgba(59,130,246,0.2)]"
                      >
                        {submitting ? 'กำลังลงขาย...' : 'ลงขายผลงานทันที'}
                      </button>
                    </form>
                  </div>

                  {/* Sidebar Preview */}
                  <div className="hidden lg:block space-y-6">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                      <Zap size={14} className="text-amber-400" />
                      Live Preview
                    </div>
                    
                    <div className="glass-panel p-6 rounded-[2.5rem] border-white/10 shadow-2xl space-y-6 bg-slate-900/40">
                      <div className="flex items-center gap-4">
                        <Avatar src={session?.user?.avatarPath} size={40} className="border-blue-500/20" />
                        <div className="min-w-0">
                          <div className="text-sm font-black text-white truncate">{session?.user?.name || 'Authorized User'}</div>
                          <div className="text-[9px] text-blue-400 uppercase font-black tracking-widest opacity-80">Artist</div>
                        </div>
                      </div>

                      <div className="relative aspect-square rounded-[2rem] overflow-hidden border border-white/5 bg-[#0a0a0a]">
                        {localPreviewUrls.length ? (
                          <>
                            <img 
                              src={localPreviewUrls[Math.min(previewIndex, localPreviewUrls.length - 1)]} 
                              className="w-full h-full object-cover" 
                              alt="" 
                            />
                            {localPreviewUrls.length > 1 && (
                              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between pointer-events-auto">
                                <button onClick={(e) => { e.preventDefault(); setPreviewIndex(i => (i - 1 + localPreviewUrls.length) % localPreviewUrls.length)}} className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/10"><ChevronLeft size={20} /></button>
                                <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-black text-white">{previewIndex + 1}/{localPreviewUrls.length}</span>
                                <button onClick={(e) => { e.preventDefault(); setPreviewIndex(i => (i + 1) % localPreviewUrls.length)}} className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/10"><ChevronRight size={20} /></button>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <LayoutGrid size={48} className="text-slate-800" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-xl font-black text-white tracking-tight uppercase leading-none truncate">{formData.title || 'ชื่อผลงานของคุณ...'}</h3>
                        <p className="text-sm text-slate-500 line-clamp-4 leading-relaxed">{formData.description || 'รายละเอียดผลงานจะแสดงตรงนี้เพื่อให้ศิลปินเข้าใจโปรเจกต์ของคุณมากขึ้น'}</p>
                        <div className="pt-4 border-t border-white/5 flex flex-wrap gap-2">
                          <span className="px-3 py-1.5 bg-blue-500/10 rounded-lg text-[10px] font-black text-blue-400 border border-blue-500/20">{formData.price ? `${Number(formData.price).toLocaleString()} THB` : '0 THB'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Section */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-16">
          <div className="relative flex-1 group w-full">
            <LayoutGrid size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="ค้นหาชื่อผลงาน หรือศิลปิน..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-secondary border border-border rounded-2xl pl-16 pr-6 py-5 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all text-lg shadow-inner"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
            )}
          </div>
          <button onClick={handleRefresh} disabled={refreshing} className="btn-glass px-10 py-5 flex items-center gap-3 h-full group">
            <Zap size={20} className={cn("transition-all duration-500", refreshing ? "animate-pulse text-blue-400" : "group-hover:scale-125")} /> 
            <span className="font-black uppercase tracking-widest text-xs">{refreshing ? 'กำลังรีเฟรช...' : 'รีเซ็ตรายการ'}</span>
          </button>
        </div>

        {/* Art List Section */}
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
                <div key={i} className="h-[480px] bg-white/5 rounded-[2.5rem] animate-pulse border border-white/5" />
              ))}
            </div>
          </div>
        ) : filteredArts.length === 0 ? (
          <div className="py-20 text-center glass-panel rounded-[2.5rem] space-y-6 border border-white/5">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
              <LayoutGrid size={40} className="text-slate-800" />
            </div>
            <div className="space-y-2">
              <p className="text-white font-black uppercase tracking-widest text-xl">ไม่พบผลลัพธ์ที่ค้นหา</p>
              <p className="text-slate-500 font-medium">ลองค้นหาด้วยคำอื่น หรือตรวจสอบตัวสะกดใหม่อีกครั้ง</p>
            </div>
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
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {currentArts.map((art) => (
                <motion.article 
                  key={art.id || art._id} 
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                  className="group relative h-[480px] w-full"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-[2.5rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  
                  <div className="relative h-full bg-[#0a0c14] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col transition-all duration-500 group-hover:border-blue-500/50 group-hover:-translate-y-2 shadow-2xl">
                    {/* Image Header */}
                    <div className="relative h-48 w-full overflow-hidden bg-[#050505]">
                      <ArtCardImage 
                        artId={art.id} 
                        artistName={art.artist?.name}
                        images={art.attachments?.length > 0 
                          ? art.attachments.map(a => a.path.startsWith('/') ? a.path : `/${a.path}`) 
                          : [art.image]} 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c14] via-transparent to-transparent z-10 pointer-events-none" />
                      
                      {/* Floating Date Badge */}
                      <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-[9px] font-black text-white/70 uppercase tracking-widest">
                        {new Date(art.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                      </div>

                      {/* Artist Info Overlay */}
                      <div className="absolute bottom-4 left-6 flex items-center gap-3 z-20">
                        <div className="relative group/avatar">
                          <div className="absolute -inset-1 bg-blue-500 rounded-full blur opacity-40 group-hover/avatar:opacity-70 transition-opacity" />
                          <Avatar src={art.artist?.avatarPath} size={42} className="relative border-2 border-white shadow-2xl brightness-110" />
                        </div>
                        <div className="flex flex-col drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                          <span className="text-[12px] font-black text-white uppercase tracking-tight truncate max-w-[120px] drop-shadow-md">{art.artist?.name || 'Artist'}</span>
                          <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] brightness-125">Artist</span>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="mb-4">
                        <h3 className="text-xl font-black text-white mb-2 line-clamp-1 group-hover:text-blue-400 transition-colors uppercase tracking-tighter italic">
                          {art.title || 'ไม่มีชื่อผลงาน'}
                        </h3>
                        <p className="text-[12px] text-slate-400 line-clamp-3 leading-relaxed font-medium break-all whitespace-pre-wrap">
                          {art.description || '-'}
                        </p>
                      </div>

                      <div className="mt-auto space-y-6">
                        {/* Status/Style Tags */}
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                          <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                            Fixed Price
                          </span>
                        </div>

                        {/* Price & Actions */}
                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <div>
                            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Price</span>
                            <span className="text-lg font-black text-white tracking-tight">
                              {art.price ? `${Number(art.price).toLocaleString()} THB` : '0 THB'}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            {session?.user?.id !== art.artist?.id && (
                              <button 
                                onClick={() => handleChat(art.artist?.id)}
                                className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-blue-600 hover:border-blue-400 transition-all active:scale-95 shadow-lg"
                              >
                                <MessageCircle size={20} />
                              </button>
                            )}
                            <button 
                              onClick={() => router.push(`/sell/${art.id}`)}
                              className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all active:scale-95"
                            >
                              <ExternalLink size={20} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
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
