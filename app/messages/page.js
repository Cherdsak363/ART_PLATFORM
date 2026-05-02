'use client'

import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import EmojiPicker from 'emoji-picker-react'
import Avatar from '../../components/Avatar'
import { 
  Search, 
  MoreVertical, 
  Send, 
  Plus, 
  Paperclip, 
  Image as ImageIcon, 
  X, 
  User, 
  Shield, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Pencil,
  MessageCircle, 
  Zap,
  Clock,
  Check,
  CheckCheck,
  Circle,
  FileText,
  Info,
  Maximize2,
  Bell,
  Search as SearchIcon,
  Smile,
  LogOut,
  Phone,
  Video,
  Pin
} from 'lucide-react'
import { useSession } from 'next-auth/react'
import { cn } from '../../lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { th } from 'date-fns/locale'

export default function MessagesPage() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialConvId = searchParams.get('c')

  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(initialConvId || '')
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [meId, setMeId] = useState('')
  const [unreadIds, setUnreadIds] = useState(new Set())
  const [loadingConversations, setLoadingConversations] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previewUrls, setPreviewUrls] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showDetails, setShowDetails] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const [nickname, setNickname] = useState('')
  const [isRenaming, setIsRenaming] = useState(false)
  
  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const lastCursorRef = useRef(null)
  const pollTimerRef = useRef(null)
  const threadRef = useRef(null)

  const filteredConversations = useMemo(() => {
    return conversations.filter(c => {
      const name = (c.otherUser?.name || c.otherUser?.email || '').toLowerCase()
      return name.includes(searchQuery.toLowerCase())
    })
  }, [conversations, searchQuery])

  const activeConversation = useMemo(() => {
    return conversations.find(c => c.id === activeId)
  }, [conversations, activeId])

  useEffect(() => {
    if (session?.user?.id) {
      setMeId(session.user.id)
      loadConversations()
    }
  }, [session])

  useEffect(() => {
    if (initialConvId) setActiveId(initialConvId)
  }, [initialConvId])

  const loadConversations = async () => {
    try {
      const res = await fetch('/api/conversations')
      if (res.ok) {
        const data = await res.json()
        setConversations(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingConversations(false)
    }
  }

  const loadInitialMessages = async (convId) => {
    setLoadingMessages(true)
    try {
      const res = await fetch(`/api/conversations/${convId}/messages`)
      if (res.ok) {
        const data = await res.json()
        const messagesData = Array.isArray(data) ? data : (data.messages || [])
        setMessages(messagesData)
        if (messagesData.length > 0) {
          lastCursorRef.current = messagesData[messagesData.length - 1].createdAt
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingMessages(false)
      scrollToBottom()
    }
  }

  const pollNewMessages = async (convId) => {
    if (!convId || !lastCursorRef.current) return
    try {
      const res = await fetch(`/api/conversations/${convId}/messages?cursor=${lastCursorRef.current}`)
      if (res.ok) {
        const data = await res.json()
        const newMessages = Array.isArray(data) ? data : (data.messages || [])
        if (newMessages.length > 0) {
          setMessages(prev => [...prev, ...newMessages])
          lastCursorRef.current = newMessages[newMessages.length - 1].createdAt
          scrollToBottom()
        }
      }
    } catch (err) {
      console.error('Polling error:', err)
    }
  }

  useEffect(() => {
    if (!activeId) return
    setUnreadIds(prev => {
      if (prev.has(activeId)) {
        const next = new Set(prev)
        next.delete(activeId)
        return next
      }
      return prev
    })
    
    if (activeConversation) {
      const blocked = activeConversation.blocks?.some(b => b.blockerId === meId)
      setIsBlocked(!!blocked)
      const nick = activeConversation.nicknames?.find(n => n.userId === meId && n.targetUserId === activeConversation.otherUser?.id)
      setNickname(nick?.nickname || '')
    }

    let stopped = false
    lastCursorRef.current = null
    setMessages([])

    const start = async () => {
      try {
        await loadInitialMessages(activeId)
      } catch {}
      if (stopped) return
      if (pollTimerRef.current) clearInterval(pollTimerRef.current)
      pollTimerRef.current = setInterval(() => {
        if (!stopped) pollNewMessages(activeId)
      }, 1500)
    }
    start()

    return () => {
      stopped = true
      if (pollTimerRef.current) clearInterval(pollTimerRef.current)
    }
  }, [activeId, activeConversation, meId])

  const scrollToBottom = () => {
    setTimeout(() => {
      if (threadRef.current) {
        threadRef.current.scrollTop = threadRef.current.scrollHeight
      }
    }, 100)
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if ((!draft.trim() && selectedFiles.length === 0) || !activeId || sending) return
    
    setSending(true)
    try {
      let res;
      
      if (selectedFiles.length > 0) {
        // Use attachments endpoint for files (it also creates the message if body is provided)
        const formData = new FormData()
        formData.append('body', draft.trim())
        selectedFiles.forEach(f => formData.append('files', f))
        
        res = await fetch(`/api/conversations/${activeId}/messages/attachments`, {
          method: 'POST',
          body: formData,
        })
      } else {
        // Use standard JSON endpoint for text-only messages
        const messageData = {
          body: draft.trim()
        }

        res = await fetch(`/api/conversations/${activeId}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(messageData),
        })
      }

      if (res.ok) {
        setDraft('')
        setSelectedFiles([])
        setPreviewUrls([])
        pollNewMessages(activeId)
        loadConversations()
      } else {
        const errorData = await res.json().catch(() => ({}))
        if (errorData.code === 'INFECTED_FILES') {
          alert('พบไฟล์ที่มีความเสี่ยง! ระบบไม่สามารถส่งไฟล์เหล่านี้ได้')
        } else {
          alert(errorData.error || 'เกิดข้อผิดพลาดในการส่งข้อความ')
        }
      }
    } catch (error) {
      console.error(error)
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setSending(false)
    }
  }

  const handleFileClick = (type = 'all') => {
    if (type === 'image') {
      imageInputRef.current?.click()
    } else {
      fileInputRef.current?.click()
    }
  }

  const onEmojiClick = (emojiObject) => {
    setDraft(prev => prev + emojiObject.emoji)
  }

  const handleCall = (type) => {
    alert(`${type === 'video' ? 'Video Call' : 'Voice Call'} กำลังถูกพัฒนาและจะพร้อมใช้งานเร็วๆ นี้`)
  }

  const handleBlock = async () => {
    if (!activeId || !activeConversation?.otherUser?.id) return
    const targetUserId = activeConversation.otherUser.id
    const action = isBlocked ? 'เลิกบล็อก' : 'บล็อก'
    
    if (!confirm(`คุณแน่ใจหรือไม่ว่าต้องการ${action}ผู้ใช้นี้?`)) return

    try {
      const res = await fetch(`/api/conversations/${activeId}/block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId }),
      })
      if (res.ok) {
        const data = await res.json()
        setIsBlocked(data.blocked)
        alert(`${action}สำเร็จแล้ว`)
      }
    } catch (error) {
      console.error('Block error:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleReport = async () => {
    if (!activeId || !activeConversation?.otherUser?.id) return
    const targetUserId = activeConversation.otherUser.id
    const reason = prompt('กรุณาระบุเหตุผลในการรายงานผู้ใช้นี้:')
    if (!reason) return

    try {
      const res = await fetch(`/api/conversations/${activeId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId, reason }),
      })
      if (res.ok) {
        alert('ส่งรายงานเรียบร้อยแล้ว ทีมงานจะตรวจสอบข้อมูลโดยเร็วที่สุด')
      }
    } catch (error) {
      console.error('Report error:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleSetNickname = async () => {
    if (!activeId || !activeConversation?.otherUser?.id) return
    const targetUserId = activeConversation.otherUser.id
    const newNickname = prompt('ตั้งชื่อเล่นสำหรับผู้ใช้นี้ (ทิ้งว่างไว้เพื่อใช้ชื่อเดิม):', nickname)
    if (newNickname === null) return

    try {
      const res = await fetch(`/api/conversations/${activeId}/nickname`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId, nickname: newNickname }),
      })
      if (res.ok) {
        setNickname(newNickname)
        loadConversations()
        alert('เปลี่ยนชื่อเล่นสำเร็จแล้ว')
      }
    } catch (error) {
      console.error('Nickname error:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleDeleteConversation = async () => {
    if (!activeId) return
    if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบการสนทนานี้? ข้อความทั้งหมดจะถูกลบและไม่สามารถกู้คืนได้')) return

    try {
      const res = await fetch(`/api/conversations/${activeId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setActiveId('')
        loadConversations()
        setShowMoreMenu(false)
      } else {
        alert('ไม่สามารถลบการสนทนาได้')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('เกิดข้อผิดพลาดในการลบการสนทนา')
    }
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setSelectedFiles(prev => [...prev, ...files].slice(0, 5))
    }
    e.target.value = ''
  }

  const formatTime = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="fixed inset-0 bg-background pt-36 pb-6 flex overflow-hidden transition-colors duration-500">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(circle_at_50%_0%,var(--primary-glow),transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none" />

      <div className="flex-1 flex max-w-[1920px] mx-auto w-full relative z-10 overflow-hidden px-4 md:px-6 gap-6">
        
        <motion.aside 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "w-full md:w-[400px] border border-border bg-bg-card backdrop-blur-3xl flex flex-col z-20 transition-all rounded-[2.5rem] overflow-hidden shadow-2xl",
            activeId && "hidden md:flex"
          )}
        >
          <div className="p-8 pb-6 flex flex-col gap-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                  <Zap size={22} className="text-white fill-white" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-foreground uppercase tracking-tighter leading-none italic">ข้อความ</h1>
                  <span className="text-[10px] font-black text-primary/80 uppercase tracking-widest mt-1 block">แชทแบบเรียลไทม์</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="w-10 h-10 rounded-xl bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
                  <Bell size={18} />
                </button>
                <button className="w-10 h-10 rounded-xl bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="relative group px-8 pb-8">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl blur-xl group-focus-within:opacity-100 opacity-0 transition-opacity" />
              <SearchIcon className="absolute left-12 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="ค้นหาการสนทนา..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-bg-secondary/50 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/30 transition-all relative z-10"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 space-y-2 no-scrollbar pb-10">
            {loadingConversations ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-5 rounded-3xl animate-pulse">
                  <div className="w-14 h-14 rounded-2xl bg-bg-secondary/50" />
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-bg-secondary/50 rounded w-1/3" />
                    <div className="h-3 bg-bg-secondary/50 rounded w-2/3" />
                  </div>
                </div>
              ))
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 opacity-30 grayscale text-center px-8">
                <MessageCircle size={48} className="mb-4 text-muted-foreground" />
                <p className="text-sm font-black uppercase tracking-widest italic text-muted-foreground">ไม่มีข้อความ</p>
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isActive = c.id === activeId
                const otherUser = c.otherUser || {}
                const lastMsg = c.lastMessage
                const unread = unreadIds.has(c.id)
                const nick = c.nicknames?.find(n => n.userId === meId && n.targetUserId === otherUser.id)
                
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      "w-full flex items-center gap-4 p-5 rounded-3xl transition-all relative group overflow-hidden border",
                      isActive 
                        ? "bg-primary/10 border-primary/30" 
                        : "border-transparent hover:bg-bg-secondary/50 hover:border-border/50"
                    )}
                  >
                    {isActive && (
                      <motion.div layoutId="active-indicator" className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-primary rounded-r-full" />
                    )}
                    
                    <div className="relative">
                      <div className={cn(
                        "absolute -inset-1 bg-gradient-to-tr from-primary to-primary/60 rounded-2xl blur-sm opacity-0 group-hover:opacity-40 transition-opacity",
                        isActive && "opacity-40"
                      )} />
                      <Avatar 
                        src={otherUser.avatarPath} 
                        size={56} 
                        className={cn("relative rounded-2xl border-2 shadow-2xl transition-all duration-500 group-hover:scale-105", isActive ? "border-primary" : "border-border")} 
                      />
                      <div className={cn(
                        "absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-4 border-bg-card shadow-lg",
                        otherUser.status === 'ONLINE' ? "bg-emerald-500 shadow-emerald-500/50" : 
                        otherUser.status === 'AWAY' ? "bg-amber-500 shadow-amber-500/50" : "bg-slate-500 shadow-slate-500/50"
                      )} />
                    </div>

                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={cn(
                          "font-black text-[15px] uppercase tracking-tighter truncate transition-colors leading-none",
                          isActive ? "text-primary" : "text-foreground"
                        )}>
                          {nick?.nickname || otherUser.name || 'Anonymous'}
                        </span>
                        {lastMsg && (
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                            {formatTime(lastMsg.createdAt)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <p className={cn(
                          "text-xs truncate leading-tight",
                          isActive ? "text-foreground/80" : "text-muted-foreground",
                          unread && "text-primary font-black"
                        )}>
                          {lastMsg ? lastMsg.body : 'เริ่มการสนทนา...'}
                        </p>
                        {unread && (
                          <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_12px_var(--primary-glow)] animate-pulse flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </motion.aside>

        <main className={cn(
          "flex-1 flex flex-col bg-bg-card backdrop-blur-3xl border border-border rounded-[2.5rem] relative overflow-hidden shadow-2xl transition-colors duration-500",
          !activeId && "hidden md:flex items-center justify-center"
        )}>
          {activeId ? (
            <>
              <div className="px-8 py-5 border-b border-border flex items-center justify-between backdrop-blur-xl bg-background/80 sticky top-0 z-30 transition-colors duration-500">
                <div className="flex items-center gap-5">
                  <button 
                    onClick={() => setActiveId('')}
                    className="md:hidden w-10 h-10 rounded-xl bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="relative group cursor-pointer" onClick={() => setShowDetails(!showDetails)}>
                    <div className="absolute -inset-1 bg-gradient-to-tr from-primary to-primary/60 rounded-2xl blur-sm opacity-0 group-hover:opacity-40 transition-opacity" />
                    <Avatar src={activeConversation?.otherUser?.avatarPath} size={48} className="relative rounded-2xl border border-border" />
                    <div className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-background",
                      activeConversation?.otherUser?.status === 'ONLINE' ? "bg-emerald-500" : "bg-slate-600"
                    )} />
                  </div>
                  <div className="cursor-pointer" onClick={() => setShowDetails(!showDetails)}>
                    <h2 className="text-lg font-black text-foreground uppercase tracking-tighter leading-none italic group-hover:text-primary transition-colors">
                      {nickname || activeConversation?.otherUser?.name || 'Loading profile...'}
                    </h2>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        activeConversation?.otherUser?.status === 'ONLINE' ? "bg-emerald-500" : "bg-slate-600"
                      )} />
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                        {activeConversation?.otherUser?.status === 'ONLINE' ? 'กำลังออนไลน์' : 'ออฟไลน์'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button onClick={() => handleCall('voice')} className="w-12 h-12 rounded-2xl bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-bg-secondary transition-all active:scale-90"><Phone size={20} /></button>
                  <button onClick={() => handleCall('video')} className="w-12 h-12 rounded-2xl bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-bg-secondary transition-all active:scale-90"><Video size={20} /></button>
                  <div className="w-px h-8 bg-border/50 mx-2" />
                  <button 
                    onClick={() => setShowDetails(!showDetails)}
                    className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90",
                      showDetails ? "bg-primary text-white shadow-xl shadow-primary/30" : "bg-bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Info size={20} />
                  </button>
                  <div className="relative">
                    <button onClick={() => setShowMoreMenu(!showMoreMenu)} className={cn("w-12 h-12 rounded-2xl bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-bg-secondary transition-all active:scale-90", showMoreMenu && "bg-bg-secondary/50 text-foreground")}>
                      <MoreVertical size={20} />
                    </button>
                    <AnimatePresence>
                      {showMoreMenu && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setShowMoreMenu(false)} />
                          <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }} className="absolute right-0 mt-2 w-56 bg-bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden transition-colors duration-500">
                            <div className="p-2">
                              <button onClick={() => { setShowDetails(true); setShowMoreMenu(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-foreground/80 hover:bg-bg-secondary hover:text-foreground rounded-xl transition-all">
                                <User size={18} className="text-primary" /> ดูข้อมูลโปรไฟล์
                              </button>
                              <div className="h-px bg-border my-1" />
                              <button onClick={handleDeleteConversation} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all">
                                <Trash2 size={18} /> ลบการสนทนา
                              </button>
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div ref={threadRef} className="flex-1 overflow-y-auto px-8 space-y-12 no-scrollbar scroll-smooth pt-10 pb-20 bg-gradient-to-b from-transparent via-background/20 to-background transition-colors duration-500">
                {loadingMessages ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest animate-pulse">กำลังโหลดข้อความ...</p>
                  </div>
                ) : (
                  <>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center py-16 gap-8 text-center border-b border-border mx-10">
                      <div className="relative group">
                        <div className="absolute -inset-2 bg-gradient-to-tr from-primary to-primary/60 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
                        <Avatar src={activeConversation?.otherUser?.avatarPath} size={120} className="relative rounded-[2.5rem] border-4 border-border shadow-[0_0_50px_rgba(0,0,0,0.1)] dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-background rounded-2xl border border-border flex items-center justify-center shadow-2xl transition-colors duration-500">
                          <CheckCheck size={20} className="text-primary" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-3xl font-black text-foreground uppercase tracking-tighter italic leading-none">{nickname || activeConversation?.otherUser?.name}</h3>
                        <p className="text-xs text-primary/60 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3">
                          <Circle size={8} className="fill-primary/40 border-none" /> การสนทนาปลอดภัย <Circle size={8} className="fill-primary/40 border-none" />
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <span className="px-4 py-1.5 bg-bg-secondary rounded-full border border-border text-[9px] font-black text-muted-foreground uppercase tracking-widest tracking-[0.2em]">Platform Verified</span>
                      </div>
                    </motion.div>

                    <div className="space-y-10">
                      {messages.map((m, i) => {
                        const isMe = m.senderId === meId
                        return (
                          <motion.div initial={{ opacity: 0, x: isMe ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} key={m.id} className={cn("flex items-end gap-4", isMe ? "flex-row-reverse" : "flex-row")}>
                            {!isMe && <Avatar src={m.sender?.avatarPath} size={40} className="rounded-xl border border-border mb-1" />}
                            <div className={cn("flex flex-col gap-2 relative", isMe ? "items-end" : "items-start", "max-w-[75%] md:max-w-[60%]")}>
                              <div className={cn("relative group p-5 text-sm leading-relaxed shadow-2xl transition-all duration-300", isMe ? "bg-primary backdrop-blur-md text-white rounded-[2rem] rounded-tr-lg border border-primary/30" : "bg-bg-secondary backdrop-blur-md text-foreground border border-border rounded-[2rem] rounded-tl-lg")}>
                                {m.body}
                                {m.attachments?.length > 0 && (
                                  <div className="mt-4 grid grid-cols-1 gap-3 min-w-[200px]">
                                    {m.attachments.map((at) => (
                                      <div key={at.id} className="rounded-2xl overflow-hidden border border-border shadow-2xl bg-black/10 dark:bg-black/40 group/at">
                                        {at.mimeType?.startsWith('image/') ? (
                                          <div className="relative overflow-hidden"><img src={at.path} alt="" className="w-full h-auto group-hover/at:scale-105 transition-transform duration-500" /></div>
                                        ) : (
                                          <div className="flex items-center gap-4 p-4"><div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><FileText size={24} /></div><div className="flex-1 min-w-0"><p className="text-xs font-black text-foreground truncate">{at.filename}</p><p className="text-[10px] text-muted-foreground mt-0.5">{(at.size / 1024).toFixed(1)} KB</p></div><a href={at.path} download className="w-10 h-10 bg-bg-secondary rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-primary transition-all"><Maximize2 size={16} /></a></div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2 px-2">
                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{formatTime(m.createdAt)}</span>
                                {isMe && (m.readAt ? <CheckCheck size={12} className="text-primary" /> : <Check size={12} className="text-muted-foreground" />)}
                              </div>
                            </div>
                          </motion.div>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>

              <div className="p-8 bg-gradient-to-t from-background to-transparent relative z-20 transition-colors duration-500">
                <AnimatePresence>
                  {selectedFiles.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="mb-6 flex flex-wrap gap-4 p-6 bg-bg-card backdrop-blur-3xl border border-border rounded-3xl transition-colors duration-500">
                      {selectedFiles.map((f, i) => (
                        <div key={i} className="relative w-24 h-24 group">
                          {f.type.startsWith('image/') ? (
                            <img src={URL.createObjectURL(f)} className="w-full h-full object-cover rounded-2xl border border-border" alt="" />
                          ) : (
                            <div className="w-full h-full bg-bg-secondary rounded-2xl border border-border flex flex-col items-center justify-center gap-2 p-2"><FileText size={24} className="text-primary" /><p className="text-[8px] font-black text-foreground text-center line-clamp-2">{f.name}</p></div>
                          )}
                          <button onClick={() => setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 w-7 h-7 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-90 transition-all z-10"><X size={14} /></button>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative group">
                  <div className="absolute -inset-2 bg-gradient-to-tr from-primary/20 via-primary/20 to-primary/20 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
                  <form onSubmit={handleSend} className="relative flex items-center gap-4 bg-bg-card backdrop-blur-3xl border border-border rounded-[2.5rem] p-3 pl-6 pr-3 shadow-3xl transition-colors duration-500">
                    <div className="flex items-center gap-2 pr-2 border-r border-border">
                      <button type="button" onClick={() => handleFileClick('all')} className="w-12 h-12 rounded-2xl hover:bg-bg-secondary text-muted-foreground hover:text-primary transition-all active:scale-90 flex items-center justify-center"><Paperclip size={22} /></button>
                      <button type="button" onClick={() => handleFileClick('image')} className="w-12 h-12 rounded-2xl hover:bg-bg-secondary/50 text-muted-foreground hover:text-primary transition-all active:scale-90 flex items-center justify-center"><ImageIcon size={22} /></button>
                      <div className="relative">
                        <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={cn("w-12 h-12 rounded-2xl hover:bg-bg-secondary/50 text-muted-foreground transition-all active:scale-90 flex items-center justify-center", showEmojiPicker ? "text-primary bg-bg-secondary" : "hover:text-primary")}><Smile size={22} /></button>
                        <AnimatePresence>{showEmojiPicker && <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.9 }} className="absolute bottom-full mb-4 left-0 z-50"><div className="relative"><div className="absolute inset-0 bg-primary/10 blur-2xl rounded-3xl" /><EmojiPicker onEmojiClick={onEmojiClick} theme={theme === 'dark' ? 'dark' : 'light'} searchDisabled skinTonesDisabled width={320} height={400} /></div></motion.div>}</AnimatePresence>
                      </div>
                    </div>
                    <input 
                      type="text" 
                      value={draft} 
                      onChange={(e) => { setDraft(e.target.value); if (showEmojiPicker) setShowEmojiPicker(false); }} 
                      onFocus={() => setShowEmojiPicker(false)} 
                      placeholder="พิมพ์ข้อความที่นี่..." 
                      className="flex-1 bg-transparent border-none py-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none" 
                    />
                    <button 
                      type="submit" 
                      disabled={(!draft.trim() && selectedFiles.length === 0) || sending} 
                      className="w-14 h-14 bg-primary rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-primary/20 hover:brightness-110 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed group overflow-hidden"
                    >
                      {sending ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Send size={22} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" accept="*/*" />
                    <input type="file" ref={imageInputRef} onChange={handleFileChange} multiple className="hidden" accept="image/*" />
                  </form>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-10">
              <div className="relative group">
                <div className="absolute -inset-8 bg-primary/10 rounded-full blur-[60px] animate-pulse" />
                <div className="relative w-32 h-32 bg-bg-secondary/50 rounded-[2.5rem] flex items-center justify-center border border-border shadow-2xl transition-all duration-700 group-hover:scale-110 group-hover:rotate-6">
                  <MessageCircle size={64} className="text-primary opacity-40 group-hover:opacity-100 transition-all duration-500" />
                </div>
              </div>
              <div className="text-center space-y-3 relative z-10">
                <h3 className="text-3xl font-black text-foreground uppercase tracking-tighter italic">เลือกการสนทนา</h3>
                <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px] opacity-60">เพื่อเริ่มพูดคุยกับเหล่าศิลปิน</p>
              </div>
            </div>
          )}
        </main>

        <AnimatePresence>
          {showDetails && activeId && (
            <motion.aside initial={{ opacity: 0, x: 50, width: 0 }} animate={{ opacity: 1, x: 0, width: 320 }} exit={{ opacity: 0, x: 50, width: 0 }} className="hidden lg:flex flex-col bg-bg-card/80 backdrop-blur-3xl border-l border-border overflow-hidden sticky top-0 h-full transition-colors duration-500">
              <div className="p-8 border-b border-border bg-gradient-to-b from-primary/[0.03] to-transparent">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] italic flex items-center gap-2">
                    <Pin size={12} className="text-primary" /> ข้อมูลการติดต่อ
                  </h3>
                  <button onClick={() => setShowDetails(false)} className="w-8 h-8 rounded-lg hover:bg-bg-secondary text-muted-foreground hover:text-foreground transition-all"><X size={16} /></button>
                </div>
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="relative group">
                    <div className="absolute -inset-1.5 bg-gradient-to-br from-primary to-primary/60 rounded-[2rem] blur opacity-40 group-hover:opacity-60 transition-opacity" />
                    <Avatar src={activeConversation?.otherUser?.avatarPath} size={100} className="relative rounded-[2rem] border-[4px] border-background shadow-2xl group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-xl border-4 border-background shadow-lg" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-black text-foreground uppercase tracking-tighter italic">{nickname || activeConversation?.otherUser?.name}</h2>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-[9px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20">{activeConversation?.otherUser?.status || 'Active Member'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
                <div className="space-y-4">
                  <h4 className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest flex items-center gap-2"><User size={12} className="text-primary" /> ข้อมูลโปรไฟล์</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="p-4 rounded-2xl bg-bg-secondary/20 border border-border flex items-center justify-between group hover:bg-bg-secondary/40 transition-all">
                      <div className="space-y-0.5"><span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">UID</span><p className="text-xs text-foreground font-bold tracking-tight">{activeConversation?.otherUser?.uid || 'Unknown'}</p></div>
                      <button onClick={handleSetNickname} className="w-8 h-8 rounded-lg bg-bg-secondary flex items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 transition-all hover:text-primary"><Pencil size={14} /></button>
                    </div>
                    {nickname && (
                      <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-between group">
                        <div className="space-y-0.5"><span className="text-[8px] font-black text-primary uppercase tracking-widest">ชื่อเรียก</span><p className="text-sm text-foreground font-bold tracking-tight">{nickname}</p></div>
                        <button onClick={() => handleSetNickname('')} className="w-8 h-8 rounded-lg bg-bg-secondary flex items-center justify-center text-muted-foreground hover:text-rose-500 transition-all"><X size={14} /></button>
                      </div>
                    )}
                    <div className="p-4 rounded-2xl bg-bg-secondary/20 border border-border flex items-center justify-between group hover:bg-bg-secondary/40 transition-all">
                      <div className="space-y-0.5"><span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">สมาชิกตั้งแต่</span><p className="text-xs text-foreground font-bold tracking-tight">{activeConversation?.otherUser?.createdAt ? new Date(activeConversation.otherUser.createdAt).toLocaleDateString('th-TH', { month: 'short', year: 'numeric' }) : 'ม.ค. 2024'}</p></div>
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><Clock size={14} /></div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-8 border-t border-border">
                  <h4 className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest flex items-center gap-2"><Shield size={12} className="text-rose-500" /> ระบบป้องกัน</h4>
                  <div className="grid grid-cols-1 gap-2">
                    <button onClick={handleBlock} className={cn("w-full p-4 rounded-xl bg-bg-secondary/20 border border-border text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-between", isBlocked ? "text-rose-500 bg-rose-500/10 border-rose-500/30" : "text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30")}>{isBlocked ? 'เลิกบล็อก' : 'บล็อกผู้ใช้'} <Trash2 size={14} /></button>
                    <button onClick={handleReport} className="w-full p-4 rounded-xl bg-bg-secondary/20 border border-border text-[9px] font-black text-muted-foreground uppercase tracking-widest hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30 transition-all flex items-center justify-between">รายงานผู้ใช้ <Shield size={14} /></button>
                    <button onClick={() => router.push(`/profile/${activeConversation?.otherUser?.id}?tab=history`)} className="w-full p-4 rounded-xl bg-bg-secondary/20 border border-border text-[9px] font-black text-muted-foreground uppercase tracking-widest hover:bg-primary hover:text-white transition-all flex items-center justify-center">ประวัติการทำงาน <ChevronRight size={14} /></button>
                  </div>
                </div>
              </div>

              <div className="p-8 border-t border-border bg-bg-secondary/10">
                <button onClick={() => router.push(`/profile/${activeConversation?.otherUser?.id}`)} className="w-full py-4 rounded-2xl bg-primary text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-primary/20 hover:brightness-110 hover:scale-[1.02] active:scale-95 transition-all">ดูโปรไฟล์</button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
