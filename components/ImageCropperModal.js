'use client'

import React, { useState, useRef, useEffect } from 'react'
import ReactCrop, { centerCrop, makeAspectCrop, Crop, PixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, Maximize2, RotateCcw } from 'lucide-react'

export default function ImageCropperModal({ 
  imageSrc, 
  aspect = 1, 
  onCropComplete, 
  onClose,
  title = "ปรับแต่งรูปภาพ"
}) {
  const [crop, setCrop] = useState()
  const [completedCrop, setCompletedCrop] = useState()
  const imgRef = useRef(null)

  function onImageLoad(e) {
    const { width, height } = e.currentTarget
    
    // ตั้งค่าเริ่มต้นให้ Crop อยู่ตรงกลาง
    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        aspect,
        width,
        height
      ),
      width,
      height
    )

    setCrop(initialCrop)
  }

  async function handleConfirm() {
    if (!completedCrop || !imgRef.current) return

    const scaleX = imgRef.current.naturalWidth / imgRef.current.width
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height

    // ถ้าเป็น GIF เราจะไม่ใช้ Canvas เพื่อรักษา Animation
    if (imageSrc.startsWith('data:image/gif') || imageSrc.includes('.gif')) {
      // ส่งรูปต้นฉบับกลับไปพร้อมข้อมูลพิกัด เพื่อไปจัดการต่อที่ Server
      const response = await fetch(imageSrc)
      const blob = await response.blob()
      
      // ส่งข้อมูลพิกัด (X, Y, Width, Height) กลับไปด้วย
      onCropComplete(blob, {
        x: Math.round(completedCrop.x * scaleX),
        y: Math.round(completedCrop.y * scaleY),
        width: Math.round(completedCrop.width * scaleX),
        height: Math.round(completedCrop.height * scaleY)
      })
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = completedCrop.width
    canvas.height = completedCrop.height
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    ctx.drawImage(
      imgRef.current,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    )

    canvas.toBlob((blob) => {
      if (blob) {
        onCropComplete(blob)
      }
    }, 'image/webp', 0.9)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-[#0d1117] border border-white/10 rounded-[2.5rem] w-full max-w-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Maximize2 size={20} />
            </div>
            <h3 className="text-lg font-black text-white uppercase tracking-widest">{title}</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 flex flex-col items-center justify-center bg-slate-900/20">
          <div className="max-h-[60vh] overflow-auto rounded-2xl border border-white/5 bg-black/40 p-2">
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspect}
              className="max-w-full"
            >
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Crop preview"
                onLoad={onImageLoad}
                className="max-w-full max-h-[50vh] object-contain"
              />
            </ReactCrop>
          </div>
          
          <p className="mt-6 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
            ลากเพื่อปรับขอบเขตที่ต้องการแสดงผล
          </p>
        </div>

        <div className="p-6 border-t border-white/5 bg-slate-900/40 flex items-center justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 rounded-xl text-slate-400 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all"
          >
            ยกเลิก
          </button>
          <button 
            onClick={handleConfirm}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20"
          >
            <Check size={16} /> ตกลงและใช้รูปนี้
          </button>
        </div>
      </motion.div>
    </div>
  )
}
