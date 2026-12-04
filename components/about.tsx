"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion"
import { cn } from "@/lib/utils"

interface FounderDialItem {
  id: string
  index: number
  number: string
  roleLabel: string
  name: string
  bio: string
  linkedin: string
  /** Ángulo base en grados sobre el anillo giratorio (180° = 9 en punto, láser izquierdo) */
  baseAngle: number
}

const FOUNDERS: FounderDialItem[] = [
  {
    id: "octavio-leiva",
    index: 0,
    number: "01",
    roleLabel: "01 · SOCIO FUNDADOR",
    name: "Octavio Leiva",
    bio: "Estudiante avanzado de Ingeniería en Sistemas y socio fundador de KeyWay Solutions. Enfocado en arquitectura de software, desarrollo full-stack y construcción de sistemas a medida.",
    linkedin: "https://www.linkedin.com/in/octavio-leiva-048407288",
    baseAngle: 180,
  },
  {
    id: "damian-ducret",
    index: 1,
    number: "02",
    roleLabel: "02 · SOCIO FUNDADOR",
    name: "Damián Ducret",
    bio: "Estudiante avanzado de Ingeniería en Sistemas y socio fundador de KeyWay Solutions. Enfocado en ingeniería de sistemas, integraciones técnicas y desarrollo orientado a resultados reales.",
    linkedin: "https://www.linkedin.com/in/damian-ducret",
    baseAngle: 60,
  },
  {
    id: "valentina-schenberger",
    index: 2,
    number: "03",
    roleLabel: "03 · SOCIA FUNDADORA",
    name: "Valentina Schenberger",
    bio: "Estudiante avanzada de Ingeniería en Sistemas y socia fundadora de KeyWay Solutions. Aporta análisis de sistemas, diseño técnico y soluciones enfocadas en ordenar y escalar cada operación.",
    linkedin: "https://www.linkedin.com/in/valentinaschenberger2004",
    baseAngle: 300,
  },
]

const DIAL_SPRING = {
  type: "spring" as const,
  stiffness: 170,
  damping: 22,
  mass: 1,
}

/** 72 marcas radiales de precisión estilo relojería (cada 5°) */
const DEGREE_TICKS = Array.from({ length: 72 }, (_, i) => {
  const angleDeg = i * 5
  const angleRad = (angleDeg * Math.PI) / 180
  const isMajor = i % 6 === 0
  const isMedium = i % 3 === 0 && !isMajor
  const outerR = 197
  const innerR = isMajor ? 182 : isMedium ? 187 : 190
  const cx = 230
  const cy = 230

  return {
    index: i,
    isMajor,
    x1: cx + innerR * Math.cos(angleRad),
    y1: cy + innerR * Math.sin(angleRad),
    x2: cx + outerR * Math.cos(angleRad),
    y2: cy + outerR * Math.sin(angleRad),
  }
})

/** Normaliza un delta angular al camino más corto en (-180, 180] */
function normalizeAngleDelta(delta: number): number {
  let d = (((delta + 180) % 360) + 360) % 360 - 180
  if (d === -180) d = 180
  return d
}

/** Convierte un ángulo del dial a su índice de fundador (0, 1, 2) en las 9 en punto */
function angleToFounderIndex(angle: number): number {
  const step = Math.round(angle / 120)
  return ((step % 3) + 3) % 3
}

/** Genera un arco SVG para cada tercio del aro de progreso central */
function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const startRad = (startAngleDeg * Math.PI) / 180
  const endRad = (endAngleDeg * Math.PI) / 180
  const x1 = cx + radius * Math.cos(startRad)
  const y1 = cy + radius * Math.sin(startRad)
  const x2 = cx + radius * Math.cos(endRad)
  const y2 = cy + radius * Math.sin(endRad)
  const largeArcFlag = endAngleDeg - startAngleDeg <= 180 ? "0" : "1"
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

const PROGRESS_ARCS = [
  describeArc(230, 230, 102, 184, 296),
  describeArc(230, 230, 102, 304, 416),
  describeArc(230, 230, 102, 64, 176),
]

function LinkedInIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-[14px] w-[14px] shrink-0 block"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

interface PortalOverlayState {
  cx: number
  cy: number
  maxRadius: number
  phase: "expanding" | "fading"
}

