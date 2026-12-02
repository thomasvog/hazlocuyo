import { useEffect, useRef } from 'react'
import animationData from '../Scene-1.json'

const themeColorVariables = {
  '0.604,0.655,0.71': '--mu',
  '1,1,1': '--tx',
  '1,0.769,0': '--ye',
  '0.149,0.196,0.247': '--pa',
}

function getThemeColor(variable) {
  const color = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  const match = /^#([\da-f]{6})$/i.exec(color)
  if (!match) throw new Error(`El color del tema ${variable} no es un hexadecimal válido`)

  return [0, 2, 4].map((index) => parseInt(match[1].slice(index, index + 2), 16) / 255)
}

function getThemedAnimation() {
  const themedAnimation = structuredClone(animationData)
  const themeColors = new Map(
    Object.entries(themeColorVariables).map(([sourceColor, variable]) => [sourceColor, getThemeColor(variable)]),
  )

  function recolor(value) {
    if (!value || typeof value !== 'object') return
    if (Array.isArray(value)) {
      value.forEach(recolor)
      return
    }

    if (value.c && Array.isArray(value.c.k) && value.c.k.slice(0, 3).every((channel) => typeof channel === 'number')) {
      const replacement = themeColors.get(value.c.k.slice(0, 3).join(','))
      if (replacement) value.c.k = [...replacement, ...value.c.k.slice(3)]
    }

    Object.values(value).forEach(recolor)
  }

  recolor(themedAnimation)
  return themedAnimation
}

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
        animationData: getThemedAnimation(),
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
    <div className="loading-screen" role="status" aria-live="polite" aria-busy="true" aria-label="Cargando">
      <div className="loading-screen-animation" ref={animationRef} aria-hidden="true" />
    </div>
  )
}
