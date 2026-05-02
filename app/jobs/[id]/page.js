'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Avatar from '../../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Briefcase, 
  Calendar, 
  Tag, 
  Palette, 
  ChevronLeft, 
  ChevronRight, 
  MessageCircle, 
  Zap, 
  X,
  Clock,
  DollarSign,
  User,
  Info,
  ArrowLeft,
  Share2
} from 'lucide-react'
import { cn } from '../../../lib/utils'

export default function JobDetailPage() {
  const params = useParams()
  const router = useRouter()

  const { data: session } = useSession()
  const jobId = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : ''

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [creatingChat, setCreatingChat] = useState(false)
  const [selectedAttachment, setSelectedAttachment] = useState(0)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [applyNote, setApplyNote] = useState('')
  const [applying, setApplying] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const client = job?.client || null

  const handleShare = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({
        title: job?.title || 'Job Detail',
        text: job?.description?.slice(0, 100) + '...',
        url: url
      }).catch(err => console.log('Error sharing:', err))
    } else {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(url).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          })
        } else {
          // Fallback for non-secure contexts or older browsers
          const textArea = document.createElement("textarea")
          textArea.value = url
          document.body.appendChild(textArea)
          textArea.select()
          try {
            document.execCommand('copy')
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          } catch (err) {
            console.error('Fallback: Oops, unable to copy', err)
          }
          document.body.removeChild(textArea)
        }
      } catch (err) {
        console.error('Clipboard error:', err)
      }
    }
  }

  const resolvePath = (raw) => {
    if (!raw || typeof raw !== 'string') return ''
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
    return raw.startsWith('/') ? raw : `/${raw}`
  }

  const formatEmailShort = (value) => {
    if (!value || typeof value !== 'string') return ''
    const v = value.trim()
    const at = v.indexOf('@')
    if (at <= 0) return v
    return v.slice(0, at)
  }

  const budgetText = useMemo(() => {
    const min = Number.isFinite(job?.budgetMin) ? job.budgetMin : null
    const max = Number.isFinite(job?.budgetMax) ? job.budgetMax : null
    if (min !== null && max !== null) return `${min.toLocaleString()} - ${max.toLocaleString()} บาท`
    if (min !== null) return `เริ่มต้น ${min.toLocaleString()} บาท`
    if (max !== null) return `ไม่เกิน ${max.toLocaleString()} บาท`
    return 'ยังไม่ระบุ'
  }, [job?.budgetMin, job?.budgetMax])

  const deadlineText = useMemo(() => {
    if (!job?.deadline) return 'ยังไม่ระบุ'
    const d = new Date(job.deadline)
    if (Number.isNaN(d.getTime())) return 'ยังไม่ระบุ'
    return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
  }, [job?.deadline])

  useEffect(() => {
    if (!jobId) return
    let cancelled = false

    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/jobs/${jobId}`, { cache: 'no-store' })
        if (!res.ok) {
          if (!cancelled) setJob(null)
          return
        }
        const data = await res.json().catch(() => null)
        if (!cancelled) {
          setJob(data)
          setSelectedAttachment(0)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [jobId])

  const handleChat = useCallback(async (isAutoApply = false, note = '') => {
    if (!session) {
      router.push('/signin')
      return
    }
    if (!client?.id) return
    if (creatingChat) return
    setCreatingChat(true)

    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          otherUserId: client.id,
          clientId: client.id,
          artistId: session?.user?.id,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => null)
        alert(err?.error || 'ไม่สามารถเริ่มการสนทนาได้')
        return
      }

      const data = await res.json().catch(() => null)
      const convId = data?.id

      if (typeof convId === 'string' && convId) {
        if (isAutoApply) {
          // ส่งข้อความแจ้งรับงานอัตโนมัติ
          const applyMsg = `[SYSTEM_APPLY_JOB]\nJOB_ID:${jobId}\nศิลปินต้องการรับงาน: "${job?.title}"\n\nรายละเอียดงาน:\n${job?.description || '-'}\n\nรายละเอียดเพิ่มเติม:\n${note || '-'}`;
          
          await fetch(`/api/conversations/${convId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ body: applyMsg }),
          });
        }
        router.push(`/messages?c=${encodeURIComponent(convId)}&j=${encodeURIComponent(jobId)}`)
      }
    } catch (error) {
      console.error('Chat error:', error)
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setCreatingChat(false)
    }
  }, [client?.id, creatingChat, router, session, job?.title, jobId])

  const handleConfirmApply = async () => {
    setApplying(true)
    try {
      await handleChat(true, applyNote)
      setShowApplyModal(false)
    } finally {
      setApplying(false)
    }
  }

  const handleDeleteJob = async () => {
    if (!jobId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        router.push('/hire')
      } else {
        const err = await res.json().catch(() => null)
        alert(err?.error || 'ลบโพสต์ไม่สำเร็จ')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('เกิดข้อผิดพลาดในการลบโพสต์')
    } finally {
      setDeleting(false)
      setShowDeleteModal(false)
    }
  }

    const imageAttachments = useMemo(() => {
    const atts = Array.isArray(job?.attachments) ? job.attachments : []
    console.log('JobDetail: Raw attachments:', atts)
    return atts
      .map((a) => {
        const src = resolvePath(a?.path)
        const mime = typeof a?.mimeType === 'string' ? a.mimeType : ''
        return { id: a?.id, src, mime, filename: a?.filename }
      })
      .filter((a) => {
        const isImage = a.src && (!a.mime || a.mime.startsWith('image/'))
        if (!isImage) console.log('JobDetail: Filtered out non-image attachment:', a)
        return isImage
      })
  }, [job?.attachments])

  const selectedImage = imageAttachments.length
    ? imageAttachments[Math.min(selectedAttachment, imageAttachments.length - 1)]
    : null

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 md:px-8">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Navigation / Header */}
        <div className="flex items-center justify-between mb-12 mt-12">
          <button 
            onClick={() => router.back()}
            className="group flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-500 transition-all">
              <ArrowLeft size={18} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest">Back to Board</span>
          </button>

          <div className="flex items-center gap-3">
             <button 
               onClick={handleShare}
               className="relative w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95"
             >
               {copied ? (
                 <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded-md whitespace-nowrap">
                   COPIED!
                 </div>
               ) : null}
               <Share2 size={18} className={cn(copied ? "text-blue-400" : "")} />
             </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_340px] gap-8">
          {/* Main Content Area */}
          <div className="space-y-6">
            {/* Project Summary Card */}
            <div className="bg-[#0a0c14] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <div className="px-2.5 py-0.5 bg-blue-500/10 rounded-lg border border-blue-500/20 text-[9px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-blue-500 animate-pulse" />
                    Open Mission
                  </div>
                  <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={10} />
                    {new Date(job?.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                  </div>
                </div>

                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter mb-6 italic uppercase leading-tight">
                  {loading ? 'Loading...' : job?.title || 'Job Not Found'}
                </h1>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Budget', value: budgetText, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                    { label: 'Style', value: job?.style || 'General', icon: Palette, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-3 transition-all hover:bg-white/[0.08] flex items-center gap-3">
                      <div className={cn("w-9 h-9 shrink-0 rounded-lg flex items-center justify-center", stat.bg)}>
                        <stat.icon size={16} className={stat.color} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-widest mb-0.5">{stat.label}</div>
                        <div className="text-[11px] font-black text-white truncate">{stat.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Media Gallery */}
              {!loading && job && imageAttachments.length > 0 && (
                <div className="px-6 md:px-8 pb-8">
                  <div className="relative aspect-video rounded-3xl overflow-hidden bg-[#050505] border border-white/5 group shadow-inner">
                    <AnimatePresence mode="wait">
                      <motion.img 
                        key={selectedImage?.src}
                        src={selectedImage?.src} 
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full h-full object-contain" 
                        alt="" 
                      />
                    </AnimatePresence>
                    
                    {imageAttachments.length > 1 && (
                      <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setSelectedAttachment(i => (i - 1 + imageAttachments.length) % imageAttachments.length)}
                          className="w-12 h-12 bg-black/60 backdrop-blur-md rounded-2xl flex items-center justify-center text-white border border-white/10 hover:bg-blue-600 pointer-events-auto transition-all"
                        >
                          <ChevronLeft size={24} />
                        </button>
                        <button 
                          onClick={() => setSelectedAttachment(i => (i + 1) % imageAttachments.length)}
                          className="w-12 h-12 bg-black/60 backdrop-blur-md rounded-2xl flex items-center justify-center text-white border border-white/10 hover:bg-blue-600 pointer-events-auto transition-all"
                        >
                          <ChevronRight size={24} />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {imageAttachments.length > 1 && (
                    <div className="flex flex-wrap gap-3 mt-4">
                      {imageAttachments.map((a, idx) => (
                        <button
                          key={a.id || a.src}
                          onClick={() => setSelectedAttachment(idx)}
                          className={cn(
                            "relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all",
                            idx === selectedAttachment ? "border-blue-500 scale-105" : "border-transparent opacity-40 hover:opacity-100"
                          )}
                        >
                          <img src={a.src} className="w-full h-full object-cover" alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Description Card */}
            <div className="bg-[#0a0c14] border border-white/10 rounded-[2.5rem] p-6 md:p-8 shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-6 bg-blue-600 rounded-full" />
                <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">รายละเอียดโปรเจกต์</h2>
              </div>
              <div className="text-slate-300 text-base leading-relaxed whitespace-pre-wrap font-medium">
                {job?.description || 'No description provided.'}
              </div>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            {/* Client Profile Card */}
            <div className="bg-[#0a0c14] border border-white/10 rounded-[2.5rem] p-6 shadow-2xl text-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 blur-3xl rounded-full" />
              
              <div className="relative z-10">
                <div className="relative w-20 h-20 mx-auto mb-4">
                  <div className="absolute -inset-1.5 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full opacity-20 group-hover:opacity-40 blur transition-all" />
                  <Avatar 
                    src={client?.avatarPath} 
                    name={client?.name || client?.email} 
                    size={80} 
                    className="relative border-4 border-[#0a0c14] shadow-2xl ring-1 ring-white/5" 
                  />
                  <div className="absolute bottom-0.5 right-0.5 w-5 h-5 bg-emerald-500 border-4 border-[#0a0c14] rounded-full" />
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-black text-white tracking-tight leading-none mb-1.5 uppercase italic">{client?.name || client?.email || '-'}</h3>
                  <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{formatEmailShort(client?.email || '')}</div>
                </div>

                {session?.user?.id !== client?.id ? (
                  <div className="space-y-3">
                    <button
                      onClick={() => setShowApplyModal(true)}
                      disabled={!client?.id || creatingChat}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white h-12 rounded-xl flex items-center justify-center gap-2.5 text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                    >
                      <Zap size={16} />
                      <span>รับงานนี้ทันที</span>
                    </button>
                    
                    <button
                      onClick={() => handleChat(false)}
                      disabled={!client?.id || creatingChat}
                      className="w-full bg-white/5 hover:bg-white/10 text-white h-12 rounded-xl flex items-center justify-center gap-2.5 text-[11px] font-black uppercase tracking-widest transition-all border border-white/10 active:scale-95"
                    >
                      <MessageCircle size={16} />
                      <span>สอบถามเพิ่มเติม</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">
                      นี่คือโปรเจกต์ของคุณเอง
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => router.push(`/hire/edit/${jobId}`)}
                        className="h-12 bg-white/5 hover:bg-white/10 text-white rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all active:scale-95"
                      >
                        <Palette size={14} className="text-blue-400" />
                        แก้ไขโพสต์
                      </button>
                      <button
                        onClick={() => setShowDeleteModal(true)}
                        className="h-12 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest border border-red-500/20 transition-all active:scale-95"
                      >
                        <X size={14} />
                        ลบโพสต์
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Safety/Info Card */}
            <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-[2rem] flex items-start gap-3">
              <Info className="text-amber-500 shrink-0" size={18} />
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">ARTIST SAFETY</h4>
                <p className="text-[11px] font-medium text-amber-500/70 leading-relaxed">
                  กรุณาสนทนาผ่านระบบเท่านั้น เพื่อความปลอดภัยในทรัพย์สินของคุณ
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowApplyModal(false)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-xl bg-[#0a0c14] border border-white/10 rounded-[3rem] p-8 md:p-12 shadow-3xl overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 blur-[80px] -mr-24 -mt-24" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-3xl font-black text-white uppercase tracking-tighter italic">ยืนยันการรับงาน</h3>
                <button onClick={() => setShowApplyModal(false)} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-8">
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Project Mission</div>
                  <div className="text-xl font-black text-white">{job?.title}</div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">ทำไมคุณถึงเหมาะกับงานนี้?</label>
                  <textarea 
                    rows={6}
                    placeholder="ระบุประสบการณ์ หรือข้อความที่คุณต้องการแจ้งผู้ว่าจ้าง..."
                    value={applyNote}
                    onChange={(e) => setApplyNote(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all resize-none leading-relaxed"
                  />
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setShowApplyModal(false)} className="flex-1 h-14 rounded-2xl text-[12px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">ยกเลิก</button>
                  <button 
                    onClick={handleConfirmApply}
                    disabled={applying}
                    className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white h-14 rounded-2xl text-[12px] font-black uppercase tracking-widest shadow-lg shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {applying ? 'กำลังส่งข้อมูล...' : 'ยืนยันการรับงาน'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => !deleting && setShowDeleteModal(false)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md bg-[#0a0c14] border border-red-500/20 rounded-[2.5rem] p-8 md:p-10 shadow-3xl text-center"
          >
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
              <X size={40} className="text-red-500" />
            </div>
            
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4 italic">ยืนยันการลบโพสต์?</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              คุณแน่ใจใช่ไหมที่จะลบโพสต์งานนี้? <br />
              การดำเนินการนี้ไม่สามารถย้อนกลับได้ ข้อมูลทั้งหมดจะถูกลบถาวร
            </p>

            <div className="flex flex-col gap-3">
              <button 
                onClick={handleDeleteJob}
                disabled={deleting}
                className="w-full h-14 bg-red-600 hover:bg-red-500 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-red-600/20 active:scale-95 disabled:opacity-50"
              >
                {deleting ? 'กำลังลบ...' : 'ใช่, ฉันต้องการลบ'}
              </button>
              <button 
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="w-full h-14 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all border border-white/5 active:scale-95"
              >
                ยกเลิก
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