export function About() {
  const prefersReducedMotion = useReducedMotion() ?? false

  const [isMounted, setIsMounted] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [visited, setVisited] = useState<[boolean, boolean, boolean]>([
    true,
    false,
    false,
  ])
  const [snapFlareKey, setSnapFlareKey] = useState(0)
  const [unlockPulseKey, setUnlockPulseKey] = useState(0)
  const [isDraggingDial, setIsDraggingDial] = useState(false)
  const [showOpenButton, setShowOpenButton] = useState(false)
  const [isOpeningVault, setIsOpeningVault] = useState(false)
  const [portalState, setPortalState] = useState<PortalOverlayState | null>(
    null
  )

  // Ángulo mecánico continuo del dial + contra-rotación en tiempo real para mantener 01/02/03 derechos
  const dialRotation = useMotionValue(0)
  const counterRotation = useTransform(dialRotation, (v) => -v)
  const targetAngleRef = useRef(0)
  const activeAnimationRef = useRef<ReturnType<typeof animate> | null>(null)

  const dialRef = useRef<HTMLDivElement>(null)
  const coreTriggerRef = useRef<HTMLButtonElement>(null)
  const dragStateRef = useRef<{
    pointerId: number | null
    startX: number
    startY: number
    lastPointerAngle: number
    hasMoved: boolean
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lastPointerAngle: 0,
    hasMoved: false,
  })
  const suppressClickRef = useRef(false)
  const prevUnlockedRef = useRef(false)
  const openTimersRef = useRef<number[]>([])

  useEffect(() => {
    setIsMounted(true)
    return () => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const visitedCount = visited.filter(Boolean).length
  const isUnlocked = visitedCount === 3
  const activeFounder = FOUNDERS[activeIndex]

  // Al llegar a 3/3: gira la cerradura 90° con pulso radial y luego transforma el núcleo en el botón "Abrir bóveda"
  useEffect(() => {
    if (isUnlocked && !prevUnlockedRef.current) {
      setUnlockPulseKey((k) => k + 1)
      if (prefersReducedMotion) {
        setShowOpenButton(true)
      } else {
        const t = window.setTimeout(() => setShowOpenButton(true), 460)
        prevUnlockedRef.current = true
        return () => window.clearTimeout(t)
      }
    }
    prevUnlockedRef.current = isUnlocked
  }, [isUnlocked, prefersReducedMotion])

  const markVisited = useCallback((idx: number) => {
    setVisited((prev) => {
      if (prev[idx]) return prev
      const next: [boolean, boolean, boolean] = [...prev] as [
        boolean,
        boolean,
        boolean,
      ]
      next[idx] = true
      return next
    })
  }, [])

  const animateDialToAngle = useCallback(
    (nextAngle: number, nextIndex: number) => {
      targetAngleRef.current = nextAngle
      setActiveIndex(nextIndex)
      markVisited(nextIndex)
      setSnapFlareKey((k) => k + 1)

      if (activeAnimationRef.current) {
        activeAnimationRef.current.stop()
      }

      if (prefersReducedMotion) {
        dialRotation.set(nextAngle)
        return
      }

      activeAnimationRef.current = animate(dialRotation, nextAngle, DIAL_SPRING)
    },
    [dialRotation, markVisited, prefersReducedMotion]
  )

  const stepDial = useCallback(
    (direction: -1 | 1) => {
      const nextAngle = targetAngleRef.current + direction * 120
      const nextIndex = angleToFounderIndex(nextAngle)
      animateDialToAngle(nextAngle, nextIndex)
    },
    [animateDialToAngle]
  )

  const selectFounderByIndex = useCallback(
    (idx: number) => {
      const current = targetAngleRef.current
      const desiredMod = idx * 120
      const delta = normalizeAngleDelta(desiredMod - (current % 360))
      const nextAngle = current + delta
      animateDialToAngle(nextAngle, idx)
    },
    [animateDialToAngle]
  )

  /** Coreografía de apertura desde el orificio central (Abrir bóveda -> portal circular blanco hacia #contacto) */
  const handleOpenVault = useCallback(() => {
    if (isOpeningVault) return

    const contactEl = document.getElementById("contacto")
    if (prefersReducedMotion) {
      contactEl?.scrollIntoView({ behavior: "auto", block: "start" })
      return
    }

    const triggerEl = coreTriggerRef.current ?? dialRef.current
    const rect = triggerEl?.getBoundingClientRect()
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    const cx = rect ? rect.left + rect.width / 2 : vw * 0.65
    const cy = rect ? rect.top + rect.height / 2 : vh * 0.5
    const maxRadius =
      Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) * 1.06

    openTimersRef.current.forEach((id) => window.clearTimeout(id))
    openTimersRef.current = []

    setIsOpeningVault(true)
    setUnlockPulseKey((k) => k + 1)
    setPortalState({
      cx,
      cy,
      maxRadius,
      phase: "expanding",
    })

    // Al completarse la expansión (~0.75s), posicionar instantáneamente en #contacto y desvanecer el portal sin saltos
    const scrollTimer = window.setTimeout(() => {
      const target = document.getElementById("contacto")
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY
        window.scrollTo({
          top: Math.max(0, top),
          behavior: "instant" as ScrollBehavior,
        })
      }
      setPortalState((prev) => (prev ? { ...prev, phase: "fading" } : null))
    }, 760)

    const cleanupTimer = window.setTimeout(() => {
      setPortalState(null)
      setIsOpeningVault(false)
    }, 1060)

    openTimersRef.current = [scrollTimer, cleanupTimer]
  }, [isOpeningVault, prefersReducedMotion])

  /** Arrastre circular nativo sobre el dial (mouse y táctil) */
  const getPointerAngleDeg = (clientX: number, clientY: number): number => {
    const el = dialRef.current
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI
  }

  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpeningVault) return
    if (e.button !== 0 && e.pointerType === "mouse") return
    // No iniciar arrastre si se toca directamente el botón central "Abrir bóveda"
    if ((e.target as HTMLElement).closest("[data-vault-open-btn='true']")) {
      return
    }
    const angle = getPointerAngleDeg(e.clientX, e.clientY)
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastPointerAngle: angle,
      hasMoved: false,
    }
  }

  const handleDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current
    if (state.pointerId !== e.pointerId) return

    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY
    const distance = Math.hypot(dx, dy)

    if (!state.hasMoved && distance > 7) {
      state.hasMoved = true
      suppressClickRef.current = true
      setIsDraggingDial(true)
      if (activeAnimationRef.current) {
        activeAnimationRef.current.stop()
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // Ignorar si el navegador no soporta captura sobre ese target
      }
    }

    if (!state.hasMoved) return

    const currentAngle = getPointerAngleDeg(e.clientX, e.clientY)
    const delta = normalizeAngleDelta(currentAngle - state.lastPointerAngle)
    state.lastPointerAngle = currentAngle

    const nextLiveAngle = dialRotation.get() + delta
    dialRotation.set(nextLiveAngle)

    const liveIndex = angleToFounderIndex(nextLiveAngle)
    if (liveIndex !== activeIndex) {
      setActiveIndex(liveIndex)
      markVisited(liveIndex)
    }
  }

  const finishDialDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current
    if (state.pointerId !== e.pointerId) return

    const moved = state.hasMoved
    dragStateRef.current.pointerId = null
    dragStateRef.current.hasMoved = false
    setIsDraggingDial(false)

    if (moved) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId)
        }
      } catch {
        // Sin captura activa
      }
      const snappedAngle = Math.round(dialRotation.get() / 120) * 120
      const snappedIndex = angleToFounderIndex(snappedAngle)
      animateDialToAngle(snappedAngle, snappedIndex)

      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 60)
    }
  }

  return (
    <section
      id="nosotros"
      className="relative overflow-hidden bg-[#06080d] pt-[96px] pb-[64px] text-white scroll-mt-4 md:py-[88px]"
    >
      {/* Grilla de puntos ultra sutil continua con el resto de la web */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      {/* Halo ambiental sutil detrás del dial */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: isUnlocked ? 0.95 : 0.6 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute right-[8%] top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,176,116,0.12)_0%,rgba(11,37,69,0.22)_46%,transparent_74%)] blur-[72px]"
      />

      {/* Grid 2 columnas encuadrado en un solo viewport de escritorio */}
      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-[28px] px-6 lg:grid-cols-12 lg:gap-[48px]">
        {/* =================================================================
            COLUMNA IZQUIERDA (lg:col-span-5): Título + Fundador Activo + Progreso Mínimo
           ================================================================= */}
        <div className="lg:col-span-5">
          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-[20px] text-3xl font-semibold tracking-tight leading-[1.06] text-white sm:text-4xl md:mb-[32px] md:text-5xl"
          >
            <span className="block">Conocé</span>
            <span className="block">quiénes somos.</span>
          </motion.h2>

          {/* Bloque del fundador activo (sin mode="wait": transición instantánea sin parpadeo vacío) */}
          <div className="relative pl-[18px] md:pl-[20px]">
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-gradient-to-b from-[#34D399] via-[#00B074] to-[#00B074]/25 shadow-[0_0_12px_rgba(0,176,116,0.85)]"
            />

            <motion.div
              key={activeFounder.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <p className="font-mono text-xs font-medium tracking-widest text-[#00B074] uppercase">
                {activeFounder.roleLabel}
              </p>

              {/* Fila Nombre + LinkedIn 100% visible en PC y mobile sin choques con bordes */}
              <div className="mt-[8px] flex flex-wrap items-center gap-[8px] md:mt-[10px] md:gap-[12px]">
                <h3 className="text-xl font-semibold tracking-tight text-white md:text-2xl">
                  {activeFounder.name}
                </h3>
                <a
                  href={activeFounder.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver perfil de LinkedIn de ${activeFounder.name}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-[#00B074]/60 hover:text-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
                >
                  <LinkedInIcon />
                  <span>LinkedIn</span>
                </a>
              </div>

              {/* Descripción con altura mínima fija para cero saltos */}
              <p className="mt-[10px] min-h-[68px] text-pretty text-sm leading-relaxed text-slate-300 md:mt-[12px] md:min-h-[78px] md:text-base">
                {activeFounder.bio}
              </p>
            </motion.div>
          </div>

          {/* Línea mínima y discreta de progreso debajo de la bio */}
          <div className="mt-[16px] pl-[18px] md:mt-[22px] md:pl-[20px]">
            <motion.p
              key={isUnlocked ? "vault-ready" : `progress-${visitedCount}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "text-xs tracking-wide transition-colors duration-300",
                isUnlocked ? "font-medium text-[#00B074]" : "text-slate-500"
              )}
            >
              {isUnlocked
                ? "Bóveda lista · Tocá el centro para abrir"
                : `Girá o tocá cada posición del dial · ${visitedCount} / 3`}
            </motion.p>
          </div>
        </div>

        {/* =================================================================
            COLUMNA DERECHA (lg:col-span-7): Dial Mecánico de Bóveda + Trigger Central "Abrir bóveda"
           ================================================================= */}
        <div className="flex items-center justify-center lg:col-span-7 lg:justify-end">
          <div className="relative flex items-center justify-center">
            {/* CUERPO MONUMENTAL DEL DIAL CIRCULAR (escala ligeramente al destrabar la compuerta) */}
            <motion.div
              ref={dialRef}
              animate={{
                scale: isOpeningVault ? 1.08 : 1,
              }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              tabIndex={0}
              role="region"
              aria-label="Dial mecánico de socios fundadores. Usá flechas izquierda y derecha o arrastrá circularmente para girar."
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                  e.preventDefault()
                  stepDial(1)
                } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                  e.preventDefault()
                  stepDial(-1)
                }
              }}
              onPointerDown={handleDialPointerDown}
              onPointerMove={handleDialPointerMove}
              onPointerUp={finishDialDrag}
              onPointerCancel={finishDialDrag}
              className={cn(
                "relative h-[270px] w-[270px] select-none touch-none rounded-full outline-none will-change-transform sm:h-[320px] sm:w-[320px] md:h-[440px] md:w-[440px]",
                "focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-4 focus-visible:ring-offset-[#06080d]",
                isDraggingDial ? "cursor-grabbing" : "cursor-grab"
              )}
            >
              {/* LÁSER HORIZONTAL FIJO DE ENCASTRE ANCLADO EXACTAMENTE EN LA MUESCA DE LAS 9 EN PUNTO (12.609%, 50%) */}
              <div
                aria-hidden="true"
                style={{ left: "12.609%", top: "50%" }}
                className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="absolute top-1/2 right-1/2 h-[2px] w-[62px] -translate-y-1/2 sm:w-[96px] md:w-[170px]">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(0,176,116,0.28) 28%, #00B074 74%, #D1FAE5 100%)",
                      boxShadow:
                        "0 0 12px rgba(0,176,116,0.9), 0 0 28px rgba(0,176,116,0.5)",
                    }}
                  />
                  <div
                    className="absolute inset-x-0 top-1/2 h-[18px] -translate-y-1/2 blur-md"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(0,176,116,0.22) 45%, rgba(0,176,116,0.58) 100%)",
                    }}
                  />
                </div>

                {/* Reflejo luminoso que cruza hacia el bisel interior */}
                <div
                  className="absolute top-1/2 left-1/2 h-[2px] w-[28px] -translate-y-1/2 sm:w-[38px]"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(167,243,208,0.85) 0%, rgba(0,176,116,0.3) 55%, transparent 100%)",
                  }}
                />

                {/* Destello radial al encastrar */}
                <div className="relative flex items-center justify-center">
                  <span className="block h-[8px] w-[8px] rounded-full bg-[#ECFDF5] shadow-[0_0_12px_#00B074,0_0_28px_#00B074,0_0_48px_rgba(0,176,116,0.85)]" />
                  {snapFlareKey > 0 && !prefersReducedMotion && (
                    <motion.span
                      key={`snap-flare-${snapFlareKey}`}
                      initial={{ scale: 0.45, opacity: 0.95 }}
                      animate={{ scale: 3.1, opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute h-[26px] w-[26px] rounded-full bg-[radial-gradient(circle,rgba(209,250,229,0.95)_0%,rgba(0,176,116,0.55)_40%,transparent_72%)]"
                    />
                  )}
                </div>
              </div>

              {/* 1. CARCASA EXTERIOR FIJA (Cristal biselado + anillos metálicos zafiro #0B2545) */}
              <svg
                viewBox="0 0 460 460"
                className="pointer-events-none absolute inset-0 size-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="kws-vault-outer-bezel"
                    x1="12%"
                    y1="8%"
                    x2="88%"
                    y2="92%"
                  >
                    <stop offset="0%" stopColor="#3B5D84" stopOpacity="0.85" />
                    <stop offset="28%" stopColor="#0B2545" stopOpacity="0.95" />
                    <stop offset="65%" stopColor="#061224" stopOpacity="0.98" />
                    <stop offset="100%" stopColor="#2A4D73" stopOpacity="0.7" />
                  </linearGradient>

                  <radialGradient
                    id="kws-vault-body"
                    cx="46%"
                    cy="38%"
                    r="62%"
                  >
                    <stop offset="0%" stopColor="#132B4A" />
                    <stop offset="55%" stopColor="#0A182D" />
                    <stop offset="100%" stopColor="#050B16" />
                  </radialGradient>

                  <linearGradient
                    id="kws-glass-sheen"
                    x1="15%"
                    y1="10%"
                    x2="82%"
                    y2="88%"
                  >
                    <stop offset="0%" stopColor="#E2F1FF" stopOpacity="0.16" />
                    <stop offset="32%" stopColor="#9AC4E8" stopOpacity="0.04" />
                    <stop offset="52%" stopColor="#000000" stopOpacity="0" />
                    <stop offset="85%" stopColor="#00B074" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#B8DDF7" stopOpacity="0.12" />
                  </linearGradient>

                  <radialGradient id="kws-core-fill" cx="50%" cy="42%" r="60%">
                    <stop offset="0%" stopColor="#0F1C30" />
                    <stop offset="72%" stopColor="#08101E" />
                    <stop offset="100%" stopColor="#050A14" />
                  </radialGradient>

                  <radialGradient
                    id="kws-laser-rim-bounce"
                    cx="6%"
                    cy="50%"
                    r="38%"
                  >
                    <stop offset="0%" stopColor="#00B074" stopOpacity="0.38" />
                    <stop offset="50%" stopColor="#00B074" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle
                  cx="230"
                  cy="230"
                  r="224"
                  fill="#03060C"
                  opacity="0.85"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="220"
                  fill="url(#kws-vault-body)"
                  stroke="url(#kws-vault-outer-bezel)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="210"
                  fill="none"
                  stroke="rgba(180,218,248,0.16)"
                  strokeWidth="1"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="204"
                  fill="none"
                  stroke="rgba(2,6,14,0.85)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="218"
                  fill="url(#kws-laser-rim-bounce)"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="218"
                  fill="url(#kws-glass-sheen)"
                />
              </svg>

              {/* 2. ANILLO GIRATORIO MECÁNICO (Marcas radiales + 3 muescas 01, 02, 03 a 120°) */}
              <motion.div
                style={{ rotate: dialRotation }}
                animate={
                  isOpeningVault
                    ? { scale: 1.03, opacity: 0.92 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 will-change-transform"
              >
                <svg
                  viewBox="0 0 460 460"
                  className="pointer-events-none absolute inset-0 size-full"
                  aria-hidden="true"
                >
                  <circle
                    cx="230"
                    cy="230"
                    r="168"
                    fill="none"
                    stroke="rgba(11,37,69,0.72)"
                    strokeWidth="44"
                  />
                  <circle
                    cx="230"
                    cy="230"
                    r="146"
                    fill="none"
                    stroke="rgba(186,222,250,0.16)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="230"
                    cy="230"
                    r="134"
                    fill="none"
                    stroke="rgba(2,6,14,0.9)"
                    strokeWidth="3"
                  />

                  {DEGREE_TICKS.map((tick) => (
                    <line
                      key={tick.index}
                      x1={tick.x1}
                      y1={tick.y1}
                      x2={tick.x2}
                      y2={tick.y2}
                      stroke={
                        tick.isMajor
                          ? "rgba(210,232,250,0.48)"
                          : "rgba(160,194,224,0.22)"
                      }
                      strokeWidth={tick.isMajor ? "1.3" : "0.9"}
                      strokeLinecap="round"
                    />
                  ))}

                  {FOUNDERS.map((founder) => {
                    const rad = (founder.baseAngle * Math.PI) / 180
                    const innerX = 230 + 114 * Math.cos(rad)
                    const innerY = 230 + 114 * Math.sin(rad)
                    const outerX = 230 + 148 * Math.cos(rad)
                    const outerY = 230 + 148 * Math.sin(rad)
                    const isCurrent = founder.index === activeIndex
                    const isVisitedNotch = visited[founder.index]

                    return (
                      <line
                        key={`spoke-${founder.id}`}
                        x1={innerX}
                        y1={innerY}
                        x2={outerX}
                        y2={outerY}
                        stroke={
                          isCurrent
                            ? "#00B074"
                            : isVisitedNotch
                              ? "rgba(0,176,116,0.45)"
                              : "rgba(160,194,224,0.18)"
                        }
                        strokeWidth={isCurrent ? "2" : "1.2"}
                        strokeLinecap="round"
                      />
                    )
                  })}
                </svg>

                {/* Las 3 muescas interactivas (01, 02, 03) con área generosa y pulso sutil en las no visitadas */}
                {FOUNDERS.map((founder) => {
                  const rad = (founder.baseAngle * Math.PI) / 180
                  const notchLeftPct = 50 + (172 / 460) * 100 * Math.cos(rad)
                  const notchTopPct = 50 + (172 / 460) * 100 * Math.sin(rad)
                  const labelLeftPct = 50 + (134 / 460) * 100 * Math.cos(rad)
                  const labelTopPct = 50 + (134 / 460) * 100 * Math.sin(rad)

                  const isCurrent = founder.index === activeIndex
                  const hasVisited = visited[founder.index]

                  return (
                    <div key={founder.id}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (suppressClickRef.current) return
                          selectFounderByIndex(founder.index)
                        }}
                        aria-label={`Girar dial a ${founder.number} — ${founder.name}`}
                        style={{
                          left: `${notchLeftPct.toFixed(3)}%`,
                          top: `${notchTopPct.toFixed(3)}%`,
                        }}
                        className="group/notch absolute z-20 flex h-[56px] w-[56px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
                      >
                        {/* Pulso sutil invitando a tocar las muescas aún no visitadas */}
                        {!hasVisited && !isCurrent && !prefersReducedMotion && (
                          <motion.span
                            aria-hidden="true"
                            animate={{
                              scale: [1, 1.55],
                              opacity: [0.55, 0],
                            }}
                            transition={{
                              duration: 2.2,
                              repeat: Infinity,
                              ease: "easeOut",
                              delay: founder.index * 0.45,
                            }}
                            className="pointer-events-none absolute h-[28px] w-[28px] rounded-full border border-[#00B074]/75 sm:h-[32px] sm:w-[32px]"
                          />
                        )}

                        <span
                          className={cn(
                            "flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 transition-all duration-300 sm:h-[30px] sm:w-[30px]",
                            isCurrent
                              ? "scale-110 border-[#6EE7B7] bg-[#00B074]/25 shadow-[0_0_16px_#00B074,0_0_30px_rgba(0,176,116,0.7),inset_0_0_10px_rgba(167,243,208,0.45)]"
                              : hasVisited
                                ? "border-[#00B074]/85 bg-[#00B074]/14 shadow-[0_0_12px_rgba(0,176,116,0.42)] group-hover/notch:scale-105 group-hover/notch:border-[#34D399]"
                                : "border-[#00B074]/45 bg-[#081A30]/90 shadow-[0_0_10px_rgba(0,176,116,0.18),inset_0_0_8px_rgba(148,197,235,0.2)] group-hover/notch:scale-110 group-hover/notch:border-[#34D399]"
                          )}
                        >
                          <span
                            className={cn(
                              "h-[7px] w-[7px] rounded-full transition-all duration-300",
                              isCurrent
                                ? "bg-[#ECFDF5] shadow-[0_0_8px_#00B074]"
                                : hasVisited
                                  ? "bg-[#00B074]/85"
                                  : "bg-[#00B074]/55 group-hover/notch:bg-[#34D399]"
                            )}
                          />
                        </span>
                      </button>

                      {/* Etiqueta numérica (01, 02, 03) siempre derecha mediante contra-rotación */}
                      <motion.span
                        aria-hidden="true"
                        style={{
                          left: `${labelLeftPct.toFixed(3)}%`,
                          top: `${labelTopPct.toFixed(3)}%`,
                          rotate: counterRotation,
                        }}
                        className={cn(
                          "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold tracking-widest transition-colors duration-300 sm:text-xs",
                          isCurrent
                            ? "text-[#A7F3D0] drop-shadow-[0_0_8px_rgba(0,176,116,0.9)]"
                            : hasVisited
                              ? "text-[#00B074]"
                              : "text-slate-300/85"
                        )}
                      >
                        {founder.number}
                      </motion.span>
                    </div>
                  )
                })}
              </motion.div>

              {/* 3. NÚCLEO CENTRAL: Aro de progreso 1/3 -> 3/3 + Cerradura KWS -> Botón interactivo "Abrir bóveda" */}
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <svg
                  viewBox="0 0 460 460"
                  className="absolute inset-0 size-full"
                  aria-hidden="true"
                >
                  <circle
                    cx="230"
                    cy="230"
                    r="116"
                    fill="none"
                    stroke={
                      isUnlocked
                        ? "rgba(0,176,116,0.45)"
                        : "rgba(186,222,250,0.22)"
                    }
                    strokeWidth="2"
                  />
                  <circle
                    cx="230"
                    cy="230"
                    r="112"
                    fill="url(#kws-core-fill)"
                    stroke="rgba(3,8,18,0.92)"
                    strokeWidth="4"
                  />

                  {PROGRESS_ARCS.map((d, idx) => (
                    <path
                      key={`track-${idx}`}
                      d={d}
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  ))}

                  {PROGRESS_ARCS.map((d, idx) => {
                    const isFilled = idx < visitedCount
                    return (
                      <motion.path
                        key={`fill-${idx}`}
                        d={d}
                        fill="none"
                        stroke={isUnlocked ? "#34D399" : "#00B074"}
                        strokeWidth={isUnlocked ? "3.5" : "3"}
                        strokeLinecap="round"
                        initial={false}
                        animate={{
                          pathLength: isFilled ? 1 : 0,
                          opacity: isFilled ? 1 : 0,
                        }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          filter: isFilled
                            ? "drop-shadow(0 0 6px rgba(0,176,116,0.85))"
                            : "none",
                        }}
                      />
                    )
                  })}

                  <motion.circle
                    cx="230"
                    cy="230"
                    r="102"
                    fill="none"
                    stroke="#00B074"
                    strokeWidth="2"
                    initial={false}
                    animate={{ opacity: isUnlocked ? 0.9 : 0 }}
                    transition={{ duration: 0.45 }}
                    style={{
                      filter: "drop-shadow(0 0 12px rgba(0,176,116,0.9))",
                    }}
                  />

                  <circle
                    cx="230"
                    cy="230"
                    r="90"
                    fill="none"
                    stroke={
                      isUnlocked
                        ? "rgba(0,176,116,0.35)"
                        : "rgba(180,215,245,0.08)"
                    }
                    strokeWidth="1"
                  />
                </svg>

                {/* Pulso radial de luz al destrabar 3/3 */}
                {unlockPulseKey > 0 && !prefersReducedMotion && (
                  <motion.div
                    key={`unlock-pulse-${unlockPulseKey}`}
                    aria-hidden="true"
                    initial={{ scale: 0.45, opacity: 0.9 }}
                    animate={{ scale: 2.35, opacity: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute h-[140px] w-[140px] rounded-full border-2 border-[#34D399]/80 bg-[radial-gradient(circle,rgba(0,176,116,0.35)_0%,rgba(0,176,116,0.08)_50%,transparent_75%)] sm:h-[175px] sm:w-[175px]"
                  />
                )}

                {/* Estado 1: Cerradura KWS que gira 90° al desbloquear 3/3 */}
                {!showOpenButton ? (
                  <motion.div
                    animate={{
                      rotate: isUnlocked ? 90 : 0,
                      scale: isUnlocked ? 1.05 : 1,
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 150,
                            damping: 17,
                          }
                    }
                    className="relative flex items-center justify-center"
                  >
                    <svg
                      width="48"
                      height="56"
                      viewBox="0 0 28 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-[46px] w-[40px] sm:h-[56px] sm:w-[48px] md:h-[62px] md:w-[54px]"
                      aria-hidden="true"
                      style={{
                        filter: isUnlocked
                          ? "drop-shadow(0 0 16px rgba(0,176,116,0.85))"
                          : "drop-shadow(0 2px 6px rgba(0,0,0,0.8))",
                        transition: "filter 0.4s ease",
                      }}
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M14 2C8.477 2 4 6.477 4 12C4 14.95 5.28 17.6 7.31 19.43L4.4 29.2C4.26 29.66 4.6 30.12 5.08 30.12H10.1L11.75 21.55C12.45 21.84 13.21 22 14 22C14.79 22 15.55 21.84 16.25 21.55L17.9 30.12H22.92C23.4 30.12 23.74 29.66 23.6 29.2L20.69 19.43C22.72 17.6 24 14.95 24 12C24 6.477 19.523 2 14 2ZM14 7.5C11.515 7.5 9.5 9.515 9.5 12C9.5 13.56 10.295 14.935 11.5 15.74L10.35 20.5H17.65L16.5 15.74C17.705 14.935 18.5 13.56 18.5 12C18.5 9.515 16.485 7.5 14 7.5Z"
                        fill={isUnlocked ? "#00B074" : "#0A1424"}
                        stroke={
                          isUnlocked ? "#A7F3D0" : "rgba(155, 192, 224, 0.28)"
                        }
                        strokeWidth={isUnlocked ? "0.8" : "1.1"}
                        style={{
                          transition: "fill 0.4s ease, stroke 0.4s ease",
                        }}
                      />
                    </svg>
                  </motion.div>
                ) : (
                  /* Estado 2: Núcleo iluminado en esmeralda convertido en botón interactivo "Abrir bóveda" */
                  <motion.button
                    ref={coreTriggerRef}
                    type="button"
                    data-vault-open-btn="true"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleOpenVault()
                    }}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 0.84 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    aria-label="Abrir bóveda e ir a contacto"
                    className="group/open pointer-events-auto relative flex h-[108px] w-[108px] cursor-pointer flex-col items-center justify-center rounded-full border border-[#34D399]/70 bg-[radial-gradient(circle_at_50%_38%,rgba(0,176,116,0.34)_0%,rgba(5,32,38,0.92)_68%,rgba(4,16,24,0.98)_100%)] text-center shadow-[0_0_28px_rgba(0,176,116,0.42),inset_0_0_22px_rgba(52,211,153,0.22)] transition-all duration-300 hover:scale-[1.04] hover:border-[#6EE7B7] hover:shadow-[0_0_40px_rgba(0,176,116,0.65),inset_0_0_28px_rgba(110,231,183,0.32)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7] sm:h-[132px] sm:w-[132px] md:h-[176px] md:w-[176px]"
                  >
                    {/* Anillo pulsante sutil */}
                    {!prefersReducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        animate={{
                          scale: [1, 1.12, 1],
                          opacity: [0.5, 0.12, 0.5],
                        }}
                        transition={{
                          duration: 2.4,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute inset-[-5px] rounded-full border border-[#34D399]/70"
                      />
                    )}

                    {/* Pequeña cerradura desbloqueada (90°) */}
                    <svg
                      width="20"
                      height="24"
                      viewBox="0 0 28 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="mb-1.5 h-[22px] w-[19px] rotate-90 text-[#6EE7B7] drop-shadow-[0_0_10px_rgba(0,176,116,0.85)] transition-transform duration-300 group-hover/open:scale-110 sm:h-[26px] sm:w-[22px]"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M14 2C8.477 2 4 6.477 4 12C4 14.95 5.28 17.6 7.31 19.43L4.4 29.2C4.26 29.66 4.6 30.12 5.08 30.12H10.1L11.75 21.55C12.45 21.84 13.21 22 14 22C14.79 22 15.55 21.84 16.25 21.55L17.9 30.12H22.92C23.4 30.12 23.74 29.66 23.6 29.2L20.69 19.43C22.72 17.6 24 14.95 24 12C24 6.477 19.523 2 14 2ZM14 7.5C11.515 7.5 9.5 9.515 9.5 12C9.5 13.56 10.295 14.935 11.5 15.74L10.35 20.5H17.65L16.5 15.74C17.705 14.935 18.5 13.56 18.5 12C18.5 9.515 16.485 7.5 14 7.5Z"
                        fill="currentColor"
                      />
                    </svg>

                    <span className="text-xs font-semibold tracking-wide text-white sm:text-sm">
                      Abrir bóveda
                    </span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* PORTAL CIRCULAR DE APERTURA (nace exactamente en (cx, cy) del orificio central hacia #contacto) */}
      {isMounted &&
        portalState &&
        createPortal(
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={{ opacity: portalState.phase === "fading" ? 0 : 1 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
          >
            {/* Superficie blanca expansiva con clip-path circular exacto desde (cx, cy) */}
            <motion.div
              initial={{
                clipPath: `circle(0px at ${portalState.cx}px ${portalState.cy}px)`,
              }}
              animate={{
                clipPath: `circle(${portalState.maxRadius}px at ${portalState.cx}px ${portalState.cy}px)`,
              }}
              transition={{
                duration: 0.75,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-0 bg-[#FFFFFF]"
            >
              {/* Grilla tenue arquitectónica en armonía con #contacto */}
              <div className="absolute inset-0 bg-[radial-gradient(rgba(11,37,69,0.04)_1px,transparent_1px)] [background-size:28px_28px]" />
            </motion.div>

            {/* Anillo luminoso esmeralda #00B074 bordeando el frente de onda circular */}
            <motion.div
              style={{
                left: portalState.cx,
                top: portalState.cy,
              }}
              initial={{
                width: 0,
                height: 0,
                opacity: 0.95,
              }}
              animate={{
                width: portalState.maxRadius * 2,
                height: portalState.maxRadius * 2,
                opacity: [0.95, 0.9, 0],
              }}
              transition={{
                duration: 0.75,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#00B074] shadow-[0_0_32px_#00B074,inset_0_0_24px_rgba(0,176,116,0.35)]"
            />
          </motion.div>,
          document.body
        )}
    </section>
  )
}
