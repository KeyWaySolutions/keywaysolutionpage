"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import { KWS_LOGO_PATH } from "@/components/icons/KWSLogo"
import { Services } from "@/components/services"

const KWSLogo3DCanvas = dynamic(
  () => import("@/components/ui/KWSLogo3DCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-14 px-8">
        <svg
          viewBox="0 0 635 204"
          className="h-auto w-[84vw] max-w-[700px] drop-shadow-[0_22px_32px_rgba(11,37,69,0.22)]"
        >
          <defs>
            <linearGradient
              id="kwsLoadingGrad"
              x1="0"
              y1="102"
              x2="635"
              y2="102"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#0A3D7A" />
              <stop offset="50%" stopColor="#008280" />
              <stop offset="100%" stopColor="#00C282" />
            </linearGradient>
          </defs>
          <path
            d={KWS_LOGO_PATH}
            fillRule="evenodd"
            clipRule="evenodd"
            fill="url(#kwsLoadingGrad)"
          />
        </svg>
      </div>
    ),
  }
)

const HORIZON_Y = 500
const GRID_COLS = [120, 320, 520, 720, 920, 1120, 1320]
const FLOOR_LINES = [
  { x1: 720, x2: 720 },
  { x1: 520, x2: 240 },
  { x1: 920, x2: 1200 },
  { x1: 320, x2: -220 },
  { x1: 1120, x2: 1660 },
  { x1: 120, x2: -680 },
  { x1: 1320, x2: 2120 },
]
const FLOOR_HORIZONTALS = [518, 544, 580, 630, 698, 788, 898]
const CROSS_Y_MAIN = 300
const CROSS_Y_SUB_TOP = 180
const CROSS_Y_SUB_MID = 400
const SUB_CROSS_X = [220, 420, 620, 820, 1020, 1220]
const RULER_TICKS = Array.from({ length: 25 }, (_, i) => i)

