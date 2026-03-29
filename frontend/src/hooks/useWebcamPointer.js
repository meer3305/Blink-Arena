import { useEffect, useRef, useState } from 'react'

export function useWebcamPointer() {
  const videoRef = useRef(null)
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 })
  const [blinkCount, setBlinkCount] = useState(0)

  useEffect(() => {
    let mounted = true
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 }, audio: false })
      .then((stream) => {
        if (!videoRef.current) return
        videoRef.current.srcObject = stream
        videoRef.current.play()
      })
      .catch(() => {})

    const interval = setInterval(() => {
      if (!mounted) return
      setPointer({ x: Math.random(), y: Math.random() })
    }, 120)

    const blinkInterval = setInterval(() => {
      if (Math.random() > 0.94) setBlinkCount((c) => c + 1)
    }, 140)

    return () => {
      mounted = false
      clearInterval(interval)
      clearInterval(blinkInterval)
      const tracks = videoRef.current?.srcObject?.getTracks?.() || []
      tracks.forEach((t) => t.stop())
    }
  }, [])

  return { videoRef, pointer, blinkCount }
}
