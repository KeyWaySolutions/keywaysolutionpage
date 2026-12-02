"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  MessageSquare,
  Compass,
  Code2,
  Rocket,
  TrendingUp,
  Play,
  Pause,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ProcessStage {
  id: number
  label: string
  subtitle: string
  description: string
  icon: LucideIcon
}

const PROCESS_STAGES: [
  ProcessStage,
  ProcessStage,
  ProcessStage,
  ProcessStage,
  ProcessStage,
] = [
  {
    id: 1,
    label: "Nos reunimos",
    subtitle: "Diagnóstico inicial",
    description:
      "Escuchamos tu idea y relevamos cómo opera tu negocio hoy. En una reunión inicial sin costo identificamos los cuellos de botella reales y definimos el objetivo concreto del proyecto.",
    icon: MessageSquare,
  },
  {
    id: 2,
    label: "Planteamos el plan",
    subtitle: "Alcance y hoja de ruta",
    description:
      "Bajamos la solución a tierra en una propuesta clara: alcance definido, prototipo visual antes de programar, plazos reales y presupuesto cerrado sin sorpresas.",
    icon: Compass,
  },
  {
    id: 3,
    label: "Construimos juntos",
    subtitle: "Avances semanales",
    description:
      "Desarrollamos en etapas cortas con avances semanales que podés ver y probar en vivo. Ajustamos detalles sobre la marcha con comunicación directa con el equipo.",
    icon: Code2,
  },
  {
    id: 4,
    label: "Entregamos tu solución",
    subtitle: "Lanzamiento y soporte",
    description:
      "Publicamos la solución en producción de forma segura, capacitamos a tu equipo para que la use sin fricción y te acompañamos con soporte post-lanzamiento.",
    icon: Rocket,
  },
  {
    id: 5,
    label: "Tu negocio crece",
    subtitle: "Resultados y escala",
    description:
      "Tu operación queda ordenada, automatizada y lista para escalar. Ahorrás horas de tareas manuales y contás con una base tecnológica sólida para seguir sumando mejoras.",
    icon: TrendingUp,
  },
]

// Posiciones X (en porcentaje y coordenadas sobre viewBox 0..960) de los 5 nodos horizontales
const NODE_X_PERCENTS = [10, 30, 50, 70, 90]
const NODE_X_COORDS = [96, 288, 480, 672, 864]

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max)
}

function getActiveNodeIndex(progress: number): number {
  if (progress < 20) return 0
  if (progress < 40) return 1
  if (progress < 60) return 2
  if (progress < 80) return 3
  return 4
}