export function Hero() {
  const portalRef = useRef<HTMLDivElement>(null)
  const heroSpanRef = useRef<HTMLDivElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const touchRef = useRef({
    targetX: 0,
    targetY: 0,
    gyroX: 0,
    gyroY: 0,
    spark: 0,
  })
  const touchStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  })
  const isSnappingRef = useRef(false)
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [isVisible, setIsVisible] = useState(true)
  const [isPortalOpen, setIsPortalOpen] = useState(false)

  // Riel del portal Hero -> #proceso (misma altura 195vh/210vh: 100% intacta la velocidad y el Navbar)
  const { scrollYProgress } = useScroll({
    target: heroSpanRef,
    offset: ["start start", "end end"],
  })

  // Tramo de salida (+35vh extra en sticky + llegada de #soluciones por encima) para retroceso 3D claro
  const { scrollYProgress: exitProgress } = useScroll({
    target: heroSpanRef,
    offset: ["end end", "end 15%"],
  })

  // 0.00 -> 0.12 (Despeje rápido): eslogan, botón, haz de luz y grilla blanca desaparecen antes de que el logo crezca
  const uiOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const uiTranslateY = useTransform(scrollYProgress, [0, 0.12], [0, 18])
  const gridOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const beamOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])

  // 0.20 -> 0.90 (Portal expansivo alineado a 50% 44%; estrictamente 0% antes de 0.20 sin residuos)
  const processClipPath = useTransform(scrollYProgress, (p) => {
    if (p <= 0.2) return "circle(0% at 50% 44%)"
    const t = Math.min(Math.max((p - 0.2) / 0.7, 0), 1)
    const radius = Math.pow(t, 1.45) * 150
    return `circle(${radius.toFixed(2)}% at 50% 44%)`
  })

  // Opacity estrictamente 0 hasta progress >= 0.22 para eliminar cualquier punto gris/oscuro residual
  const portalLayerOpacity = useTransform(scrollYProgress, [0, 0.22, 0.3], [0, 0, 1])

  // Profundidad de entrada (0.20 -> 0.90: scale 0.72 -> 1, opacity 0 -> 1)
  // + retroceso 3D claramente perceptible al bajar hacia #soluciones:
  // scale: 1 -> 0.84, opacity: 1 -> 0.12, y: 0 -> 50px, filter: blur(0px) -> blur(4px)
  const processEnterScale = useTransform(
    scrollYProgress,
    [0.2, 0.9],
    prefersReducedMotion ? [1, 1] : [0.72, 1]
  )
  const processEnterOpacity = useTransform(scrollYProgress, [0.22, 0.76], [0, 1])

  const processScale = useTransform(
    [processEnterScale, exitProgress],
    ([enterScale, exit]: number[]) => {
      if (prefersReducedMotion) return 1
      const exitT = Math.min(Math.max(exit, 0), 1)
      return enterScale * (1 - exitT * 0.16)
    }
  )
  const processOpacity = useTransform(
    [processEnterOpacity, exitProgress],
    ([enterOp, exit]: number[]) => {
      if (prefersReducedMotion) return enterOp
      const exitT = Math.min(Math.max(exit, 0), 1)
      return enterOp * (1 - exitT * 0.88)
    }
  )
  const processExitY = useTransform(
    exitProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 50]
  )
  const processExitFilter = useTransform(exitProgress, (exit) => {
    if (prefersReducedMotion || exit <= 0.01) return "blur(0px)"
    const px = Math.min(Math.max(exit, 0), 1) * 4
    return `blur(${px.toFixed(2)}px)`
  })

  // Alternar pointer-events únicamente al cruzar progress = 0.88 (cero re-renders continuos)
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const open = v >= 0.88
    setIsPortalOpen((prev) => (prev === open ? prev : open))
  })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      mouseRef.current.x = (e.clientX / w) * 2 - 1
      mouseRef.current.y = (e.clientY / h) * 2 - 1
    }

    const handleMouseLeave = () => {
      mouseRef.current.x = 0
      mouseRef.current.y = 0
    }

    // Micro-parallax sutil con inclinación del dispositivo si el navegador lo soporta sin pedir permisos intrusivos
    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (window.innerWidth >= 768) return
      if (typeof e.gamma !== "number" || typeof e.beta !== "number") return
      const normGamma = Math.min(Math.max(e.gamma / 28, -1), 1)
      const normBeta = Math.min(Math.max((e.beta - 45) / 35, -1), 1)
      touchRef.current.gyroX = normGamma * 0.35
      touchRef.current.gyroY = normBeta * 0.22
    }

    const canListenOrientation =
      typeof window !== "undefined" &&
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (
        DeviceOrientationEvent as unknown as { requestPermission?: unknown }
      ).requestPermission !== "function"

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    document.addEventListener("mouseleave", handleMouseLeave)
    if (canListenOrientation) {
      window.addEventListener("deviceorientation", handleDeviceOrientation, {
        passive: true,
      })
    }

    const el = portalRef.current
    let observer: IntersectionObserver | null = null
    if (el) {
      observer = new IntersectionObserver(
        (entries) => {
          setIsVisible(entries[0]?.isIntersecting ?? true)
        },
        { threshold: 0.01 }
      )
      observer.observe(el)
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseleave", handleMouseLeave)
      if (canListenOrientation) {
        window.removeEventListener("deviceorientation", handleDeviceOrientation)
      }
      observer?.disconnect()
    }
  }, [])

  // Magnetic Auto-Snap y navegación controlada con requestAnimationFrame (~1100ms, easeInOutQuart)
  useEffect(() => {
    let lastScrollY = window.scrollY
    let direction: "down" | "up" = "down"
    let debounceTimer: ReturnType<typeof setTimeout> | null = null
    let animRafId: number | null = null

    const easeInOutQuart = (t: number) =>
      t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2

    const getTransitionEndY = () => {
      const spanEl = heroSpanRef.current
      if (spanEl) {
        return Math.max(
          Math.round(spanEl.offsetTop + spanEl.offsetHeight - window.innerHeight),
          1
        )
      }
      return Math.max(window.innerHeight, 1)
    }

    const cancelSnap = () => {
      isSnappingRef.current = false
      if (debounceTimer) {
        clearTimeout(debounceTimer)
        debounceTimer = null
      }
      if (animRafId !== null) {
        cancelAnimationFrame(animRafId)
        animRafId = null
      }
    }

    const animateScrollTo = (targetY: number, durationMs = 1100) => {
      cancelSnap()

      const startY = window.scrollY
      const deltaY = targetY - startY
      if (Math.abs(deltaY) <= 2) return

      if (prefersReducedMotion) {
        window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior })
        return
      }

      isSnappingRef.current = true
      const startTime = performance.now()

      const step = (now: number) => {
        if (!isSnappingRef.current) return

        const elapsed = now - startTime
        const t = Math.min(elapsed / durationMs, 1)
        const eased = easeInOutQuart(t)
        const nextY = startY + deltaY * eased

        // behavior: "instant" evita conflictos con scroll-smooth global y asegura 60fps sedosos
        window.scrollTo({ top: nextY, behavior: "instant" as ScrollBehavior })
        lastScrollY = nextY

        if (t < 1) {
          animRafId = requestAnimationFrame(step)
        } else {
          animRafId = null
          isSnappingRef.current = false
        }
      }

      animRafId = requestAnimationFrame(step)
    }

    const handleScroll = () => {
      if (isSnappingRef.current) return

      const currentY = window.scrollY
      const delta = currentY - lastScrollY
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? "down" : "up"
      }
      lastScrollY = currentY

      if (debounceTimer) clearTimeout(debounceTimer)

      const transitionEndY = getTransitionEndY()

      // Nunca interferir cuando el usuario ya está navegando en #proceso o más abajo, ni en top = 0
      if (currentY <= 10 || currentY >= transitionEndY - 10) {
        return
      }

      debounceTimer = setTimeout(() => {
        if (isSnappingRef.current) return
        const y = window.scrollY
        const endY = getTransitionEndY()

        if (y <= 10 || y >= endY - 10) return

        const progress = y / endY
        if (direction === "down" && progress >= 0.12) {
          animateScrollTo(endY, 1100)
        } else if (direction === "up" && progress <= 0.88) {
          animateScrollTo(0, 1100)
        } else {
          animateScrollTo(progress >= 0.5 ? endY : 0, 1050)
        }
      }, 200)
    }

    // Interceptar clics en enlaces #proceso o #top cuando cruzan el portal para animar el zoom con suavidad
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href="#proceso"], a[href="#top"]') as HTMLAnchorElement | null
      if (!anchor) return

      const href = anchor.getAttribute("href")
      const endY = getTransitionEndY()
      const currentY = window.scrollY

      if (href === "#proceso" && currentY < endY) {
        event.preventDefault()
        window.history.pushState(null, "", "#proceso")
        animateScrollTo(endY, 1100)
      } else if (href === "#top" && currentY > 10) {
        event.preventDefault()
        window.history.pushState(null, "", "#top")
        animateScrollTo(0, 1100)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("wheel", cancelSnap, { passive: true })
    window.addEventListener("touchstart", cancelSnap, { passive: true })
    window.addEventListener("hashchange", cancelSnap)
    document.addEventListener("click", handleAnchorClick)

    return () => {
      cancelSnap()
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("wheel", cancelSnap)
      window.removeEventListener("touchstart", cancelSnap)
      window.removeEventListener("hashchange", cancelSnap)
      document.removeEventListener("click", handleAnchorClick)
    }
  }, [prefersReducedMotion])

  return (
    <div
      ref={portalRef}
      className="relative h-[230vh] bg-[#06080d] md:h-[245vh]"
    >
      {/* Span exacto del portal Hero -> #proceso (195vh/210vh) que conserva intacto el timing del Hero y el Navbar */}
      <div
        id="inicio"
        ref={heroSpanRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[195vh] md:h-[210vh]"
      />

      {/* Ancla #proceso posicionada exactamente en progress = 1 del portal (135vh desde abajo = 110vh desktop / 95vh mobile) */}
      <div
        id="proceso"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[135vh] h-px"
      />

      {/* Único escenario fijado a la pantalla con Hero (z-10) y #proceso revelado desde la cerradura (z-20) */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* =================================================================
            CAPA BASE (z-10): Hero Light Mode + Grilla + Logo 3D KWS + CTA
           ================================================================= */}
        <div
          className={`absolute inset-0 z-10 overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FCFDFF] to-[#F4F7FA] text-slate-900 ${
            isPortalOpen ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {/* 1. Grilla arquitectónica blanca en perspectiva (0.00 -> 0.20) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: gridOpacity }}
            className="pointer-events-none absolute inset-0 z-0"
          >
            <div className="absolute left-1/2 top-[44%] h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.95)_0%,rgba(241,245,249,0.45)_52%,transparent_76%)]" />

            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="wallLineGrad" x1="0" y1="0" x2="0" y2="500" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="rgba(15, 23, 42, 0.025)" />
                  <stop offset="55%" stopColor="rgba(15, 23, 42, 0.055)" />
                  <stop offset="100%" stopColor="rgba(15, 23, 42, 0.065)" />
                </linearGradient>
                <linearGradient id="floorLineGrad" x1="0" y1="500" x2="0" y2="900" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="rgba(15, 23, 42, 0.075)" />
                  <stop offset="50%" stopColor="rgba(15, 23, 42, 0.088)" />
                  <stop offset="100%" stopColor="rgba(15, 23, 42, 0.04)" />
                </linearGradient>
                <linearGradient id="horizonFade" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="rgba(15, 23, 42, 0.02)" />
                  <stop offset="18%" stopColor="rgba(15, 23, 42, 0.075)" />
                  <stop offset="50%" stopColor="rgba(15, 23, 42, 0.095)" />
                  <stop offset="82%" stopColor="rgba(15, 23, 42, 0.075)" />
                  <stop offset="100%" stopColor="rgba(15, 23, 42, 0.02)" />
                </linearGradient>
              </defs>

              <g stroke="url(#wallLineGrad)" strokeWidth="1">
                {GRID_COLS.map((x) => (
                  <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={HORIZON_Y} />
                ))}
                <line x1={0} y1={100} x2={1440} y2={100} />
                <line x1={0} y1={CROSS_Y_MAIN} x2={1440} y2={CROSS_Y_MAIN} />
              </g>

              <line
                x1={0}
                y1={HORIZON_Y}
                x2={1440}
                y2={HORIZON_Y}
                stroke="url(#horizonFade)"
                strokeWidth="1"
              />

              <g stroke="url(#floorLineGrad)" strokeWidth="1">
                {FLOOR_LINES.map((line, i) => (
                  <line
                    key={`fl-${i}`}
                    x1={line.x1}
                    y1={HORIZON_Y}
                    x2={line.x2}
                    y2={900}
                  />
                ))}
                {FLOOR_HORIZONTALS.map((y) => (
                  <line key={`fh-${y}`} x1={0} y1={y} x2={1440} y2={y} />
                ))}
              </g>

              <g stroke="rgba(15, 23, 42, 0.24)" strokeWidth="1.15" strokeLinecap="round">
                {GRID_COLS.map((x) => (
                  <g key={`cx-${x}`}>
                    <line x1={x - 7} y1={CROSS_Y_MAIN} x2={x + 7} y2={CROSS_Y_MAIN} />
                    <line x1={x} y1={CROSS_Y_MAIN - 7} x2={x} y2={CROSS_Y_MAIN + 7} />
                  </g>
                ))}
              </g>

              <g stroke="rgba(15, 23, 42, 0.13)" strokeWidth="1" strokeLinecap="round">
                {SUB_CROSS_X.map((x) => (
                  <g key={`scx-top-${x}`}>
                    <line x1={x - 5} y1={CROSS_Y_SUB_TOP} x2={x + 5} y2={CROSS_Y_SUB_TOP} />
                    <line x1={x} y1={CROSS_Y_SUB_TOP - 5} x2={x} y2={CROSS_Y_SUB_TOP + 5} />
                  </g>
                ))}
                {[220, 1220].map((x) => (
                  <g key={`scx-mid-${x}`}>
                    <line x1={x - 5} y1={CROSS_Y_SUB_MID} x2={x + 5} y2={CROSS_Y_SUB_MID} />
                    <line x1={x} y1={CROSS_Y_SUB_MID - 5} x2={x} y2={CROSS_Y_SUB_MID + 5} />
                  </g>
                ))}
                {[120, 1320].map((x) => (
                  <g key={`scx-bot-${x}`}>
                    <line x1={x - 7} y1={788} x2={x + 7} y2={788} />
                    <line x1={x} y1={788 - 7} x2={x} y2={788 + 7} />
                  </g>
                ))}
              </g>
            </svg>

            {/* Marcas de regla vertical en ambos laterales */}
            <div className="hidden sm:flex absolute left-4 md:left-7 top-1/2 -translate-y-1/2 flex-col items-start gap-1.5 opacity-75">
              {RULER_TICKS.map((tick) => {
                const isMajor = tick % 5 === 0
                return (
                  <span
                    key={`rl-${tick}`}
                    className={
                      isMajor
                        ? "block h-px w-3.5 bg-slate-900/20"
                        : "block h-px w-2 bg-slate-900/10"
                    }
                  />
                )
              })}
            </div>

            <div className="hidden sm:flex absolute right-4 md:right-7 top-1/2 -translate-y-1/2 flex-col items-end gap-1.5 opacity-75">
              {RULER_TICKS.map((tick) => {
                const isMajor = tick % 5 === 0
                return (
                  <span
                    key={`rr-${tick}`}
                    className={
                      isMajor
                        ? "block h-px w-3.5 bg-slate-900/20"
                        : "block h-px w-2 bg-slate-900/10"
                    }
                  />
                )
              })}
            </div>
          </motion.div>

          {/* 2. Sutil haz de luz esmeralda detrás del calado de la cerradura (0.00 -> 0.20) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: beamOpacity }}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          >
            <div className="mt-16 h-[220px] w-[280px] sm:h-[260px] sm:w-[340px] rounded-full bg-[radial-gradient(ellipse_55%_75%_at_50%_28%,rgba(0,229,155,0.34)_0%,rgba(0,176,116,0.16)_45%,transparent_78%)] blur-[26px]" />
          </motion.div>

          {/* 3. Escena 3D a pantalla completa (touch-pan-y en mobile para arrastrar/tocar el cristal sin trabar scroll vertical) */}
          <div
            className="absolute inset-0 z-20 touch-pan-y"
            onTouchStart={(e) => {
              if (e.touches.length !== 1) return
              const touch = e.touches[0]
              touchStartRef.current = {
                x: touch.clientX,
                y: touch.clientY,
                active: true,
              }
              const w = window.innerWidth || 390
              const h = window.innerHeight || 800
              const tapNormX = ((touch.clientX / w) * 2 - 1) * 0.55
              const tapNormY = ((touch.clientY / h) * 2 - 1) * 0.35
              touchRef.current.targetX = tapNormX
              touchRef.current.targetY = tapNormY
              touchRef.current.spark = 1
            }}
            onTouchMove={(e) => {
              if (!touchStartRef.current.active || e.touches.length !== 1) return
              const touch = e.touches[0]
              const dx = touch.clientX - touchStartRef.current.x
              const dy = touch.clientY - touchStartRef.current.y
              // Solo inclinar activamente en swipe horizontal para no interferir con scroll vertical
              if (Math.abs(dx) >= Math.abs(dy) * 0.65) {
                const span = Math.max((window.innerWidth || 390) * 0.42, 120)
                touchRef.current.targetX = Math.min(Math.max(dx / span, -1.35), 1.35)
                touchRef.current.targetY = Math.min(Math.max(dy / span, -0.5), 0.5)
                touchRef.current.spark = Math.max(touchRef.current.spark, 0.55)
              }
            }}
            onTouchEnd={() => {
              touchStartRef.current.active = false
              touchRef.current.targetX = 0
              touchRef.current.targetY = 0
            }}
            onTouchCancel={() => {
              touchStartRef.current.active = false
              touchRef.current.targetX = 0
              touchRef.current.targetY = 0
            }}
          >
            <KWSLogo3DCanvas
              mouseRef={mouseRef}
              touchRef={touchRef}
              scrollProgress={scrollYProgress}
              reducedMotion={prefersReducedMotion}
              isVisible={isVisible && !isPortalOpen}
            />
          </div>

          {/* 4. Eslogan y CTA único (0.00 -> 0.20) */}
          <motion.div
            style={{ opacity: uiOpacity, y: uiTranslateY }}
            className="pointer-events-none absolute inset-x-0 bottom-[11vh] sm:bottom-[12vh] md:bottom-[13vh] z-30 mx-auto flex max-w-4xl flex-col items-center px-5 text-center"
          >
            <h1 className="text-2xl md:text-3xl font-medium tracking-tight text-[#0B2545]">
              El camino a tu solución.
            </h1>

            <div className="pointer-events-auto mt-5 sm:mt-6 flex items-center justify-center">
              <a
                href="#contacto"
                className="group relative inline-flex items-center justify-center rounded-full bg-[#0B2545] px-7 py-3 text-sm font-medium text-white shadow-[0_14px_30px_-8px_rgba(11,37,69,0.48),0_4px_12px_rgba(0,56,101,0.22)] transition-all duration-200 hover:bg-[#003865] hover:shadow-[0_18px_36px_-8px_rgba(0,56,101,0.52)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <span>Agendar Consulta</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* =================================================================
            CAPA PORTAL REVELADA (z-20): #proceso expandiéndose DESDE la cerradura (50% 44%)
           ================================================================= */}
        <motion.div
          style={{
            clipPath: processClipPath,
            opacity: portalLayerOpacity,
          }}
          className={`absolute inset-0 z-20 will-change-[clip-path,opacity] ${
            isPortalOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <Services
            portalMode
            contentStyle={{
              scale: processScale,
              opacity: processOpacity,
              y: processExitY,
              filter: processExitFilter,
              transformOrigin: "50% 44%",
            }}
          />
        </motion.div>
      </div>
    </div>
  )
}
