'use client'

import { cn } from '../lib/utils'

export default function Avatar({ src, name, size = 40, className, status }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'
  
  const resolveSrc = (raw) => {
    if (!raw || typeof raw !== 'string') return null
    const normalized = raw.startsWith('http') ? raw : raw.startsWith('/') ? raw : `/${raw}`
    return `${normalized}?v=${encodeURIComponent(normalized.split('/').pop())}`
  }

  const avatarSrc = resolveSrc(src)

  return (
    <div 
      className={cn("relative flex-shrink-0 group", className)}
      style={{ width: size, height: size }}
    >
      <div className="w-full h-full rounded-full bg-[#0a0f1a] border border-cyan-500/20 overflow-hidden flex items-center justify-center relative transition-all duration-300 group-hover:scale-105 group-hover:border-cyan-500/50 shadow-[0_0_15px_rgba(0,210,255,0.1)]">
        {avatarSrc ? (
          <img 
            src={avatarSrc} 
            alt={name} 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none' }}
          />
        ) : (
          <span className="text-cyan-500/50 font-black text-xs tracking-tighter">{initials}</span>
        )}
      </div>
      
      {status && (
        <div className={cn(
          "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#050810] transition-all",
          status === 'ONLINE' && "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]",
          status === 'AWAY' && "bg-amber-500",
          status === 'BUSY' && "bg-rose-500"
        )} />
      )}
    </div>
  )
}
