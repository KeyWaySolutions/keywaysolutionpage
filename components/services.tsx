"use client"

import { useState } from "react"
import { motion, useReducedMotion, type MotionStyle } from "framer-motion"
import {
  MessageSquare,
  Compass,
  Code2,
  Rocket,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ProcessStage {
  id: number
  label: string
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
    description:
      "Escuchamos tu idea y relevamos cómo opera tu negocio hoy. En una reunión inicial sin costo identificamos los cuellos de botella reales y definimos el objetivo concreto del proyecto.",
    icon: MessageSquare,
  },
  {
    id: 2,
    label: "Planteamos el plan",
    description:
      "Bajamos la solución a tierra en una propuesta clara: alcance definido, prototipo visual antes de programar, plazos reales y presupuesto cerrado sin sorpresas.",
    icon: Compass,
  },
  {
    id: 3,
    label: "Construimos juntos",
    description:
      "Desarrollamos en etapas cortas con avances semanales que podés ver y probar en vivo. Ajustamos detalles sobre la marcha con comunicación directa con el equipo.",
    icon: Code2,
  },
  {
    id: 4,
    label: "Entregamos tu solución",
    description:
      "Publicamos la solución en producción de forma segura, capacitamos a tu equipo para que la use sin fricción y te acompañamos con soporte post-lanzamiento.",
    icon: Rocket,
  },
  {
    id: 5,
    label: "Tu negocio crece",
    description:
      "Tu operación queda ordenada, automatizada y lista para escalar. Ahorrás horas de tareas manuales y contás con una base tecnológica sólida para seguir sumando mejoras.",
    icon: TrendingUp,
  },
]

// Posiciones X (en porcentaje y coordenadas sobre viewBox 0..960) de los 5 nodos horizontales
const NODE_X_PERCENTS = [10, 30, 50, 70, 90]
const NODE_X_COORDS = [96, 288, 480, 672, 864]

// Coordenadas calibradas del grafo serpentino (S-Curve) para mobile sobre viewBox 340x244
const MOBILE_NODES = [
  { x: 82, y: 26 },
  { x: 238, y: 26 },
  { x: 238, y: 106 },
  { x: 102, y: 106 },
  { x: 170, y: 182 },
] as const

const MOBILE_SEGMENTS = [
  "M 82 26 L 238 26",
  "M 238 26 C 324 26, 324 106, 238 106",
  "M 238 106 L 102 106",
  "M 102 106 C 14 106, 14 182, 170 182",
] as const

interface ServicesProps {
  portalMode?: boolean
  contentStyle?: MotionStyle
}

