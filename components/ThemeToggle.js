'use client'

import * as React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../lib/utils'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return <div className="w-16 h-8" />

  const isDark = theme === 'dark'

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        "relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-500 p-1 shadow-inner",
        isDark 
          ? "bg-[#31323e] border border-[#60519b]/30" 
          : "bg-[#c8d8e1] border border-[#00adc1]/30"
      )}
      aria-label="Toggle Theme"
    >
      {/* Background Icons */}
      <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none opacity-40">
        <Sun size={14} className={cn("transition-colors", isDark ? "text-slate-500" : "text-[#00adc1]")} />
        <Moon size={14} className={cn("transition-colors", isDark ? "text-[#60519b]" : "text-slate-500")} />
      </div>

      {/* Sliding Knob */}
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className={cn(
          "relative z-10 flex h-7 w-7 items-center justify-center rounded-full shadow-lg transition-colors duration-500",
          isDark 
            ? "bg-[#60519b] translate-x-7" 
            : "bg-white translate-x-0"
        )}
      >
        <AnimatePresence mode="wait">
          {isDark ? (
            <motion.div
              key="moon"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 90 }}
              transition={{ duration: 0.2 }}
            >
              <Moon size={14} className="text-white fill-white" />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              initial={{ scale: 0, rotate: 90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: -90 }}
              transition={{ duration: 0.2 }}
            >
              <Sun size={14} className="text-[#00adc1] fill-[#00adc1]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </button>
  )
}
