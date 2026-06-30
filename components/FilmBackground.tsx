'use client'

import { useEffect, useRef } from 'react'

const images = [
  '../models/model1.jpg',
  '../models/model3.png',
  '../models/model4.png',
  '../models/mota.png',
  '../models/nini.png',
  '../models/zh1_img.png',
  '../models/zh2_img.png',
  '../models/zh3_img.jpg',
  '../models/model5.png',
]

export default function FilmBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const loadedImages: HTMLImageElement[] = []
    let loadedCount = 0

    images.forEach((src) => {
      const img = new Image()
      img.src = src
      img.onload = () => {
        loadedCount++
        loadedImages.push(img)
      }
    })

    const frameWidth = 160
    const frameHeight = 120
    const frameGap = 20
    const scrollSpeed = 25
    const angle = 18
    const angleRad = (angle * Math.PI) / 180

    let startTime = Date.now()
    let prevActiveIndex = -1
    let fadeProgress = 1

    const drawProjector = (ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(scale, scale)

      ctx.fillStyle = '#1a1a1a'
      ctx.fillRect(0, 0, 100, 120)

      ctx.beginPath()
      ctx.arc(50, 50, 30, 0, Math.PI * 2)
      ctx.fillStyle = '#2a2a2a'
      ctx.fill()
      ctx.strokeStyle = '#3a3a3a'
      ctx.lineWidth = 3
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(50, 50, 15, 0, Math.PI * 2)
      ctx.fillStyle = '#3a3a3a'
      ctx.fill()

      const gradient = ctx.createLinearGradient(50, 50, -100, 0)
      gradient.addColorStop(0, 'rgba(255, 255, 200, 0.3)')
      gradient.addColorStop(1, 'rgba(255, 255, 200, 0)')
      ctx.beginPath()
      ctx.moveTo(20, 40)
      ctx.lineTo(-150, 0)
      ctx.lineTo(-150, 100)
      ctx.lineTo(20, 60)
      ctx.closePath()
      ctx.fillStyle = gradient
      ctx.fill()

      ctx.beginPath()
      ctx.arc(20, 25, 15, 0, Math.PI * 2)
      ctx.fillStyle = '#2a2a2a'
      ctx.fill()
      ctx.strokeStyle = '#3a3a3a'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(80, 25, 15, 0, Math.PI * 2)
      ctx.fillStyle = '#2a2a2a'
      ctx.fill()
      ctx.strokeStyle = '#3a3a3a'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.fillStyle = '#2a2a2a'
      ctx.fillRect(35, 110, 30, 10)

      ctx.restore()
    }

    const drawFilmFrame = (ctx: CanvasRenderingContext2D, x: number, y: number, img?: HTMLImageElement, isActive: boolean = false, opacity: number = 1) => {
      ctx.save()
      ctx.globalAlpha = opacity

      ctx.fillStyle = '#0a0a0a'
      ctx.fillRect(x, y, frameWidth, frameHeight)

      ctx.strokeStyle = isActive ? '#3a3a3a' : '#1a1a1a'
      ctx.lineWidth = isActive ? 3 : 2
      ctx.strokeRect(x, y, frameWidth, frameHeight)

      if (img) {
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(x + 6, y + 6, frameWidth - 12, frameHeight - 12, 6)
        ctx.clip()

        const scale = Math.min((frameWidth - 12) / img.width, (frameHeight - 12) / img.height)
        const imgWidth = img.width * scale
        const imgHeight = img.height * scale
        const imgX = x + 6 + (frameWidth - 12 - imgWidth) / 2
        const imgY = y + 6 + (frameHeight - 12 - imgHeight) / 2

        ctx.drawImage(img, imgX, imgY, imgWidth, imgHeight)
        ctx.restore()
      } else {
        ctx.fillStyle = '#111'
        ctx.fillRect(x + 6, y + 6, frameWidth - 12, frameHeight - 12)
      }

      ctx.fillStyle = '#0f0f0f'
      for (let j = 0; j < 4; j++) {
        const holeX = x + 10 + j * (frameWidth - 20) / 3
        ctx.beginPath()
        ctx.arc(holeX, y + 3, 2.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(holeX, y + frameHeight - 3, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = '#0f0f0f'
      for (let j = 0; j < 4; j++) {
        const holeY = y + 10 + j * (frameHeight - 20) / 3
        ctx.beginPath()
        ctx.arc(x + 3, holeY, 2.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(x + frameWidth - 3, holeY, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()
    }

    const drawLargeImageWithFade = (ctx: CanvasRenderingContext2D, currentImg: HTMLImageElement, prevImg: HTMLImageElement | undefined, fadeProgress: number) => {
      const displayWidth = canvas.width * 0.55
      const displayHeight = canvas.height * 0.7
      const displayX = (canvas.width * 0.5 - displayWidth) / 2
      const displayY = (canvas.height - displayHeight) / 2

      ctx.save()

      if (prevImg && fadeProgress < 1) {
        ctx.globalAlpha = 1 - fadeProgress
        const scale = Math.min(displayWidth / prevImg.width, displayHeight / prevImg.height)
        const imgWidth = prevImg.width * scale
        const imgHeight = prevImg.height * scale
        const imgX = displayX + (displayWidth - imgWidth) / 2
        const imgY = displayY + (displayHeight - imgHeight) / 2
        ctx.drawImage(prevImg, imgX, imgY, imgWidth, imgHeight)
      }

      ctx.globalAlpha = fadeProgress
      const scale = Math.min(displayWidth / currentImg.width, displayHeight / currentImg.height)
      const imgWidth = currentImg.width * scale
      const imgHeight = currentImg.height * scale
      const imgX = displayX + (displayWidth - imgWidth) / 2
      const imgY = displayY + (displayHeight - imgHeight) / 2

      ctx.drawImage(currentImg, imgX, imgY, imgWidth, imgHeight)
      ctx.restore()
    }

    const animate = () => {
      const currentTime = Date.now()

      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const totalOffset = ((currentTime - startTime) / 1000) * scrollSpeed
      const frameSize = frameHeight + frameGap

      if (loadedImages.length > 0) {
        const activeIndex = Math.floor(totalOffset / frameSize) % loadedImages.length

        if (activeIndex !== prevActiveIndex) {
          fadeProgress = 0
          prevActiveIndex = activeIndex
        }

        if (fadeProgress < 1) {
          fadeProgress += 0.02
          if (fadeProgress > 1) fadeProgress = 1
        }

        const prevImg = prevActiveIndex >= 0 ? loadedImages[prevActiveIndex] : undefined
        drawLargeImageWithFade(ctx, loadedImages[activeIndex], prevImg, fadeProgress)

        ctx.save()
        ctx.translate(canvas.width * 0.7, canvas.height / 2)
        ctx.rotate(angleRad)

        const centerY = 0
        const visibleFrames = 7
        const halfVisible = Math.floor(visibleFrames / 2)

        for (let i = -halfVisible; i <= halfVisible; i++) {
          const localOffset = (totalOffset % frameSize) / frameSize
          const frameY = centerY + i * frameSize - localOffset * frameSize
          const imgIndex = (activeIndex + i + loadedImages.length) % loadedImages.length
          const isActive = imgIndex === activeIndex

          const distanceFromCenter = Math.abs(i)
          const opacity = Math.max(0.3, 1 - distanceFromCenter * 0.15)

          drawFilmFrame(ctx, 0, frameY, loadedImages[imgIndex], isActive, opacity)

          if (isActive) {
            ctx.save()
            ctx.strokeStyle = 'rgba(255, 255, 200, 0.8)'
            ctx.lineWidth = 3
            ctx.setLineDash([6, 3])
            ctx.strokeRect(-8, frameY - 8, frameWidth + 16, frameHeight + 16)
            ctx.restore()
          }
        }

        ctx.restore()
      }

      const projectorScale = Math.min(canvas.width, canvas.height) / 500
      drawProjector(
        ctx,
        canvas.width - 120 * projectorScale,
        canvas.height - 150 * projectorScale,
        projectorScale
      )

      animationRef.current = requestAnimationFrame(animate)
    }

    const startAnimation = () => {
      if (loadedCount >= images.length) {
        animate()
      } else {
        requestAnimationFrame(startAnimation)
      }
    }

    startAnimation()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
      }}
    />
  )
}