export function Services({ portalMode = false, contentStyle }: ServicesProps = {}) {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [activeNodeIdx, setActiveNodeIdx] = useState<number>(0)

  const activeStage = PROCESS_STAGES[activeNodeIdx]
  const activeNodeX = NODE_X_COORDS[activeNodeIdx]

  const handleNodeSelect = (idx: number) => {
    setActiveNodeIdx(idx)
  }

  // Segmentos horizontales iluminados hasta el nodo activo
  const seg12 = activeNodeIdx >= 1 ? 1 : 0
  const seg23 = activeNodeIdx >= 2 ? 1 : 0
  const seg34 = activeNodeIdx >= 3 ? 1 : 0
  const seg45 = activeNodeIdx >= 4 ? 1 : 0

  // Curva Bézier dinámica que nace limpia debajo del título del nodo activo hacia el globo central
  const activeConnectorPath = `M ${activeNodeX} 122 C ${activeNodeX} 154, 480 148, 480 176`

  return (
    <section
      id={portalMode ? undefined : "proceso"}
      className={cn(
        "relative overflow-hidden bg-[#06080d] text-white",
        portalMode
          ? "flex h-full w-full items-start justify-center overflow-y-auto pt-[84px] pb-[24px] md:items-center md:pt-16 md:pb-6"
          : "pt-[96px] pb-[80px] scroll-mt-12 md:pt-20"
      )}
    >
      {/* Grilla arquitectónica de puntos ultra sutil sobre #06080d */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      {/* Glow ambiental profundo en azul marino y verde esmeralda */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[500px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,56,101,0.18)_0%,rgba(0,176,116,0.06)_45%,transparent_75%)] blur-[80px]"
      />

      {/* Difuminado inferior únicamente sobre el fondo decorativo en desktop (z-10, siempre debajo de la tarjeta z-20) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-32 bg-gradient-to-t from-[#06080d] to-transparent md:block"
      />

      <motion.div
        style={contentStyle}
        className={cn(
          "relative z-20 mx-auto w-full max-w-[1300px] px-4 sm:px-6",
          portalMode && "md:my-auto will-change-transform"
        )}
      >
        {/* Encabezado limpio: separado claramente del navbar fijo y del recuadro en mobile */}
        <div className={cn("mx-auto max-w-3xl text-center", portalMode ? "mb-3 md:mb-7" : "mb-8 sm:mb-10")}>
          <h2 className="text-balance text-2xl leading-tight font-medium tracking-tight text-white md:text-[2.6rem] md:leading-[1.12]">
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
            <div className="flex items-center justify-start border-b border-white/10 bg-[#080C15]/80 px-4 py-2.5 sm:px-6 md:py-3.5">
              <span className="font-mono text-[10px] tracking-wider text-slate-400 sm:text-xs">
                KWS CLIENT PATHWAY // TU CAMINO A LA SOLUCIÓN
              </span>
            </div>

            {/* Lienzo principal balanceado sin barra inferior */}
            <div className="relative px-3.5 pt-3.5 pb-4 sm:px-6 md:pt-7 md:pb-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,176,116,0.08)_0%,rgba(0,56,101,0.08)_50%,transparent_75%)] blur-2xl"
              />

              {/* ====== VISTA DESKTOP (md+): 5 Nodos + Lazo Curvo Dinámico + Único Globo Descriptivo ====== */}
              <div className="relative hidden md:block">
                {/* Zona superior: 5 nodos horizontales y lazos SVG hacia el globo inferior */}
                <div className="relative h-[186px] w-full">
                  <svg
                    viewBox="0 0 960 186"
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
                      <linearGradient id="kwsDropGrad" x1="480" y1="120" x2="480" y2="182" gradientUnits="userSpaceOnUse">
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
                    <circle cx="480" cy="178" r="4" fill="#00B074" />
                    <circle cx="480" cy="178" r="7.5" fill="#00B074" fillOpacity="0.22" />
                  </svg>

                  {/* 5 Nodos Horizontales Clicables y con Hover (ícono + título limpio, centrados en y = 54px -> top-[26px]) */}
                  {PROCESS_STAGES.map((stage, idx) => {
                    const Icon = stage.icon
                    const isCurrent = idx === activeNodeIdx
                    const isPassed = idx < activeNodeIdx

                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => handleNodeSelect(idx)}
                        onMouseEnter={() => handleNodeSelect(idx)}
                        onFocus={() => handleNodeSelect(idx)}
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
                      </button>
                    )
                  })}
                </div>

                {/* Único Globo Descriptivo Limpio conectado dinámicamente al paso activo */}
                <div className="relative z-20 mx-auto -mt-1 max-w-2xl rounded-xl border border-[#00B074]/30 bg-[#0F1624]/95 px-6 py-5 shadow-[0_14px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(0,176,116,0.08)]">
                  <motion.div
                    key={activeStage.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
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
                </div>
              </div>

              {/* ====== VISTA MOBILE (< md): Grafo Visual Compacto en Curva Serpentina (S-Curve) ====== */}
              <div className="flex flex-col md:hidden">
                <div className="relative mx-auto h-[244px] w-full max-w-[340px]">
                  <svg
                    viewBox="0 0 340 244"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="kwsMobilePathActive"
                        x1="40"
                        y1="26"
                        x2="300"
                        y2="240"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#0A4D8C" />
                        <stop offset="50%" stopColor="#08848A" />
                        <stop offset="100%" stopColor="#00B074" />
                      </linearGradient>
                      <filter
                        id="kwsMobileGlow"
                        x="-15%"
                        y="-15%"
                        width="130%"
                        height="130%"
                      >
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Pista continua base tenue en curva S */}
                    <g
                      stroke="rgba(255,255,255,0.09)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    >
                      {MOBILE_SEGMENTS.map((d, idx) => (
                        <path key={`m-base-${idx}`} d={d} />
                      ))}
                      <path d="M 170 220 L 170 242" />
                    </g>

                    {/* Segmentos iluminados hasta el nodo activo */}
                    <g
                      stroke="url(#kwsMobilePathActive)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      filter="url(#kwsMobileGlow)"
                    >
                      {MOBILE_SEGMENTS.map((d, idx) => {
                        const isLit = activeNodeIdx > idx
                        return (
                          <motion.path
                            key={`m-active-${idx}`}
                            d={d}
                            initial={false}
                            animate={{
                              pathLength: isLit ? 1 : 0,
                              opacity: isLit ? 1 : 0,
                            }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.38,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        )
                      })}
                      {/* Haz corto vertical (h-6) desde el nodo central hacia la caja de descripción */}
                      <path
                        d="M 170 220 L 170 242"
                        stroke="#00B074"
                        strokeWidth="3"
                      />
                    </g>

                    {/* Pulsos luminosos viajeros en #00B074 sobre los tramos activos */}
                    {!prefersReducedMotion && (
                      <g
                        stroke="#a7f3d0"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      >
                        {MOBILE_SEGMENTS.map((d, idx) =>
                          activeNodeIdx > idx ? (
                            <motion.path
                              key={`m-pulse-${idx}`}
                              d={d}
                              strokeDasharray="16 180"
                              animate={{ strokeDashoffset: [196, 0] }}
                              transition={{
                                duration: 1.8,
                                ease: "linear",
                                repeat: Infinity,
                                delay: idx * 0.25,
                              }}
                            />
                          ) : null
                        )}
                      </g>
                    )}

                    {/* Punto luminoso de conexión sobre la caja de descripción */}
                    <circle cx="170" cy="240" r="3.5" fill="#00B074" />
                    <circle
                      cx="170"
                      cy="240"
                      r="7"
                      fill="#00B074"
                      fillOpacity="0.22"
                    />
                  </svg>

                  {/* 5 Nodos táctiles compactos (w-11 h-11) dispuestos en 3 niveles sin chocar con las curvas */}
                  {PROCESS_STAGES.map((stage, idx) => {
                    const Icon = stage.icon
                    const pos = MOBILE_NODES[idx]
                    const isCurrent = idx === activeNodeIdx
                    const isPassed = idx < activeNodeIdx

                    return (
                      <button
                        key={`mob-node-${stage.id}`}
                        type="button"
                        onClick={() => handleNodeSelect(idx)}
                        style={{
                          left: `${(pos.x / 340) * 100}%`,
                          top: `${pos.y - 22}px`,
                        }}
                        aria-label={`Paso 0${stage.id}: ${stage.label}`}
                        aria-pressed={isCurrent}
                        className="group absolute z-20 flex w-[104px] -translate-x-1/2 cursor-pointer flex-col items-center text-center focus:outline-none"
                      >
                        <div
                          className={cn(
                            "relative flex h-11 w-11 items-center justify-center rounded-xl border bg-[#111827] transition-all duration-300",
                            isCurrent
                              ? "scale-105 border-[#00B074] text-[#00B074] shadow-[0_0_20px_rgba(0,176,116,0.38)]"
                              : isPassed
                                ? "border-[#00B074]/50 text-emerald-300 shadow-[0_0_10px_rgba(0,176,116,0.14)]"
                                : "border-white/12 text-slate-400"
                          )}
                        >
                          {isCurrent && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1 rounded-[14px] border border-[#00B074]/35 animate-pulse"
                            />
                          )}
                          <Icon className="h-[19px] w-[19px]" />
                        </div>

                        <span
                          className={cn(
                            "mt-1 max-w-[96px] text-center text-[11px] font-medium leading-tight transition-colors duration-200",
                            isCurrent
                              ? "text-white"
                              : isPassed
                                ? "text-slate-200"
                                : "text-slate-400"
                          )}
                        >
                          {stage.label}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Caja de descripción compacta con altura fija (cero saltos y cero recorte inferior) */}
                <div className="relative z-20 -mt-0.5 flex min-h-[106px] flex-col justify-center rounded-xl border border-[#00B074]/30 bg-[#0F1624]/95 px-4 py-3.5 text-center shadow-[0_12px_32px_rgba(0,0,0,0.45),0_0_20px_rgba(0,176,116,0.08)]">
                  <motion.div
                    key={`mob-desc-${activeStage.id}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    <div className="mb-1 flex items-center justify-center gap-1.5">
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
                  </motion.div>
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
