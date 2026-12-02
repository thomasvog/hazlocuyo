import { useEffect, useRef } from 'react'
import animationData from '../Scene-1.json'

export default function LoadingScreen() {
  const animationRef = useRef(null)

  useEffect(() => {
    let animation
    let active = true

    import('lottie-web').then(({ default: lottie }) => {
      if (!active) return

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      animation = lottie.loadAnimation({
        container: animationRef.current,
        renderer: 'svg',
        loop: !prefersReducedMotion,
        autoplay: !prefersReducedMotion,
        animationData,
      })
    }).catch((error) => {
      console.error('No se pudo cargar la animación de inicio:', error)
    })

    return () => {
      active = false
      animation?.destroy()
    }
  }, [])

  return (
    <div className="loading-screen" role="status" aria-live="polite" aria-busy="true">
      <div className="loading-screen-animation" ref={animationRef} aria-hidden="true" />
      <p>Cargando inspecciones…</p>
    </div>
  )
}
