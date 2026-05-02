'use client'

import { useEffect, useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useToast } from '../../components/ToastProvider'
import Avatar from '../../components/Avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils'
import ImageCropperModal from '../../components/ImageCropperModal'
import { 
  User, 
  Mail, 
  Phone, 
  UserSquare2, 
  MapPin, 
  Globe, 
  Lock, 
  Camera, 
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ChevronDown,
  Loader2,
  FileText,
  Zap,
  Save,
  Briefcase,
  Star,
  Palette,
  MessageCircle,
  Link2
} from 'lucide-react'

const sectionVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.5 }
  }
}

export default function EditProfilePage() {
  const { data: session, status: authStatus, update } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const sectionParam = searchParams.get('section')
  const artistSectionRef = useRef(null)
  const { showToast } = useToast()

  const MAX_SOCIAL = 4

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [status, setStatus] = useState('ONLINE')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [avatarPath, setAvatarPath] = useState('')
  const [avatarPosition, setAvatarPosition] = useState('center')
  const [bannerPath, setBannerPath] = useState('')
  const [bannerPosition, setBannerPosition] = useState('center')
  const [socialLinks, setSocialLinks] = useState([])
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [fakeProgress, setFakeProgress] = useState(0)
  const [showPasswordFields, setShowPasswordFields] = useState(false)
  const [uid, setUid] = useState('')
  const [bio, setBio] = useState('')
  const [isArtist, setIsArtist] = useState(false)
  const [artistCategory, setArtistCategory] = useState('')
  const [artistSkills, setArtistSkills] = useState('')
  const [artistExperience, setArtistExperience] = useState('')
  const [artistTitle, setArtistTitle] = useState('')
  const [artistDescription, setArtistDescription] = useState('')
  const [artistMinPrice, setArtistMinPrice] = useState('')
  const [artistRating, setArtistRating] = useState(5.0)
  const [artistPortfolios, setArtistPortfolios] = useState([])
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false)

  const [cropImage, setCropImage] = useState(null)
  const [cropType, setCropType] = useState(null) // 'avatar' | 'banner'
  const [isCropping, setIsCropping] = useState(false)

  const togglePasswordFields = () => {
    setError('')
    setSuccess('')
    setShowPasswordFields(!showPasswordFields)
  }

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/signin')
    }
  }, [authStatus, router])

  useEffect(() => {
    const load = async () => {
      setError('')
      setSuccess('')
      try {
        const res = await fetch('/api/profile')
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || 'โหลดข้อมูลไม่สำเร็จ')
        }
        const data = await res.json()
        const user = data.user
        setEmail(user.email || '')
        setStatus(user.status || 'ONLINE')
        setName(user.name || '')
        setFirstName(user.firstName || '')
        setLastName(user.lastName || '')
        setPhone(user.phone || '')
        setAddress(user.address || '')
        setAvatarPath(user.avatarPath || '')
        setAvatarPosition(user.avatarPosition || 'center')
        setBannerPath(user.bannerPath || '')
        setBannerPosition(user.bannerPosition || 'center')
        setUid(user.uid ? String(user.uid).padStart(9, '0') : '')
        setSocialLinks(Array.isArray(user.socialLinks) ? user.socialLinks : [])
        setBio(user.bio || '')
        setIsArtist(user.isArtist || false)
        setArtistCategory(user.artistCategory || '')
        setArtistSkills(user.artistSkills || '')
        setArtistExperience(user.artistExperience || '')
        setArtistTitle(user.artistTitle || '')
        setArtistDescription(user.artistDescription || '')
        setArtistMinPrice(user.artistMinPrice || '')
        setArtistRating(user.artistRating || 5.0)
        setArtistPortfolios(Array.isArray(user.artistPortfolios) ? user.artistPortfolios : [])
      } catch (e) {
        setError(e.message || 'เกิดข้อผิดพลาด')
      } finally {
        setLoading(false)
      }
    }
    if (authStatus === 'authenticated') load()
  }, [authStatus])

  useEffect(() => {
    if (!loading && sectionParam === 'artist') {
      setIsArtist(true)
      setTimeout(() => {
        artistSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 500)
    }
  }, [loading, sectionParam])

  const uploadFile = async (file, type) => {
    const isBanner = type === 'banner'
    const isPortfolio = type === 'portfolio'
    
    if (isBanner) setUploadingBanner(true)
    else if (isPortfolio) setUploadingPortfolio(true)
    else setUploading(true)
    
    setUploadProgress(0)
    setFakeProgress(0)
    setIsProcessing(false)

    try {
      const formData = new FormData()
      formData.append('file', file)
      
      let endpoint = '/api/upload-avatar'
      if (isBanner) endpoint = '/api/upload-banner'
      if (isPortfolio) endpoint = '/api/upload-portfolio'
      
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'อัปโหลดล้มเหลว')
      }

      const data = await res.json()
      const timestamp = Date.now()
      
      if (isBanner) {
        const newPath = `${data.bannerPath}?v=${timestamp}`
        setBannerPath(newPath)
        showToast('อัปโหลดแบนเนอร์สำเร็จ', { type: 'success' })
      } else if (isPortfolio) {
        setArtistPortfolios(prev => [...prev, data.portfolio])
        showToast('อัปโหลดผลงานสำเร็จ', { type: 'success' })
      } else {
        const newPath = `${data.avatarPath}?v=${timestamp}`
        setAvatarPath(newPath)
        showToast('อัปโหลดรูปโปรไฟล์สำเร็จ', { type: 'success' })
        if (session) {
          await update({ ...session, user: { ...session.user, image: newPath } })
        }
      }
    } catch (e) {
      showToast(e.message || 'อัปโหลดไม่สำเร็จ', { type: 'error' })
    } finally {
      setUploadingBanner(false)
      setUploadingPortfolio(false)
      setUploading(false)
      setUploadProgress(0)
      setFakeProgress(0)
      setIsProcessing(false)
    }
  }

  const removePortfolio = async (id) => {
    try {
      const res = await fetch(`/api/upload-portfolio?id=${id}`, {
        method: 'DELETE'
      })
      if (!res.ok) throw new Error('ลบไม่สำเร็จ')
      setArtistPortfolios(prev => prev.filter(p => p.id !== id))
      showToast('ลบผลงานสำเร็จ', { type: 'success' })
    } catch (e) {
      showToast(e.message, { type: 'error' })
    }
  }

  const onCropComplete = async (croppedImage) => {
    setIsCropping(false)
    setCropImage(null)

    const filename = cropType === 'avatar' ? 'avatar.webp' : 'banner.webp'
    const mimeType = croppedImage.type === 'image/gif' ? 'image/gif' : 'image/webp'
    const file = new File([croppedImage], filename, { type: mimeType })
    await uploadFile(file, cropType)
  }

  const addSocialLink = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (socialLinks.length < MAX_SOCIAL) {
      setSocialLinks(prev => [...prev, { type: 'link', url: '' }]);
    }
  }

  const removeSocialLink = (index) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index))
  }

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

  const updateSocialLink = (index, patch) => {
    setSocialLinks((prev) => {
      const newLinks = [...prev]
      const updatedItem = { ...newLinks[index], ...patch }
      
      // ตรวจจับ Icon อัตโนมัติจาก URL
      if (patch.url !== undefined) {
        const url = patch.url.toLowerCase()
        if (url.includes('facebook.com')) updatedItem.type = 'facebook'
        else if (url.includes('instagram.com')) updatedItem.type = 'instagram'
        else if (url.includes('twitter.com') || url.includes('x.com')) updatedItem.type = 'twitter'
        else if (url.includes('youtube.com') || url.includes('youtu.be')) updatedItem.type = 'youtube'
        else if (url.includes('github.com')) updatedItem.type = 'github'
        else if (url.includes('discord.gg') || url.includes('discord.com')) updatedItem.type = 'discord'
        else if (url.includes('line.me')) updatedItem.type = 'line'
        else if (url.includes('tiktok.com')) updatedItem.type = 'tiktok'
        else updatedItem.type = 'link'
      }
      
      newLinks[index] = updatedItem
      return newLinks
    })
  }

  const SocialIcon = ({ type }) => {
    const iconProps = { size: 20, className: "text-slate-400" };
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

    return <Link2 {...iconProps} />;
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (showPasswordFields) {
      if (!newPassword || !confirmPassword) {
        setError('กรุณากรอกรหัสผ่านใหม่และยืนยันรหัสผ่าน')
        return
      }
      if (newPassword !== confirmPassword) {
        setError('รหัสผ่านใหม่ไม่ตรงกัน')
        return
      }
    }

    setSaving(true)
    try {
      const validSocialLinks = socialLinks.filter(l => l.url && l.url.trim() !== '')
      const payload = {
        name, firstName, lastName, phone, address, 
        avatarPath, avatarPosition, bannerPath, bannerPosition, 
        socialLinks: validSocialLinks, bio, isArtist, artistCategory, 
        artistSkills, artistExperience, artistTitle, artistDescription, 
        artistMinPrice, artistRating, status
      }
      if (showPasswordFields) payload.password = newPassword

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'บันทึกไม่สำเร็จ')

      setSuccess('บันทึกโปรไฟล์สำเร็จ')
      showToast('บันทึกข้อมูลสำเร็จ', { type: 'success' })
      setNewPassword('')
      setConfirmPassword('')

      if (data.user) {
        const u = data.user
        setName(u.name || '')
        setFirstName(u.firstName || '')
        setLastName(u.lastName || '')
        setPhone(u.phone || '')
        setAddress(u.address || '')
        setAvatarPath(u.avatarPath || '')
        setBannerPath(u.bannerPath || '')
        setSocialLinks(Array.isArray(u.socialLinks) ? u.socialLinks : [])
        setBio(u.bio || '')
        setIsArtist(u.isArtist || false)
        setArtistCategory(u.artistCategory || '')
        setArtistSkills(u.artistSkills || '')
        setArtistExperience(u.artistExperience || '')
        setArtistTitle(u.artistTitle || '')
        setArtistDescription(u.artistDescription || '')
        setArtistMinPrice(u.artistMinPrice || '')
        setArtistRating(u.artistRating || 5.0)
      }
      await update({ name, avatarPath })

      // 🔥 เพิ่มการ Dispatch Event เพื่อให้ Nav และหน้าอื่นๆ อัปเดตสถานะทันที
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('profile:updated'))
      }

      setSuccess('บันทึกโปรไฟล์สำเร็จ')
    } catch (e) {
      setError(e.message || 'เกิดข้อผิดพลาด')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-950 pt-32 pb-20 relative overflow-hidden px-4 md:px-0">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.1),transparent_50%)]" />
      
      <div className="max-w-5xl mx-auto relative z-10">
        <form onSubmit={onSubmit} className="space-y-8">
          <motion.section initial="hidden" animate="visible" variants={sectionVariants} className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-xl">
            <div className="relative h-64 w-full bg-slate-800 group/banner">
              {bannerPath ? (
                <img src={bannerPath} className="w-full h-full object-cover" alt="Banner" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                  <ImageIcon className="text-slate-700" size={48} />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/banner:opacity-100 transition-opacity flex items-center justify-center">
                <button type="button" onClick={() => { setCropType('banner'); document.getElementById('banner-upload').click(); }} className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20 text-white font-black uppercase tracking-widest hover:bg-white/20 transition-all">
                  <Camera size={20} /> แก้ไขหน้าปก
                </button>
              </div>
              <input type="file" id="banner-upload" className="hidden" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onload = () => { setCropImage(reader.result); setCropType('banner'); setIsCropping(true); }
                  reader.readAsDataURL(file)
                }
              }} />
            </div>

            <div className="px-10 pb-10 relative">
              <div className="flex flex-col md:flex-row items-end gap-6 -mt-20 relative z-20">
                <div className="relative group/avatar">
                  <div className="absolute -inset-2 bg-blue-600 rounded-full blur opacity-20 group-hover/avatar:opacity-40 transition-opacity" />
                  <div className="relative">
                    <Avatar src={avatarPath} size={160} className="border-8 border-slate-900 shadow-2xl rounded-full" />
                    <button type="button" onClick={() => { setCropType('avatar'); document.getElementById('avatar-upload').click(); }} className="absolute bottom-2 right-2 p-3 bg-blue-600 rounded-2xl text-white shadow-xl hover:bg-blue-500 hover:scale-110 transition-all border-4 border-slate-900">
                      <Camera size={20} />
                    </button>
                  </div>
                  <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = () => { setCropImage(reader.result); setCropType('avatar'); setIsCropping(true); }
                      reader.readAsDataURL(file)
                    }
                  }} />
                </div>
                <div className="flex-1 pb-4 text-center md:text-left">
                  <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">{name || 'Your Name'}</h2>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">UID: {uid || '000000000'}</p>
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section initial="hidden" animate="visible" variants={sectionVariants} className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-xl">
            <h3 className="text-lg font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3 italic">
              <div className="p-2 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-400"><User size={20} /></div> ข้อมูลทั่วไป
            </h3>
            
            <div className="mb-8 p-6 rounded-[2rem] bg-white/5 border border-white/5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-4 block">สถานะการออนไลน์</label>
              <div className="flex flex-wrap gap-3">
                {[
                  { id: 'ONLINE', label: 'ออนไลน์', color: 'bg-emerald-500', shadow: 'shadow-emerald-500/50' },
                  { id: 'AWAY', label: 'ไม่อยู่', color: 'bg-amber-500', shadow: 'shadow-amber-500/50' },
                  { id: 'BUSY', label: 'ยุ่งอยู่', color: 'bg-rose-500', shadow: 'shadow-rose-500/50' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatus(item.id)}
                    className={cn(
                      "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all duration-300",
                      status === item.id 
                        ? "bg-blue-600/20 border-blue-500/50 text-white shadow-lg" 
                        : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10"
                    )}
                  >
                    <div className={cn("w-2 h-2 rounded-full", item.color, item.shadow, "shadow-[0_0_8px]")} />
                    <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ชื่อจริง</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">นามสกุล</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ชื่อที่แสดง</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">อีเมล</label>
                <input type="email" value={email} disabled className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 text-slate-500 font-bold outline-none cursor-not-allowed" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">เบอร์โทรศัพท์</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0xx-xxx-xxxx" className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" />
              </div>
            </div>
          </motion.section>

          <motion.section initial="hidden" animate="visible" variants={sectionVariants} className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-3 italic">
                <div className="p-2 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-400">
                  <Globe size={20} />
                </div> โซเชียลมีเดีย
              </h3>
              {socialLinks.length < MAX_SOCIAL && (
                <button 
                  type="button"
                  onClick={addSocialLink}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-400 text-[10px] font-black uppercase tracking-widest hover:bg-blue-600/20 transition-all"
                >
                  <Plus size={14} /> เพิ่มลิงก์
                </button>
              )}
            </div>

            <div className="space-y-4">
              {socialLinks.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-white/5 rounded-3xl">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest italic">ยังไม่มีข้อมูลโซเชียลมีเดีย</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {socialLinks.map((link, index) => (
                    <div key={index} className="group relative flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 focus-within:border-blue-500/50 transition-all">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden">
                        <SocialIcon type={link.type} />
                      </div>
                      <input 
                        type="url" 
                        value={link.url} 
                        onChange={(e) => updateSocialLink(index, { url: e.target.value })}
                        placeholder="วางลิงก์โซเชียลมีเดียของคุณที่นี่..."
                        className="flex-1 bg-transparent border-none outline-none text-white font-bold text-sm"
                      />
                      <button 
                        type="button"
                        onClick={() => removeSocialLink(index)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>

          <motion.section ref={artistSectionRef} initial="hidden" animate="visible" variants={sectionVariants} className={cn("bg-slate-900/40 backdrop-blur-3xl border rounded-[2.5rem] p-8 md:p-10 shadow-xl overflow-hidden relative transition-colors duration-500", isArtist ? "border-blue-500/30" : "border-white/10")}>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-400"><Zap size={20} /></div>
                <h3 className="text-lg font-black text-white uppercase tracking-widest">การตั้งค่าศิลปิน</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isArtist ? 'คุณคือศิลปิน' : 'ไม่ใช่ศิลปิน'}</span>
                <button type="button" onClick={() => setIsArtist(!isArtist)} className={cn("w-12 h-6 rounded-full transition-all relative", isArtist ? "bg-blue-600" : "bg-slate-700")}><div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", isArtist ? "left-7" : "left-1")} /></button>
              </div>
            </div>
            {isArtist && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">หัวเรื่องโปรโมทศิลปิน</label><input type="text" value={artistTitle} onChange={(e) => setArtistTitle(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" /></div>
                  <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ราคาเริ่มต้น (บาท)</label><input type="number" value={artistMinPrice} onChange={(e) => setArtistMinPrice(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" /></div>
                  <div className="space-y-2 md:col-span-2"><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">รายละเอียดบริการ</label><textarea rows={4} value={artistDescription} onChange={(e) => setArtistDescription(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none resize-none" /></div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center justify-between"><span>หมวดหมู่ศิลปิน</span><span className="text-[8px] opacity-50 italic lowercase">(ไม่บังคับระบุ)</span></label>
                    <input type="text" value={artistCategory} onChange={(e) => setArtistCategory(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center justify-between"><span>ความถนัด/ทักษะ</span><span className="text-[8px] opacity-50 italic lowercase">(ไม่บังคับระบุ)</span></label>
                    <input type="text" value={artistSkills} onChange={(e) => setArtistSkills(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-blue-500/50 focus:bg-white/10 text-white font-bold transition-all outline-none" />
                  </div>
                  
                  {/* Portfolio Upload Section */}
                  <div className="space-y-4 md:col-span-2 pt-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center justify-between">
                      <span>Benner</span>
                      <span className="text-[8px] opacity-50 italic lowercase">(JPG, PNG, WebP)</span>
                    </label>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {artistPortfolios.map((item) => (
                        <div key={item.id} className="group relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-white/5 shadow-lg">
                          <img src={item.path} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button 
                              type="button" 
                              onClick={() => removePortfolio(item.id)}
                              className="p-2.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/20 transition-all transform hover:scale-110"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {artistPortfolios.length === 0 && (
                        <label className="relative aspect-square rounded-2xl border-2 border-dashed border-white/10 bg-white/5 hover:bg-white/10 hover:border-blue-500/50 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 group/add-item">
                          {uploadingPortfolio ? (
                            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                          ) : (
                            <>
                              <div className="p-3 rounded-full bg-blue-500/10 text-blue-400 group-hover/add-item:scale-110 transition-transform">
                                <Plus size={20} />
                              </div>
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover/add-item:text-blue-400 transition-colors">เพิ่ม Benner</span>
                            </>
                          )}
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*" 
                            multiple={false}
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) uploadFile(file, 'portfolio')
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.section>

          <div className="flex items-center justify-end gap-4 pt-8">
            <button type="button" onClick={() => router.back()} className="px-8 py-4 rounded-2xl text-slate-400 font-black uppercase tracking-widest text-sm hover:text-white transition-all">ยกเลิก</button>
            <button type="submit" disabled={saving} className="flex items-center gap-3 px-10 py-4 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-600/20 hover:bg-blue-500 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save size={20} />} บันทึกทั้งหมด
            </button>
          </div>
        </form>
      </div>

      <AnimatePresence>
        {isCropping && (
          <ImageCropperModal 
            imageSrc={cropImage} 
            aspect={cropType === 'avatar' ? 1 : 16 / 5} 
            onClose={() => { setIsCropping(false); setCropImage(null); }} 
            onCropComplete={onCropComplete} 
          />
        )}
      </AnimatePresence>
    </div>
  )
}
