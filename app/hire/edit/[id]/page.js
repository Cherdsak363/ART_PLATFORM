'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  Upload, 
  X, 
  Save, 
  Image as ImageIcon,
  AlertCircle,
  Loader2
} from 'lucide-react'
import { cn } from '../../../../lib/utils'

export default function EditJobPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const jobId = params?.id

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    style: '',
    budgetMin: '',
    budgetMax: '',
  })
  
  const [attachments, setAttachments] = useState([])
  const [existingAttachments, setExistingAttachments] = useState([])
  const [deletedAttachments, setDeletedAttachments] = useState([])
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin')
      return
    }

    if (jobId) {
      fetchJob()
    }
  }, [jobId, status])

  const fetchJob = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/jobs/${jobId}`)
      if (!res.ok) throw new Error('ไม่พบข้อมูลงาน')
      const data = await res.json()
      
      // Check ownership
      if (session?.user?.id !== data.clientId) {
        router.push(`/jobs/${jobId}`)
        return
      }

      setFormData({
        title: data.title || '',
        description: data.description || '',
        category: data.category || '',
        style: data.style || '',
        budgetMin: data.budgetMin || '',
        budgetMax: data.budgetMax || '',
      })
      
      setExistingAttachments(data.attachments || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || [])
    const imageFiles = files.filter((f) => f && f.type && f.type.startsWith('image/'))
    
    const totalCount = attachments.length + existingAttachments.length - deletedAttachments.length
    if (totalCount + imageFiles.length > 5) {
      alert('จำกัดรูปภาพทั้งหมดไม่เกิน 5 รูป')
      return
    }

    setAttachments(prev => [...prev, ...imageFiles])
    e.target.value = ''
  }

  const removeNewAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const removeExistingAttachment = (id) => {
    setDeletedAttachments(prev => [...prev, id])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      // 1. Update Job Details
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!res.ok) throw new Error('ไม่สามารถบันทึกข้อมูลได้')

      // 2. Delete Attachments
      if (deletedAttachments.length > 0) {
        await Promise.all(deletedAttachments.map(id => 
          fetch(`/api/jobs/${jobId}/attachments/${id}`, { method: 'DELETE' })
        ))
      }

      // 3. Upload New Attachments
      if (attachments.length > 0) {
        const uploadData = new FormData()
        attachments.forEach(file => uploadData.append('files', file))
        
        const uploadRes = await fetch(`/api/jobs/${jobId}/attachments`, {
          method: 'POST',
          body: uploadData
        })
        if (!uploadRes.ok) throw new Error('ไม่สามารถอัปโหลดรูปภาพใหม่ได้')
      }

      router.push(`/jobs/${jobId}`)
      router.refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <Loader2 className="text-blue-500 animate-spin" size={40} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 md:px-8">
      <div className="max-w-3xl mx-auto relative z-10">
        <button 
          onClick={() => router.back()}
          className="group flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-12 mt-12"
        >
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-500 transition-all">
            <ArrowLeft size={18} />
          </div>
          <span className="text-xs font-black uppercase tracking-widest">กลับ</span>
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0a0c14] border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] -mr-32 -mt-32" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-1.5 h-10 bg-blue-600 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.5)]" />
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter italic">แก้ไขโพสต์งาน</h1>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-sm">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Form Fields */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">ชื่อโปรเจกต์</label>
                  <input 
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500/50 transition-all"
                    placeholder="เช่น วาดรูปโปรไฟล์สไตล์อนิเมะ"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">รายละเอียดงาน</label>
                  <textarea 
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500/50 transition-all resize-none"
                    placeholder="อธิบายรายละเอียดงานที่ต้องการ..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">งบประมาณเริ่มต้น</label>
                    <input 
                      name="budgetMin"
                      type="number"
                      value={formData.budgetMin}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">งบประมาณสูงสุด</label>
                    <input 
                      name="budgetMax"
                      type="number"
                      value={formData.budgetMax}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">สไตล์งาน</label>
                    <input 
                      name="style"
                      value={formData.style}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500/50 transition-all"
                      placeholder="เช่น Anime, Realistic"
                    />
                  </div>
                </div>
              </div>

              {/* Attachments Section */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black text-blue-400 uppercase tracking-widest ml-1">รูปภาพประกอบ (สูงสุด 5 รูป)</label>
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[10px] font-black text-white/50 hover:text-blue-400 uppercase tracking-widest transition-colors flex items-center gap-2"
                  >
                    <Upload size={14} /> เพิ่มรูปภาพ
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {/* Existing Images */}
                  {existingAttachments.filter(a => !deletedAttachments.includes(a.id)).map((a) => (
                    <div key={a.id} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                      <img src={a.path.startsWith('/') ? a.path : `/${a.path}`} className="w-full h-full object-cover" alt="" />
                      <button 
                        type="button"
                        onClick={() => removeExistingAttachment(a.id)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}

                  {/* New Images */}
                  {attachments.map((file, idx) => (
                    <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-blue-500/30 group bg-blue-500/5">
                      <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt="" />
                      <button 
                        type="button"
                        onClick={() => removeNewAttachment(idx)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                      <div className="absolute bottom-0 inset-x-0 bg-blue-500 text-white text-[8px] font-black text-center py-1">NEW</div>
                    </div>
                  ))}

                  {/* Add Placeholder */}
                  {(attachments.length + existingAttachments.length - deletedAttachments.length) < 5 && (
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-2xl border-2 border-dashed border-white/5 hover:border-blue-500/30 hover:bg-white/5 transition-all flex flex-col items-center justify-center gap-2 text-slate-600 hover:text-blue-400"
                    >
                      <ImageIcon size={24} />
                      <span className="text-[8px] font-black uppercase">Add Photo</span>
                    </button>
                  )}
                </div>
                
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-8 flex flex-col sm:flex-row gap-4">
                <button 
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 h-16 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-all border border-transparent hover:border-white/5"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white h-16 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                >
                  {saving ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      กำลังบันทึก...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      บันทึกการเปลี่ยนแปลง
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
