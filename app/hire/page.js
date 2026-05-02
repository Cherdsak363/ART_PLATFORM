'use client'

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Avatar from '../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  MessageCircle, 
  ExternalLink,
  Briefcase,
  Zap,
  Lock,
  Calendar,
  Phone,
  Tag,
  Palette,
  LayoutGrid,
  Filter
} from 'lucide-react'
import { cn } from '../../lib/utils'

function JobCardImage({ images, jobId }) {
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
          <Briefcase size={24} className="text-slate-700" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        <motion.img
          key={`${jobId}-${currentIndex}`}
          src={images[currentIndex]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 w-full h-full object-cover"
          alt=""
        />
      </AnimatePresence>
      
      {images.length > 1 && (
        <div className="absolute bottom-4 right-4 flex gap-1 z-20">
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

export default function Hire() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const MAX_ATTACHMENTS = 5

  const [jobs, setJobs] = useState([])
  const [jobsLoading, setJobsLoading] = useState(true)
  const [jobsError, setJobsError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const jobsPerPage = 20 // 4 columns * 5 rows = 20 items per page

  const [showPostForm, setShowPostForm] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    style: '',
    budgetMin: '',
    budgetMax: '',
  })

  const [attachments, setAttachments] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const formRef = useRef(null)
  const postSectionRef = useRef(null)
  const headerRef = useRef(null)
  const openScrollTimeoutRef = useRef(null)
  const replaceFileInputRef = useRef(null)
  const [profile, setProfile] = useState(null)
  const [replaceIndex, setReplaceIndex] = useState(-1)
  const [creatingChat, setCreatingChat] = useState(false)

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

    const loadProfile = async () => {
      try {
        const res = await fetch('/api/profile', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json().catch(() => null)
        if (!data?.user) return
        if (!cancelled) setProfile(data.user)
      } catch {
        // ignore
      }
    }

    if (status === 'authenticated' && session?.user?.id) loadProfile()
    else setProfile(null)

    return () => {
      cancelled = true
    }
  }, [session?.user?.id, status])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        setJobsLoading(true)
        setJobsError('')
        const res = await fetch('/api/jobs', { cache: 'no-store' })
        const data = await res.json()
        
        // ตั้งเวลา loading 3 วินาที
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        if (!cancelled) {
          if (!res.ok) throw new Error('Failed to fetch')
          setJobs(Array.isArray(data) ? data : [])
        }
      } catch {
        if (!cancelled) setJobsError('โหลดงานจ้างไม่สำเร็จ')
      } finally {
        if (!cancelled) setJobsLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const formatBudgetRange = (min, max) => {
    const mn = Number.isFinite(min) ? min : null
    const mx = Number.isFinite(max) ? max : null
    if (mn !== null && mx !== null) return `${mn.toLocaleString('th-TH')} - ${mx.toLocaleString('th-TH')} บาท`
    if (mn !== null) return `เริ่มต้น ${mn.toLocaleString('th-TH')} บาท`
    if (mx !== null) return `ไม่เกิน ${mx.toLocaleString('th-TH')} บาท`
    return 'ยังไม่ระบุ'
  }

  const formatEmailShort = (value) => {
    if (!value || typeof value !== 'string') return ''
    const v = value.trim()
    const at = v.indexOf('@')
    if (at <= 0) return v
    return v.slice(0, at)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || [])
    const imageFiles = files.filter((f) => f && f.type && f.type.startsWith('image/'))

    if (imageFiles.length === 0) {
      return
    }

    setAttachments((prev) => {
      const combined = [...prev, ...imageFiles]
      if (combined.length > MAX_ATTACHMENTS) {
        alert(`จำกัดรูปภาพไม่เกิน ${MAX_ATTACHMENTS} รูป`)
        return combined.slice(0, MAX_ATTACHMENTS)
      }
      return combined
    })
    
    // Reset input value to allow selecting the same file again if deleted
    e.target.value = ''
  }

  const handleReplaceFile = (e) => {
    const file = e.target.files?.[0]
    if (!file || replaceIndex < 0) return
    if (typeof file.type !== 'string' || !file.type.startsWith('image/')) return

    setAttachments((prev) => {
      if (!Array.isArray(prev) || replaceIndex >= prev.length) return prev
      const next = [...prev]
      next[replaceIndex] = file
      return next
    })

    setReplaceIndex(-1)
    if (replaceFileInputRef.current) replaceFileInputRef.current.value = ''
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
      .slice(0, MAX_ATTACHMENTS)
      .map((f) => URL.createObjectURL(f))

    setLocalPreviewUrls(urls)

    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [attachments])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (status !== 'authenticated') {
      router.push('/signin')
      return
    }

    if (submitting) return
    setSubmitting(true)

    try {
      const payload = {
        ...formData,
        budgetMin: formData.budgetMin ? Number(formData.budgetMin) : null,
        budgetMax: formData.budgetMax ? Number(formData.budgetMax) : null,
        // Remove unused fields
        category: null,
        deadline: null,
        contact: 'Through Platform', // Default or handled by backend
      }

      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const err = await response.json().catch(() => null)
        alert(err?.error || 'เกิดข้อผิดพลาด')
        return
      }

      const createdJob = await response.json().catch(() => null)
      const jobId = createdJob?.id

      if (jobId && attachments.length) {
        console.log('Client: Preparing to upload attachments:', attachments.length)
        const fd = new FormData()
        for (const f of attachments) {
          fd.append('files', f)
        }

        const uploadRes = await fetch(`/api/jobs/${jobId}/attachments`, {
          method: 'POST',
          body: fd,
        })

        if (!uploadRes.ok) {
          const uploadErr = await uploadRes.json().catch(() => null)
          console.error('Client: Upload failed:', uploadErr)
          alert(`สร้างงานสำเร็จ แต่แนบไฟล์ไม่สำเร็จ: ${uploadErr?.error || uploadRes.statusText}`)
        } else {
          console.log('Client: Upload success')
        }
      }

      if (jobId) {
        window.location.href = `/jobs/${jobId}`
        return
      }

      alert('โพสต์งานสำเร็จ!')
      setFormData({
        title: '',
        description: '',
        category: '',
        style: '',
        budgetMin: '',
        budgetMax: '',
      })
      setAttachments([])
    } finally {
      setSubmitting(false)
    }
  }

  const previewBudget = (() => {
    const min = formData.budgetMin ? Number(formData.budgetMin) : null
    const max = formData.budgetMax ? Number(formData.budgetMax) : null
    if (Number.isFinite(min) && Number.isFinite(max)) return `${min.toLocaleString()} - ${max.toLocaleString()} บาท`
    if (Number.isFinite(min)) return `เริ่มต้น ${min.toLocaleString()} บาท`
    if (Number.isFinite(max)) return `ไม่เกิน ${max.toLocaleString()} บาท`
    return 'ยังไม่ระบุ'
  })()

  const handleRefresh = async () => {
    setRefreshing(true)
    setJobsLoading(true) // แสดง loading skeleton
    
    try {
      const res = await fetch('/api/jobs', { cache: 'no-store' })
      const data = await res.json()
      
      // ตั้งเวลา loading 3 วินาที
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      if (res.ok) {
        setJobs(Array.isArray(data) ? data : [])
        setCurrentPage(1)
        setSearchQuery('')
      }
    } catch (err) {
      console.error('Refresh error:', err)
    } finally {
      setRefreshing(false)
      setJobsLoading(false) // ปิด loading skeleton
    }
  }

  // Pagination & Filtering Logic
  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) return jobs
    const q = searchQuery.toLowerCase()
    return jobs.filter(job => 
      job.title?.toLowerCase().includes(q) || 
      job.description?.toLowerCase().includes(q) ||
      job.style?.toLowerCase().includes(q) ||
      job.client?.name?.toLowerCase().includes(q) ||
      job.client?.email?.toLowerCase().includes(q)
    )
  }, [jobs, searchQuery])

  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage)
  const indexOfLastJob = currentPage * jobsPerPage
  const indexOfFirstJob = indexOfLastJob - jobsPerPage
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob)

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Reset to first page when searching
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  return (
    <div className="min-h-screen bg-background text-foreground pt-32 pb-20 overflow-x-hidden relative transition-colors duration-500">
      <div className="mesh-gradient opacity-30" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12" ref={headerRef}>
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4 text-center md:text-left"
          >
            <h1 className="text-4xl md:text-6xl font-black text-foreground tracking-tighter uppercase leading-none">
              งานจ้าง <span className="text-primary italic">วาดภาพ</span>
            </h1>
            <p className="text-muted-foreground font-medium max-w-xl">
              ค้นหางานจ้างจากผู้ว่าจ้างคุณภาพ หรือโพสต์งานของคุณเองเพื่อเริ่มโปรเจกต์ใหม่ได้ทันที
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-4"
          >
            <button 
              onClick={() => {
                setShowPostForm(!showPostForm)
                if (!showPostForm) {
                  setTimeout(() => postSectionRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
                }
              }}
              className={cn(
                "relative group px-10 py-4 rounded-2xl text-sm font-black tracking-widest uppercase transition-all duration-500 overflow-hidden shadow-lg shadow-primary/20 text-white",
                showPostForm 
                  ? "bg-bg-secondary text-foreground border border-border" 
                  : "bg-primary text-white border border-primary"
              )}
            >
              {!showPostForm && (
                <div className="absolute inset-0 bg-primary" />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {showPostForm ? (
                  <>
                    <X size={18} /> ปิดหน้าต่าง
                  </>
                ) : (
                  <>
                    <Plus size={18} /> โพสต์งานใหม่
                  </>
                )}
              </span>
            </button>
          </motion.div>
        </div>

        {/* Post Form Section */}
        <AnimatePresence>
          {showPostForm && (
            <motion.div
              ref={postSectionRef}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-20"
            >
              {status !== 'authenticated' ? (
                <div className="glass-panel p-12 rounded-[2.5rem] text-center space-y-8 max-w-2xl mx-auto border border-border shadow-3xl">
                  <div className="w-20 h-20 bg-bg-secondary/50 rounded-full flex items-center justify-center mx-auto border border-border">
                    <Lock size={32} className="text-muted-foreground" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">กรุณาเข้าสู่ระบบเพื่อโพสต์งาน</h3>
                    <p className="text-muted-foreground font-medium">คุณต้องมีบัญชีผู้ใช้เพื่อสร้างรายการจ้างวาดภาพบนแพลตฟอร์มของเรา</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4">
                    <button onClick={() => router.push('/signin')} className="btn-premium px-10 py-4">เข้าสู่ระบบ</button>
                    <button onClick={() => setShowPostForm(false)} className="btn-glass px-10 py-4">ยกเลิก</button>
                  </div>
                </div>
              ) : (
                <div className="grid lg:grid-cols-[1fr_400px] gap-10">
                  {/* Actual Form */}
                  <div className="glass-panel p-8 md:p-12 rounded-[2.5rem] border border-border shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] -mr-32 -mt-32" />
                    
                    <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
                      <div className="grid gap-10">
                        {/* Title & Description Group */}
                        <div className="space-y-6">
                          <div className="space-y-3">
                            <label className="text-[11px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                              หัวข้อที่ต้องการจ้าง
                            </label>
                            <input 
                              type="text" 
                              name="title" 
                              value={formData.title} 
                              onChange={handleChange} 
                              required 
                              className="w-full bg-bg-secondary border border-border rounded-2xl px-6 py-5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all text-lg font-bold"
                              placeholder="เช่น วาดภาพโปรไฟล์สไตล์อนิเมะ, ออกแบบตัวละคร" 
                            />
                          </div>

                          <div className="space-y-3">
                            <label className="text-[11px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                              รายละเอียดงาน
                            </label>
                            <textarea 
                              name="description" 
                              value={formData.description} 
                              onChange={handleChange} 
                              required 
                              rows={8}
                              className="w-full bg-bg-secondary border border-border rounded-3xl px-6 py-5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all resize-none leading-relaxed"
                              placeholder="อธิบายสิ่งที่ต้องการจ้างอย่างละเอียด เช่น ขนาดงาน, พื้นหลัง, จำนวนตัวละคร หรือเงื่อนไขต่างๆ..." 
                            />
                          </div>
                        </div>

                        {/* Style & Budget Group */}
                        <div className="grid md:grid-cols-2 gap-10">
                          <div className="space-y-3">
                            <label className="text-[11px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                              สไตล์งาน (ถ้ามี)
                            </label>
                            <div className="relative">
                              <Palette size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground" />
                              <input 
                                type="text" 
                                name="style" 
                                value={formData.style} 
                                onChange={handleChange} 
                                className="w-full bg-bg-secondary border border-border rounded-2xl pl-14 pr-6 py-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all font-medium"
                                placeholder="เช่น อนิเมะ, มินิมอล, Realistic" 
                              />
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <label className="text-[11px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              งบประมาณที่ตั้งไว้ (บาท)
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="number" 
                                name="budgetMin" 
                                value={formData.budgetMin} 
                                onChange={handleChange} 
                                min={0}
                                className="w-full bg-bg-secondary border border-border rounded-2xl px-6 py-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all font-bold"
                                placeholder="ต่ำสุด" 
                              />
                              <input 
                                type="number" 
                                name="budgetMax" 
                                value={formData.budgetMax} 
                                onChange={handleChange} 
                                min={0}
                                className="w-full bg-bg-secondary border border-border rounded-2xl px-6 py-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all font-bold"
                                placeholder="สูงสุด" 
                              />
                            </div>
                          </div>
                        </div>

                        {/* File Upload Section */}
                        <div className="space-y-4">
                          <label className="text-[11px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            รูปภาพประกอบ / Reference (สูงสุด 5 รูป)
                          </label>
                          <div className="relative">
                            <input 
                              type="file" 
                              multiple 
                              accept="image/*" 
                              onChange={handleFileChange}
                              className="hidden" 
                              id="file-upload"
                            />
                            <label 
                              htmlFor="file-upload"
                              className="flex flex-col items-center justify-center w-full min-h-[160px] bg-bg-secondary border-2 border-dashed border-border rounded-[2.5rem] cursor-pointer hover:bg-bg-secondary/50 hover:border-primary/30 transition-all group"
                            >
                              <div className="flex flex-col items-center justify-center py-8">
                                <div className="w-14 h-14 bg-bg-secondary/50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/10 transition-all">
                                  <Plus size={28} className="text-muted-foreground group-hover:text-primary" />
                                </div>
                                <p className="text-[12px] font-black text-muted-foreground uppercase tracking-widest group-hover:text-muted-foreground/50 transition-colors">คลิกเพื่อเพิ่มรูปภาพ</p>
                              </div>
                            </label>
                          </div>

                          {localPreviewUrls.length > 0 && (
                            <div className="grid grid-cols-5 gap-4">
                              {localPreviewUrls.map((src, idx) => (
                                <div key={src} className="relative aspect-square rounded-xl overflow-hidden border border-border group/img">
                                  <img src={src} className="w-full h-full object-cover" alt="" />
                                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button 
                                      type="button"
                                      onClick={() => {
                                        setReplaceIndex(idx)
                                        replaceFileInputRef.current?.click()
                                      }}
                                      className="p-2 bg-primary rounded-lg text-white hover:scale-110 transition-transform"
                                    >
                                      <Pencil size={14} />
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => deleteAttachment(idx)}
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
                        {submitting ? 'กำลังโพสต์งาน...' : 'โพสต์งานทันที'}
                      </button>
                    </form>
                  </div>

                  {/* Sidebar Preview */}
                  <div className="space-y-6">
                    <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-2">
                      <Zap size={14} className="text-amber-400" />
                      Live Preview
                    </div>
                    
                    <div className="glass-panel p-6 rounded-[2.5rem] border border-border shadow-2xl space-y-6 bg-bg-secondary/40">
                      <div className="flex items-center gap-4">
                        <Avatar src={profile?.avatarPath || session?.user?.avatarPath} size={40} className="border-primary/20" />
                        <div className="min-w-0">
                          <div className="text-sm font-black text-foreground truncate">{profile?.name || session?.user?.name || 'Authorized User'}</div>
                          <div className="text-[9px] text-primary uppercase font-black tracking-widest opacity-80">Mission Owner</div>
                        </div>
                      </div>

                      <div className="relative aspect-square rounded-[2rem] overflow-hidden border border-border bg-[#0a0a0a]">
                        {localPreviewUrls.length ? (
                          <>
                            <img 
                              src={localPreviewUrls[Math.min(previewIndex, localPreviewUrls.length - 1)]} 
                              className="w-full h-full object-cover" 
                              alt="" 
                            />
                            {localPreviewUrls.length > 1 && (
                              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between pointer-events-auto">
                                <button onClick={() => setPreviewIndex(i => (i - 1 + localPreviewUrls.length) % localPreviewUrls.length)} className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-border"><ChevronLeft size={20} /></button>
                                <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-black text-white">{previewIndex + 1}/{localPreviewUrls.length}</span>
                                <button onClick={() => setPreviewIndex(i => (i + 1) % localPreviewUrls.length)} className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-border"><ChevronRight size={20} /></button>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <LayoutGrid size={48} className="text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-xl font-black text-foreground tracking-tight uppercase leading-none truncate">
                          {formData.title || 'หัวข้องานของคุณ...'}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed">
                          {formData.description || 'รายละเอียดงานจะแสดงตรงนี้เพื่อให้ศิลปินเข้าใจโปรเจกต์ของคุณมากขึ้น'}
                        </p>
                        
                        <div className="pt-4 border-t border-border flex flex-wrap gap-2">
                          <span className="px-3 py-1.5 bg-primary/10 rounded-lg text-[10px] font-black text-primary border border-primary/20">{previewBudget}</span>
                          {formData.style && <span className="px-3 py-1.5 bg-bg-secondary/50 rounded-lg text-[10px] font-black text-muted-foreground border border-border">{formData.style}</span>}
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
              placeholder="ค้นหาชื่อโปรเจกต์, สไตล์งาน หรือผู้ว่าจ้าง..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                paginate(1);
              }}
              className="w-full bg-bg-secondary border border-border rounded-2xl pl-16 pr-6 py-5 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:bg-bg-secondary transition-all text-lg shadow-inner"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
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

        {/* Jobs List Section */}
        {jobsLoading ? (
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
        ) : jobsError ? (
          <div className="py-20 text-center glass-panel rounded-[2.5rem]">
            <p className="text-red-400 font-bold text-lg">{jobsError}</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="py-20 text-center glass-panel rounded-[2.5rem] space-y-6 border border-white/5">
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
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {currentJobs.map((job) => {
                const previewImage = (() => {
                  const firstPath = Array.isArray(job?.attachments) && job.attachments.length
                    ? job.attachments[0]?.path
                    : null
                  if (!firstPath) return ''
                  return firstPath.startsWith('/') ? firstPath : `/${firstPath}`
                })()

                return (
                  <motion.article 
                    key={job.id} 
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
                        <JobCardImage 
                          jobId={job.id}
                          images={Array.isArray(job?.attachments) && job.attachments.length > 0 
                            ? job.attachments.map(a => a.path.startsWith('/') ? a.path : `/${a.path}`) 
                            : []} 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c14] via-transparent to-transparent z-10 pointer-events-none" />
                        
                        {/* Floating Date Badge */}
                        <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-[9px] font-black text-white/70 uppercase tracking-widest">
                          {new Date(job.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                        </div>

                        {/* Client Info Overlay */}
                        <div className="absolute bottom-4 left-6 flex items-center gap-3 z-20">
                          <div className="relative group/avatar">
                            <div className="absolute -inset-1 bg-blue-500 rounded-full blur opacity-40 group-hover/avatar:opacity-70 transition-opacity" />
                            <Avatar src={job?.client?.avatarPath} size={42} className="relative border-2 border-white shadow-2xl brightness-110" />
                          </div>
                          <div className="flex flex-col drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                            <span className="text-[12px] font-black text-white uppercase tracking-tight truncate max-w-[120px] drop-shadow-md">{job?.client?.name || job?.client?.email}</span>
                            <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] brightness-125">Employer</span>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="mb-4">
                          <h3 className="text-xl font-black text-white mb-2 line-clamp-1 group-hover:text-blue-400 transition-colors uppercase tracking-tighter italic">
                            {job?.title || 'ไม่มีหัวข้องาน'}
                          </h3>
                          <p className="text-[12px] text-slate-400 line-clamp-3 leading-relaxed font-medium break-all whitespace-pre-wrap">
                            {job?.description || '-'}
                          </p>
                        </div>

                        <div className="mt-auto space-y-6">
                          {/* Status/Style Tags */}
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                              {job?.style || 'Open Mission'}
                            </span>
                          </div>

                          {/* Budget & Actions */}
                          <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <div>
                              <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Estimated Budget</span>
                              <span className="text-lg font-black text-white tracking-tight">
                                {formatBudgetRange(job?.budgetMin, job?.budgetMax)}
                              </span>
                            </div>

                            <div className="flex gap-2">
                              {session?.user?.email !== job?.client?.email && (
                                <button 
                                  onClick={() => handleChat(job?.client?.id)}
                                  className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-blue-600 hover:border-blue-400 transition-all active:scale-95"
                                >
                                  <MessageCircle size={20} />
                                </button>
                              )}
                              <a 
                                href={`/jobs/${job.id}`}
                                className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all active:scale-95"
                              >
                                <ExternalLink size={20} />
                              </a>
                            </div>
                          </div>
                        </div>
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
        )
      }</div>

      {/* Hidden inputs for replacements */}
      <input
        ref={replaceFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceFile}
        className="hidden"
      />
    </div>
  )
}