export function Services() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = Boolean(useReducedMotion())

  const [progress, setProgress] = useState<number>(10)
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true)
  const [isInView, setIsInView] = useState<boolean>(false)

  const activeNodeIdx = getActiveNodeIndex(progress)
  const activeStage = PROCESS_STAGES[activeNodeIdx]
  const activeNodeX = NODE_X_COORDS[activeNodeIdx]

  // Observar visibilidad para activar el auto-play solo cuando la sección está en pantalla
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries[0]?.isIntersecting ?? false)
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Ciclo suave automático (0 -> 100) mientras el usuario no interactúe con el slider o los nodos
  useEffect(() => {
    if (!isAutoPlaying || !isInView || prefersReducedMotion) return

    let rafId = 0
    let lastTime = performance.now()
    let holdTimer = 0

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      setProgress((prev) => {
        if (prev >= 100) {
          holdTimer += dt
          if (holdTimer >= 1.4) {
            holdTimer = 0
            return 0
          }
          return 100
        }
        return Math.min(prev + dt * 10, 100)
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isAutoPlaying, isInView, prefersReducedMotion])

  const handleSliderChange = (value: number) => {
    setIsAutoPlaying(false)
    setProgress(value)
  }

  const handleNodeSelect = (idx: number) => {
    setIsAutoPlaying(false)
    const centers = [10, 30, 50, 70, 95]
    setProgress(centers[idx] ?? 50)
  }

  // Progreso normalizado (0..1) por cada segmento entre los 5 nodos horizontales
  const seg12 = clamp(progress / 25, 0, 1)
  const seg23 = clamp((progress - 22) / 26, 0, 1)
  const seg34 = clamp((progress - 48) / 25, 0, 1)
  const seg45 = clamp((progress - 72) / 24, 0, 1)

  // Curva Bézier dinámica desde el nodo activo hacia el globo descriptivo central
  const activeConnectorPath = `M ${activeNodeX} 134 C ${activeNodeX} 166, 480 156, 480 184`

  return (
    <section
      id="proceso"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#06080d] pt-16 pb-20 text-white scroll-mt-12 md:pt-20"
    >
      {/* Grilla arquitectónica de puntos ultra sutil sobre #06080d */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      {/* Glow ambiental profundo en azul marino y verde esmeralda */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,56,101,0.18)_0%,rgba(0,176,116,0.06)_45%,transparent_75%)] blur-[80px]"
      />

      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 mx-auto w-full max-w-[1300px] px-4 sm:px-6"
      >
        {/* Encabezado limpio: únicamente el título principal */}
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <h2 className="text-balance text-3xl font-medium tracking-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-[1.12]">
            Del diagnóstico al crecimiento, sin fricción.
          </h2>
        </div>

        {/* Contenedor del Engine + Lazos Luminosos Externos (Background Flow) */}
        <div className="relative mx-auto max-w-6xl">
          {/* Lazos curvos iluminados por fuera del recuadro (laterales izquierdo y derecho) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-16 top-1/2 -z-0 hidden h-[460px] -translate-y-1/2 lg:block"
          >
            <svg
              viewBox="0 0 1440 460"
              fill="none"
              preserveAspectRatio="none"
              className="size-full"
            >
              <defs>
                <linearGradient id="kwsFiberLeft" x1="0" y1="230" x2="420" y2="230" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#003865" stopOpacity="0.18" />
                  <stop offset="45%" stopColor="#0A4D8C" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#00B074" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="kwsFiberRight" x1="1020" y1="230" x2="1440" y2="230" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00B074" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#0A4D8C" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#003865" stopOpacity="0.18" />
                </linearGradient>
                <filter id="kwsFiberGlow" x="-15%" y="-15%" width="130%" height="130%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Lazos izquierdos */}
              <g filter="url(#kwsFiberGlow)">
                <path
                  d="M -20 35 C 120 75, 140 212, 320 226"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M -20 35 C 120 75, 140 212, 320 226"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="2"
                />
                <path
                  d="M -20 425 C 125 385, 145 248, 320 234"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M -20 425 C 125 385, 145 248, 320 234"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="2"
                />
                <path
                  d="M -20 105 C 90 135, 130 220, 320 230"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="1.2"
                  strokeOpacity="0.5"
                />
                <path
                  d="M -20 358 C 95 328, 130 242, 320 232"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="1.2"
                  strokeOpacity="0.5"
                />
              </g>

              {!prefersReducedMotion && (
                <g stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round">
                  <motion.path
                    d="M -20 35 C 120 75, 140 212, 320 226"
                    strokeDasharray="24 260"
                    animate={{ strokeDashoffset: [284, 0] }}
                    transition={{ duration: 4.2, ease: "linear", repeat: Infinity }}
                    opacity={0.85}
                  />
                  <motion.path
                    d="M -20 425 C 125 385, 145 248, 320 234"
                    strokeDasharray="20 280"
                    animate={{ strokeDashoffset: [300, 0] }}
                    transition={{ duration: 5.0, ease: "linear", repeat: Infinity, delay: 1.2 }}
                    opacity={0.75}
                  />
                </g>
              )}

              {/* Lazos derechos */}
              <g filter="url(#kwsFiberGlow)">
                <path
                  d="M 1120 226 C 1295 212, 1320 75, 1460 45"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M 1120 226 C 1295 212, 1320 75, 1460 45"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="2"
                />
                <path
                  d="M 1120 234 C 1295 248, 1315 390, 1460 425"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M 1120 234 C 1295 248, 1315 390, 1460 425"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="2"
                />
                <path
                  d="M 1120 230 C 1280 230, 1330 315, 1460 355"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="1.2"
                  strokeOpacity="0.5"
                />
              </g>

              {!prefersReducedMotion && (
                <g stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round">
                  <motion.path
                    d="M 1120 226 C 1295 212, 1320 75, 1460 45"
                    strokeDasharray="22 260"
                    animate={{ strokeDashoffset: [282, 0] }}
                    transition={{ duration: 4.5, ease: "linear", repeat: Infinity, delay: 0.6 }}
                    opacity={0.85}
                  />
                  <motion.path
                    d="M 1120 234 C 1295 248, 1315 390, 1460 425"
                    strokeDasharray="24 270"
                    animate={{ strokeDashoffset: [294, 0] }}
                    transition={{ duration: 4.8, ease: "linear", repeat: Infinity, delay: 1.8 }}
                    opacity={0.8}
                  />
                </g>
              )}
            </svg>
          </div>

          {/* Recuadro oscuro principal */}
          <div className="relative z-10 mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#0B101B]/90 shadow-[0_30px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            {/* Barra superior */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#080C15]/80 px-5 py-3.5 sm:px-6">
              <span className="font-mono text-[11px] tracking-wider text-slate-400 sm:text-xs">
                KWS CLIENT PATHWAY // TU CAMINO A LA SOLUCIÓN
              </span>

              <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#00B074]">
                <span className="relative flex size-2 items-center justify-center">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00B074]/60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#00B074]" />
                </span>
                <span>PROCESO ACTIVO</span>
              </div>
            </div>

            {/* Lienzo principal balanceado para entrar en una sola pantalla de escritorio */}
            <div className="relative px-4 pt-6 pb-6 sm:px-6 sm:pt-7 sm:pb-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,176,116,0.08)_0%,rgba(0,56,101,0.08)_50%,transparent_75%)] blur-2xl"
              />

              {/* ====== VISTA DESKTOP (md+): 5 Nodos + Lazo Curvo Dinámico + Único Globo Descriptivo ====== */}
              <div className="relative hidden md:block">
                {/* Zona superior: 5 nodos horizontales y lazos SVG hacia el globo inferior */}
                <div className="relative h-[196px] w-full">
                  <svg
                    viewBox="0 0 960 196"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                  >
                    <defs>
                      <linearGradient id="kwsPathActive" x1="96" y1="54" x2="864" y2="54" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#0A4D8C" />
                        <stop offset="48%" stopColor="#08848A" />
                        <stop offset="100%" stopColor="#00B074" />
                      </linearGradient>
                      <linearGradient id="kwsDropGrad" x1="480" y1="130" x2="480" y2="192" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#0A4D8C" />
                        <stop offset="50%" stopColor="#08848A" />
                        <stop offset="100%" stopColor="#00B074" />
                      </linearGradient>
                      <filter id="kwsPathGlow" x="-10%" y="-35%" width="120%" height="170%">
                        <feGaussianBlur stdDeviation="3.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Pistas base horizontales entre los 5 nodos (y = 54) */}
                    <g stroke="rgba(255,255,255,0.08)" strokeWidth="4" strokeLinecap="round">
                      <path d="M 128 54 L 256 54" />
                      <path d="M 320 54 L 448 54" />
                      <path d="M 512 54 L 640 54" />
                      <path d="M 704 54 L 832 54" />
                    </g>

                    {/* Lazos horizontales iluminados por el progreso del slider */}
                    <g
                      stroke="url(#kwsPathActive)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      filter="url(#kwsPathGlow)"
                    >
                      <path
                        d="M 128 54 L 256 54"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - seg12}
                        opacity={seg12 > 0.01 ? 1 : 0}
                      />
                      <path
                        d="M 320 54 L 448 54"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - seg23}
                        opacity={seg23 > 0.01 ? 1 : 0}
                      />
                      <path
                        d="M 512 54 L 640 54"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - seg34}
                        opacity={seg34 > 0.01 ? 1 : 0}
                      />
                      <path
                        d="M 704 54 L 832 54"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - seg45}
                        opacity={seg45 > 0.01 ? 1 : 0}
                      />
                    </g>

                    {/* Lazo curvo iluminado que enlaza dinámicamente el paso activo con el globo descriptivo */}
                    <g filter="url(#kwsPathGlow)">
                      <path
                        d={activeConnectorPath}
                        stroke="url(#kwsDropGrad)"
                        strokeWidth="6"
                        strokeOpacity="0.28"
                        strokeLinecap="round"
                      />
                      <path
                        d={activeConnectorPath}
                        stroke="url(#kwsDropGrad)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Destellos luminosos recorriendo los lazos activos */}
                    {!prefersReducedMotion && (
                      <g stroke="#a7f3d0" strokeWidth="2.2" strokeLinecap="round">
                        {seg12 > 0.2 && (
                          <motion.path
                            d="M 128 54 L 256 54"
                            strokeDasharray="14 120"
                            animate={{ strokeDashoffset: [134, 0] }}
                            transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
                          />
                        )}
                        {seg23 > 0.2 && (
                          <motion.path
                            d="M 320 54 L 448 54"
                            strokeDasharray="14 120"
                            animate={{ strokeDashoffset: [134, 0] }}
                            transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
                          />
                        )}
                        {seg34 > 0.2 && (
                          <motion.path
                            d="M 512 54 L 640 54"
                            strokeDasharray="14 120"
                            animate={{ strokeDashoffset: [134, 0] }}
                            transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
                          />
                        )}
                        {seg45 > 0.2 && (
                          <motion.path
                            d="M 704 54 L 832 54"
                            strokeDasharray="14 120"
                            animate={{ strokeDashoffset: [134, 0] }}
                            transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
                          />
                        )}
                        <motion.path
                          key={`drop-pulse-${activeNodeIdx}`}
                          d={activeConnectorPath}
                          strokeDasharray="16 260"
                          animate={{ strokeDashoffset: [276, 0] }}
                          transition={{ duration: 1.8, ease: "linear", repeat: Infinity }}
                        />
                      </g>
                    )}

                    {/* Punto conector luminoso llegando al borde superior del globo descriptivo */}
                    <circle cx="480" cy="187" r="4" fill="#00B074" />
                    <circle cx="480" cy="187" r="7.5" fill="#00B074" fillOpacity="0.22" />
                  </svg>

                  {/* 5 Nodos Horizontales Clicables (centrados en y = 54px -> top-[26px]) */}
                  {PROCESS_STAGES.map((stage, idx) => {
                    const Icon = stage.icon
                    const isCurrent = idx === activeNodeIdx
                    const isPassed = idx < activeNodeIdx

                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => handleNodeSelect(idx)}
                        style={{ left: `${NODE_X_PERCENTS[idx]}%` }}
                        className="group absolute top-[26px] z-20 flex w-[144px] -translate-x-1/2 flex-col items-center text-center focus:outline-none cursor-pointer"
                      >
                        <div
                          className={cn(
                            "relative flex size-14 items-center justify-center rounded-xl border bg-[#111827] transition-all duration-300",
                            isCurrent
                              ? "scale-105 border-[#00B074] text-[#00B074] shadow-[0_0_26px_rgba(0,176,116,0.35)]"
                              : isPassed
                                ? "border-[#00B074]/45 text-emerald-300 shadow-[0_0_12px_rgba(0,176,116,0.12)]"
                                : "border-white/10 text-slate-400 group-hover:border-white/25 group-hover:text-slate-200"
                          )}
                        >
                          {isCurrent && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1 rounded-[14px] border border-[#00B074]/35 animate-pulse"
                            />
                          )}
                          <Icon className="size-6" />
                        </div>

                        <span
                          className={cn(
                            "mt-2.5 text-xs font-medium leading-tight transition-colors duration-200",
                            isCurrent
                              ? "text-white"
                              : isPassed
                                ? "text-slate-200"
                                : "text-slate-400 group-hover:text-slate-200"
                          )}
                        >
                          {stage.label}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 text-[10px] leading-tight transition-colors duration-200",
                            isCurrent ? "text-[#00B074]/90" : "text-slate-500"
                          )}
                        >
                          {stage.subtitle}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Único Globo Descriptivo Limpio conectado dinámicamente al paso activo */}
                <div className="relative z-20 mx-auto -mt-1 max-w-2xl rounded-xl border border-[#00B074]/30 bg-[#0F1624]/95 px-6 py-5 shadow-[0_14px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(0,176,116,0.08)]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeStage.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="text-center"
                    >
                      <div className="mb-2 flex items-center justify-center gap-2">
                        <span className="font-mono text-xs font-medium text-[#00B074]">
                          0{activeStage.id}
                        </span>
                        <span className="text-white/20">·</span>
                        <h3 className="text-base font-medium tracking-tight text-white">
                          {activeStage.label}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-300">
                        {activeStage.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* ====== VISTA MOBILE (< md): Flujo Vertical Limpio + Único Globo Descriptivo ====== */}
              <div className="flex flex-col gap-4 md:hidden">
                <div className="relative pl-1">
                  {PROCESS_STAGES.map((stage, idx) => {
                    const Icon = stage.icon
                    const isCurrent = idx === activeNodeIdx
                    const isPassed = idx < activeNodeIdx
                    const isLast = idx === PROCESS_STAGES.length - 1

                    return (
                      <div key={`mob-stage-${stage.id}`} className="relative flex items-start gap-3.5">
                        {!isLast && (
                          <div
                            aria-hidden="true"
                            className="absolute left-5 top-11 bottom-0 w-0.5 -translate-x-1/2 bg-white/10"
                          >
                            <div
                              className="w-full bg-gradient-to-b from-[#0A4D8C] to-[#00B074] transition-all duration-300"
                              style={{
                                height: isPassed ? "100%" : isCurrent ? "55%" : "0%",
                              }}
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleNodeSelect(idx)}
                          className={cn(
                            "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-xl border bg-[#111827] transition-all duration-300",
                            isCurrent
                              ? "border-[#00B074] text-[#00B074] shadow-[0_0_18px_rgba(0,176,116,0.3)]"
                              : isPassed
                                ? "border-[#00B074]/45 text-emerald-300"
                                : "border-white/10 text-slate-400"
                          )}
                        >
                          <Icon className="size-4.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleNodeSelect(idx)}
                          className={cn(
                            "mb-2.5 flex-1 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-200",
                            isCurrent
                              ? "border-[#00B074]/45 bg-[#111827]/95"
                              : "border-white/10 bg-[#0F1624]/60"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={cn("text-xs font-medium", isCurrent ? "text-white" : "text-slate-300")}>
                              {stage.label}
                            </span>
                            <span className="font-mono text-[10px] text-[#00B074]">
                              0{idx + 1}
                            </span>
                          </div>
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {stage.subtitle}
                          </span>
                        </button>
                      </div>
                    )
                  })}
                </div>

                {/* Único Globo Descriptivo Mobile */}
                <div className="rounded-xl border border-[#00B074]/30 bg-[#0F1624] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-mono text-xs font-medium text-[#00B074]">
                      0{activeStage.id}
                    </span>
                    <span className="text-white/20">·</span>
                    <h3 className="text-sm font-medium text-white">
                      {activeStage.label}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {activeStage.description}
                  </p>
                </div>
              </div>

              {/* Slider Interactivo Real en Píldora Flotante */}
              <div className="mt-6 flex justify-center">
                <div className="w-full max-w-[360px] rounded-full border border-white/10 bg-[#0F1624] px-5 py-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex-1 text-center font-mono text-[11px] text-slate-300">
                      ← Desliza para recorrer el proceso →
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((v) => !v)}
                      aria-label={isAutoPlaying ? "Pausar recorrido automático" : "Reanudar recorrido automático"}
                      title={isAutoPlaying ? "Pausar recorrido" : "Reanudar recorrido"}
                      className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-[#00B074]/50 hover:text-[#00B074] cursor-pointer"
                    >
                      {isAutoPlaying ? <Pause className="size-2.5" /> : <Play className="size-2.5" />}
                    </button>
                  </div>

                  {/* Barra customizada en degradado #003865 -> #00B074 + manejador circular con halo esmeralda */}
                  <div className="relative flex h-5 items-center">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#003865] via-[#067a7e] to-[#00B074]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      style={{ left: `${progress}%` }}
                      className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    >
                      <span className="flex size-4 items-center justify-center rounded-full border-2 border-[#00B074] bg-white shadow-[0_0_14px_rgba(0,176,116,0.85)]">
                        <span className="size-1.5 rounded-full bg-[#00B074]" />
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round(progress)}
                      aria-label="Recorrer las 5 etapas del proceso de trabajo"
                      onPointerDown={() => setIsAutoPlaying(false)}
                      onChange={(e) => handleSliderChange(Number(e.target.value))}
                      className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default Services
