'use client'

import { usePathname } from 'next/navigation'
import Nav from './Nav'

export default function LayoutShell({ children }) {
  const pathname = usePathname()
  const isAuth = pathname === '/auth'
  const isMessages = pathname === '/messages'

  if (isAuth) {
    return (
      <>
        <Nav />
        <main className="pt-24">{children}</main>
      </>
    )
  }

  return (
    <>
      <Nav />
      <main>{children}</main>
      {!isMessages && (
        <footer className="py-20 border-t border-border relative overflow-hidden transition-colors duration-500">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/5 pointer-events-none" />
          <div className="container relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex flex-col items-center md:items-start gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                    <img src="/images/logo.png" alt="" className="w-5 h-5 object-contain" />
                  </div>
                  <span className="text-xl font-black tracking-tighter text-foreground">ARTHIRE</span>
                </div>
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Premium Creative Marketplace</p>
              </div>
              
              <div className="flex flex-col items-center md:items-end gap-4">
                <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.5em]">
                  &copy; 2026 ARTHIRE PLATFORM. ALL RIGHTS RESERVED.
                </p>
                <div className="flex items-center gap-6">
                  {['Terms', 'Privacy', 'Support'].map(item => (
                    <a key={item} href="#" className="text-[10px] font-black text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">{item}</a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </footer>
      )}
    </>
  )
}
