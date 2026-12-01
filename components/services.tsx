"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  FileInput,
  Cpu,
  BrainCircuit,
  GitBranch,
  Database,
  Megaphone,
  Globe,
  ShoppingCart,
  ShieldCheck,
  TrendingUp,
  Building2,
  Server,
  Sliders,
  RefreshCw,
  BarChart3,
  ArrowRight,
  Play,
  Pause,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

type TabId = "web" | "ai" | "erp"

interface PathwayNode {
  label: string
  shortLabel: string
  icon: LucideIcon
  cliStatus: string
}

interface CommercialCard {
  title: string
  description: string
}

interface TabConfig {
  id: TabId
  tabLabel: string
  shortTabLabel: string
  nodes: [PathwayNode, PathwayNode, PathwayNode, PathwayNode, PathwayNode]
  metrics: string[]
  cliCommandBase: string
  cliCommandHighlight: string
  commercialCards: [CommercialCard, CommercialCard, CommercialCard]
}

const TABS: TabConfig[] = [
  {
    id: "web",
    tabLabel: "[ 01 // Soluciones Web ]",
    shortTabLabel: "01 // Web",
    nodes: [
      {
        label: "Tráfico & Ads",
        shortLabel: "Tráfico & Ads",
        icon: Megaphone,
        cliStatus: "Routing Ads Traffic...",
      },
      {
        label: "Landing / Web Edge",
        shortLabel: "Web Edge",
        icon: Globe,
        cliStatus: "Rendering Edge SSR...",
      },
      {
        label: "Catálogo & Checkout",
        shortLabel: "Checkout",
        icon: ShoppingCart,
        cliStatus: "Syncing Cart & Catalog...",
      },
      {
        label: "Pasarela Segura",
        shortLabel: "Pasarela",
        icon: ShieldCheck,
        cliStatus: "Validating Payment TLS...",
      },
      {
        label: "Conversión & Stock",
        shortLabel: "Conversión",
        icon: TrendingUp,
        cliStatus: "--optimized",
      },
    ],
    metrics: [
      "Conversión: +210%",
      "Uptime: 99.98%",
      "Carga inicial: <0.8s",
    ],
    cliCommandBase: "kws-web-deploy --edge",
    cliCommandHighlight: "--optimized",
    commercialCards: [
      {
        title: "Landing Page",
        description:
          "Captación rápida y conversión directa de campañas en redes sociales y Google Ads con velocidad instantánea.",
      },
      {
        title: "Web Corporativa",
        description:
          "Autoridad B2B, arquitectura clara de servicios y presencia institucional sólida que genera confianza inmediata.",
      },
      {
        title: "E-commerce",
        description:
          "Ventas automatizadas 24/7 con pasarelas seguras, gestión de envíos y control de stock sincronizado en vivo.",
      },
    ],
  },
  {
    id: "ai",
    tabLabel: "[ 02 // Automatización & IA ]",
    shortTabLabel: "02 // IA",
    nodes: [
      {
        label: "Entrada de Datos",
        shortLabel: "Entrada",
        icon: FileInput,
        cliStatus: "Ingesting...",
      },
      {
        label: "Motor de Procesamiento .NET",
        shortLabel: "Motor .NET",
        icon: Cpu,
        cliStatus: "Processing .NET...",
      },
      {
        label: "AI Orchestration (RAG)",
        shortLabel: "AI RAG",
        icon: BrainCircuit,
        cliStatus: "RAG Reasoning...",
      },
      {
        label: "Flujo de Acción Autónomo",
        shortLabel: "Acción Auto",
        icon: GitBranch,
        cliStatus: "Executing Action...",
      },
      {
        label: "Core DB & ERP",
        shortLabel: "Core DB",
        icon: Database,
        cliStatus: "--success",
      },
    ],
    metrics: [
      "Eficiencia: +340%",
      "1.2M Eventos/día",
      "Tiempo de respuesta: 14ms",
    ],
    cliCommandBase: "kws-ai-agent --exec",
    cliCommandHighlight: "--success",
    commercialCards: [
      {
        title: "Agentes Autónomos & RAG",
        description:
          "Asistentes entrenados con tu base privada para atender clientes, calificar leads y resolver consultas 24/7.",
      },
      {
        title: "Automatización de Flujos Operativos",
        description:
          "Pipelines autónomos que leen documentos, clasifican correos y ejecutan tareas repetitivas sin intervención manual.",
      },
      {
        title: "Integración con APIs y LLMs",
        description:
          "Orquestación segura de modelos de inteligencia artificial conectados en tiempo real a tus sistemas y bases de datos.",
      },
    ],
  },
  {
    id: "erp",
    tabLabel: "[ 03 // Sistemas ERP/CRM ]",
    shortTabLabel: "03 // ERP/CRM",
    nodes: [
      {
        label: "Áreas Operativas",
        shortLabel: "Operaciones",
        icon: Building2,
        cliStatus: "Collecting Ops Inputs...",
      },
      {
        label: "API Core .NET",
        shortLabel: "API .NET",
        icon: Server,
        cliStatus: "Validating API Core...",
      },
      {
        label: "Reglas de Negocio",
        shortLabel: "Reglas",
        icon: Sliders,
        cliStatus: "Applying Business Rules...",
      },
      {
        label: "Sincronización Real-Time",
        shortLabel: "Sync Live",
        icon: RefreshCw,
        cliStatus: "Broadcasting Real-Time...",
      },
      {
        label: "SQL Server & BI",
        shortLabel: "SQL & BI",
        icon: BarChart3,
        cliStatus: "--verified",
      },
    ],
    metrics: [
      "Errores manuales: -92%",
      "Procesos unificados: 100%",
      "Trazabilidad: Real-Time",
    ],
    cliCommandBase: "kws-erp-sync --nodes=all",
    cliCommandHighlight: "--verified",
    commercialCards: [
      {
        title: "Gestión a Medida sin Planillas",
        description:
          "Reemplazamos planillas compartidas y procesos dispersos por un sistema exclusivo moldeado a tu operación.",
      },
      {
        title: "Centralización de Equipos y Datos",
        description:
          "Un único núcleo operativo con roles jerárquicos, permisos granulares y sincronización instantánea entre áreas.",
      },
      {
        title: "Reportes y Trazabilidad en Tiempo Real",
        description:
          "Tableros ejecutivos, auditoría completa y métricas confiables para tomar decisiones comerciales sin demoras.",
      },
    ],
  },
]

// Posiciones X (en viewBox 0..960) de los 5 nodos horizontales en Desktop
const NODE_X_PERCENTS = [9.5, 28, 50, 71, 90.5]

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

  const [activeTab, setActiveTab] = useState<TabId>("ai")
  const [progress, setProgress] = useState<number>(52)
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true)
  const [isInView, setIsInView] = useState<boolean>(false)

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[1]
  const activeNodeIdx = getActiveNodeIndex(progress)
  const activeNode = currentTab.nodes[activeNodeIdx]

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

  // Ciclo suave automático (0 -> 100) mientras el usuario no manipule el slider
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
          if (holdTimer >= 1.1) {
            holdTimer = 0
            return 0
          }
          return 100
        }
        // Recorre 0 -> 100 en ~8.5 segundos
        return Math.min(prev + dt * 11.8, 100)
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

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId)
    if (isAutoPlaying) {
      setProgress(12)
    }
  }

  // Progreso normalizado (0..1) por cada segmento del grafo
  const seg12 = clamp(progress / 25, 0, 1)
  const seg23 = clamp((progress - 22) / 26, 0, 1)
  const seg34 = clamp((progress - 48) / 25, 0, 1)
  const seg45 = clamp((progress - 72) / 24, 0, 1)
  const branchProgress = clamp((progress - 24) / 48, 0, 1)

  const isCompleted = progress >= 80

  return (
    <section
      id="servicios"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#06080d] py-24 sm:py-32 text-white"
    >
      {/* Grilla arquitectónica de puntos ultra sutil sobre #06080d */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      {/* Glow ambiental profundo en azul marino y verde esmeralda */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,56,101,0.18)_0%,rgba(0,176,116,0.06)_45%,transparent_75%)] blur-[80px]"
      />

      <div className="relative z-10 mx-auto max-w-[1300px] px-4 sm:px-6">
        {/* 1. Encabezado sobrio y centrado */}
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
          <span className="inline-block font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#00B074]">
            02 // ARQUITECTURA DE SOLUCIONES
          </span>
          <h2 className="mt-3 text-balance text-3xl font-medium tracking-tight text-white sm:text-4xl md:text-5xl">
            Ingeniería diseñada para escalar tu operación.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-slate-400 sm:text-base">
            Explora cómo diseñamos y conectamos cada capa de tu ecosistema digital.
          </p>
        </div>

        {/* 2. Zona del Engine + Conductos Animados Externos (Background Flow) */}
        <div className="relative mx-auto max-w-6xl">
          {/* Conductos SVG orgánicos tipo fibra óptica fluyendo por detrás hacia ambos costados */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-16 top-1/2 -z-0 hidden h-[540px] -translate-y-1/2 lg:block"
          >
            <svg
              viewBox="0 0 1440 540"
              fill="none"
              preserveAspectRatio="none"
              className="size-full"
            >
              <defs>
                <linearGradient id="kwsFiberLeft" x1="0" y1="270" x2="420" y2="270" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#003865" stopOpacity="0.18" />
                  <stop offset="45%" stopColor="#0A4D8C" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#00B074" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="kwsFiberRight" x1="1020" y1="270" x2="1440" y2="270" gradientUnits="userSpaceOnUse">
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

              {/* Conductos izquierdos convergiendo hacia el Engine */}
              <g filter="url(#kwsFiberGlow)">
                <path
                  d="M -20 40 C 120 80, 140 250, 320 265"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M -20 40 C 120 80, 140 250, 320 265"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="2"
                />
                <path
                  d="M -20 495 C 125 450, 145 290, 320 275"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M -20 495 C 125 450, 145 290, 320 275"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="2"
                />
                <path
                  d="M -20 120 C 90 155, 130 258, 320 269"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="1.2"
                  strokeOpacity="0.5"
                />
                <path
                  d="M -20 420 C 95 385, 130 282, 320 272"
                  stroke="url(#kwsFiberLeft)"
                  strokeWidth="1.2"
                  strokeOpacity="0.5"
                />
              </g>

              {/* Destellos animados recorriendo los conductos izquierdos */}
              {!prefersReducedMotion && (
                <g stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round">
                  <motion.path
                    d="M -20 40 C 120 80, 140 250, 320 265"
                    strokeDasharray="24 260"
                    animate={{ strokeDashoffset: [284, 0] }}
                    transition={{ duration: 4.2, ease: "linear", repeat: Infinity }}
                    opacity={0.85}
                  />
                  <motion.path
                    d="M -20 495 C 125 450, 145 290, 320 275"
                    strokeDasharray="20 280"
                    animate={{ strokeDashoffset: [300, 0] }}
                    transition={{ duration: 5.0, ease: "linear", repeat: Infinity, delay: 1.2 }}
                    opacity={0.75}
                  />
                </g>
              )}

              {/* Conductos derechos emergiendo desde el Engine */}
              <g filter="url(#kwsFiberGlow)">
                <path
                  d="M 1120 265 C 1295 250, 1320 90, 1460 55"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M 1120 265 C 1295 250, 1320 90, 1460 55"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="2"
                />
                <path
                  d="M 1120 275 C 1295 290, 1315 455, 1460 495"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                />
                <path
                  d="M 1120 275 C 1295 290, 1315 455, 1460 495"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="2"
                />
                <path
                  d="M 1120 270 C 1280 270, 1330 370, 1460 415"
                  stroke="url(#kwsFiberRight)"
                  strokeWidth="1.2"
                  strokeOpacity="0.5"
                />
              </g>

              {/* Destellos animados recorriendo los conductos derechos */}
              {!prefersReducedMotion && (
                <g stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round">
                  <motion.path
                    d="M 1120 265 C 1295 250, 1320 90, 1460 55"
                    strokeDasharray="22 260"
                    animate={{ strokeDashoffset: [282, 0] }}
                    transition={{ duration: 4.5, ease: "linear", repeat: Infinity, delay: 0.6 }}
                    opacity={0.85}
                  />
                  <motion.path
                    d="M 1120 275 C 1295 290, 1315 455, 1460 495"
                    strokeDasharray="24 270"
                    animate={{ strokeDashoffset: [294, 0] }}
                    transition={{ duration: 4.8, ease: "linear", repeat: Infinity, delay: 1.8 }}
                    opacity={0.8}
                  />
                </g>
              )}
            </svg>
          </div>

          {/* Ventana Principal del KWS Pathway Engine */}
          <div className="relative z-10 mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#0B101B]/90 shadow-[0_30px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            {/* Barra superior técnica */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#080C15]/80 px-5 py-3.5 sm:px-6">
              <span className="font-mono text-[11px] tracking-wider text-slate-400 sm:text-xs">
                KWS PATHWAY ENGINE // LIVE RUNTIME v3.0
              </span>

              <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#00B074]">
                <span className="relative flex size-2 items-center justify-center">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00B074]/60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#00B074]" />
                </span>
                <span>SYSTEM READY</span>
              </div>
            </div>

            {/* Navegación por 3 Pestañas (Tabs) */}
            <div
              role="tablist"
              aria-label="Categorías de arquitectura KWS"
              className="grid grid-cols-3 border-b border-white/10 bg-[#0A0F1A]/70 px-2 sm:flex sm:items-center sm:justify-center sm:gap-8 sm:px-6"
            >
              {TABS.map((tab) => {
                const isActive = tab.id === activeTab
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      "relative py-3.5 text-center font-mono text-[11px] transition-colors duration-200 sm:px-2 sm:text-xs cursor-pointer",
                      isActive
                        ? "text-white font-medium"
                        : "text-slate-400 hover:text-slate-200"
                    )}
                  >
                    <span className="hidden sm:inline">{tab.tabLabel}</span>
                    <span className="sm:hidden">{tab.shortTabLabel}</span>

                    {isActive && (
                      <motion.span
                        layoutId="pathway-active-tab"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-[#00B074] shadow-[0_0_12px_#00B074]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* 3. Lienzo del Grafo Interactivo */}
            <div className="relative px-4 pt-6 pb-7 sm:px-6 sm:pt-7 sm:pb-8">
              {/* Sutil resplandor radial interno detrás del flujo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,176,116,0.08)_0%,rgba(0,56,101,0.08)_50%,transparent_75%)] blur-2xl"
              />

              {/* ====== VISTA DESKTOP (md+): Grafo Horizontal con Ramificaciones Superior e Inferior ====== */}
              <div className="relative hidden md:block h-[390px] w-full">
                {/* Rutas SVG animadas conectando los 5 nodos + rama superior (métricas) + rama inferior (CLI) */}
                <svg
                  viewBox="0 0 960 390"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 size-full"
                >
                  <defs>
                    <linearGradient id="kwsPathActive" x1="80" y1="195" x2="880" y2="195" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#0A4D8C" />
                      <stop offset="45%" stopColor="#08848A" />
                      <stop offset="100%" stopColor="#00B074" />
                    </linearGradient>
                    <linearGradient id="kwsBranchGrad" x1="268" y1="195" x2="555" y2="76" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#0A4D8C" />
                      <stop offset="55%" stopColor="#08848A" />
                      <stop offset="100%" stopColor="#00B074" />
                    </linearGradient>
                    <filter id="kwsPathGlow" x="-10%" y="-25%" width="120%" height="150%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Pistas base sutiles */}
                  <g stroke="rgba(255,255,255,0.08)" strokeWidth="4" strokeLinecap="round">
                    <path d="M 122 195 L 236 195" />
                    <path d="M 300 195 L 448 195" />
                    <path d="M 512 195 L 650 195" />
                    <path d="M 714 195 L 838 195" />
                    {/* Rama superior hacia Tarjeta de Métricas */}
                    <path d="M 294 195 C 380 195, 395 62, 594 62" />
                    {/* Rama inferior hacia Mini Terminal CLI */}
                    <path d="M 294 195 C 380 195, 395 330, 594 330" />
                  </g>

                  {/* Rutas luminosas activadas dinámicamente por el progreso del slider */}
                  <g
                    stroke="url(#kwsPathActive)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    filter="url(#kwsPathGlow)"
                  >
                    <path
                      d="M 122 195 L 236 195"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - seg12}
                      opacity={seg12 > 0.01 ? 1 : 0}
                    />
                    <path
                      d="M 300 195 L 448 195"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - seg23}
                      opacity={seg23 > 0.01 ? 1 : 0}
                    />
                    <path
                      d="M 512 195 L 650 195"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - seg34}
                      opacity={seg34 > 0.01 ? 1 : 0}
                    />
                    <path
                      d="M 714 195 L 838 195"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - seg45}
                      opacity={seg45 > 0.01 ? 1 : 0}
                    />
                  </g>

                  {/* Ramificaciones superior e inferior activadas desde el Nodo 2 */}
                  <g
                    stroke="url(#kwsBranchGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    filter="url(#kwsPathGlow)"
                  >
                    <path
                      d="M 294 195 C 380 195, 395 62, 594 62"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - branchProgress}
                      opacity={branchProgress > 0.01 ? 0.95 : 0}
                    />
                    <path
                      d="M 294 195 C 380 195, 395 330, 594 330"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - branchProgress}
                      opacity={branchProgress > 0.01 ? 0.95 : 0}
                    />
                  </g>

                  {/* Destellos de pulso recorriendo los conductos iluminados */}
                  {!prefersReducedMotion && (
                    <g stroke="#a7f3d0" strokeWidth="2.2" strokeLinecap="round">
                      {seg12 > 0.2 && (
                        <motion.path
                          d="M 122 195 L 236 195"
                          strokeDasharray="14 110"
                          animate={{ strokeDashoffset: [124, 0] }}
                          transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
                        />
                      )}
                      {seg23 > 0.2 && (
                        <motion.path
                          d="M 300 195 L 448 195"
                          strokeDasharray="14 140"
                          animate={{ strokeDashoffset: [154, 0] }}
                          transition={{ duration: 1.5, ease: "linear", repeat: Infinity }}
                        />
                      )}
                      {seg34 > 0.2 && (
                        <motion.path
                          d="M 512 195 L 650 195"
                          strokeDasharray="14 130"
                          animate={{ strokeDashoffset: [144, 0] }}
                          transition={{ duration: 1.5, ease: "linear", repeat: Infinity }}
                        />
                      )}
                      {seg45 > 0.2 && (
                        <motion.path
                          d="M 714 195 L 838 195"
                          strokeDasharray="14 120"
                          animate={{ strokeDashoffset: [134, 0] }}
                          transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
                        />
                      )}
                      {branchProgress > 0.35 && (
                        <>
                          <motion.path
                            d="M 294 195 C 380 195, 395 62, 594 62"
                            strokeDasharray="16 280"
                            animate={{ strokeDashoffset: [296, 0] }}
                            transition={{ duration: 2.2, ease: "linear", repeat: Infinity }}
                          />
                          <motion.path
                            d="M 294 195 C 380 195, 395 330, 594 330"
                            strokeDasharray="16 280"
                            animate={{ strokeDashoffset: [296, 0] }}
                            transition={{ duration: 2.4, ease: "linear", repeat: Infinity, delay: 0.4 }}
                          />
                        </>
                      )}
                    </g>
                  )}

                  {/* Pequeñas flechas direccionales en las llegadas */}
                  <g fill={branchProgress > 0.85 ? "#00B074" : "rgba(255,255,255,0.22)"}>
                    <polygon points="592,57 601,62 592,67" />
                    <polygon points="592,325 601,330 592,335" />
                  </g>
                </svg>

                {/* Rama Superior: Tarjeta Flotante de Métricas + Mini Gráfico SVG */}
                <motion.div
                  key={`metrics-${currentTab.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={cn(
                    "absolute right-4 top-2 z-20 flex w-[345px] items-center justify-between gap-3 rounded-xl border bg-[#0F1624]/95 p-3.5 shadow-[0_12px_35px_rgba(0,0,0,0.45)] transition-colors duration-300",
                    branchProgress > 0.75
                      ? "border-[#00B074]/40 shadow-[0_0_24px_rgba(0,176,116,0.12)]"
                      : "border-white/10"
                  )}
                >
                  <ul className="space-y-1.5 font-mono text-[11px] text-slate-200">
                    {currentTab.metrics.map((metric) => (
                      <li key={metric} className="flex items-center gap-2">
                        <span className="size-1.5 shrink-0 rounded-full bg-[#00B074]" />
                        <span>{metric}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Mini gráfico SVG de tendencia ascendente en #00B074 */}
                  <div className="shrink-0">
                    <svg width="86" height="44" viewBox="0 0 86 44" fill="none">
                      <defs>
                        <linearGradient id="kwsSparkFill" x1="0" y1="0" x2="0" y2="44" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#00B074" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 4 36 L 18 28 L 32 31 L 48 18 L 62 21 L 82 6 L 82 42 L 4 42 Z"
                        fill="url(#kwsSparkFill)"
                      />
                      <motion.path
                        d="M 4 36 L 18 28 L 32 31 L 48 18 L 62 21 L 82 6"
                        stroke="#00B074"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0.2 }}
                        animate={{ pathLength: Math.max(0.25, branchProgress) }}
                        transition={{ duration: 0.2 }}
                      />
                      <circle cx="82" cy="6" r="2.8" fill="#6ee7b7" />
                    </svg>
                  </div>
                </motion.div>

                {/* Fila Central: 5 Nodos Interactivos */}
                {currentTab.nodes.map((node, idx) => {
                  const Icon = node.icon
                  const isCurrent = idx === activeNodeIdx
                  const isPassed = idx < activeNodeIdx

                  return (
                    <button
                      key={`${currentTab.id}-${node.label}`}
                      type="button"
                      onClick={() => handleNodeSelect(idx)}
                      style={{ left: `${NODE_X_PERCENTS[idx]}%` }}
                      className="group absolute top-[167px] z-20 flex w-[132px] -translate-x-1/2 flex-col items-center text-center focus:outline-none cursor-pointer"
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
                        {node.label}
                      </span>
                    </button>
                  )
                })}

                {/* Rama Inferior: Mini Terminal CLI */}
                <div
                  className={cn(
                    "absolute bottom-2 right-4 z-20 w-[345px] overflow-hidden rounded-xl border bg-[#080C15]/95 shadow-[0_12px_35px_rgba(0,0,0,0.45)] transition-colors duration-300",
                    isCompleted
                      ? "border-[#00B074]/45 shadow-[0_0_22px_rgba(0,176,116,0.12)]"
                      : "border-white/10"
                  )}
                >
                  {/* Top bar con 3 puntos macOS y estado dinámico del slider */}
                  <div className="flex items-center justify-between border-b border-white/10 bg-[#0D1322] px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-[#ff5f56]/85" />
                      <span className="size-2.5 rounded-full bg-[#ffbd2e]/85" />
                      <span className="size-2.5 rounded-full bg-[#27c93f]/85" />
                    </div>
                    <span className="font-mono text-[10px] text-[#00B074]">
                      {activeNode.cliStatus}
                    </span>
                  </div>

                  {/* Comando monoespaciado */}
                  <div className="px-3.5 py-3 font-mono text-xs text-slate-300">
                    <span className="mr-1.5 text-slate-500">$</span>
                    <span>{currentTab.cliCommandBase} </span>
                    <span
                      className={cn(
                        "transition-colors duration-200",
                        isCompleted ? "text-[#00B074] font-semibold" : "text-emerald-400/75"
                      )}
                    >
                      {currentTab.cliCommandHighlight}
                    </span>
                  </div>
                </div>
              </div>

              {/* ====== VISTA MOBILE (< md): Flujo Vertical Limpio sin Desbordes ====== */}
              <div className="flex flex-col gap-5 md:hidden">
                {/* Flujo vertical de 5 nodos */}
                <div className="relative pl-1">
                  {currentTab.nodes.map((node, idx) => {
                    const Icon = node.icon
                    const isCurrent = idx === activeNodeIdx
                    const isPassed = idx < activeNodeIdx
                    const isLast = idx === currentTab.nodes.length - 1

                    return (
                      <div key={`mob-${currentTab.id}-${node.label}`} className="relative flex items-start gap-3.5">
                        {/* Línea conectora vertical */}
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
                            "mb-3 flex-1 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-200",
                            isCurrent
                              ? "border-[#00B074]/45 bg-[#111827]/95"
                              : "border-white/10 bg-[#0F1624]/60"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={cn("text-xs font-medium", isCurrent ? "text-white" : "text-slate-300")}>
                              {node.label}
                            </span>
                            <span className="font-mono text-[10px] text-[#00B074]">
                              0{idx + 1}
                            </span>
                          </div>
                          {isCurrent && (
                            <span className="mt-1 block font-mono text-[10px] text-emerald-400/90">
                              {node.cliStatus}
                            </span>
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>

                {/* Tarjeta de Métricas Mobile */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0F1624] p-3.5">
                  <ul className="space-y-1.5 font-mono text-[11px] text-slate-200">
                    {currentTab.metrics.map((metric) => (
                      <li key={`m-${metric}`} className="flex items-center gap-2">
                        <span className="size-1.5 shrink-0 rounded-full bg-[#00B074]" />
                        <span>{metric}</span>
                      </li>
                    ))}
                  </ul>
                  <svg width="72" height="36" viewBox="0 0 86 44" fill="none" className="shrink-0">
                    <path
                      d="M 4 36 L 18 28 L 32 31 L 48 18 L 62 21 L 82 6"
                      stroke="#00B074"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="82" cy="6" r="3" fill="#6ee7b7" />
                  </svg>
                </div>

                {/* Mini Terminal CLI Mobile */}
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080C15]">
                  <div className="flex items-center justify-between border-b border-white/10 bg-[#0D1322] px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-[#ff5f56]/85" />
                      <span className="size-2 rounded-full bg-[#ffbd2e]/85" />
                      <span className="size-2 rounded-full bg-[#27c93f]/85" />
                    </div>
                    <span className="font-mono text-[10px] text-[#00B074]">
                      {activeNode.cliStatus}
                    </span>
                  </div>
                  <div className="overflow-x-auto px-3.5 py-2.5 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                    <span className="mr-1.5 text-slate-500">$</span>
                    <span>{currentTab.cliCommandBase} </span>
                    <span className="text-[#00B074]">{currentTab.cliCommandHighlight}</span>
                  </div>
                </div>
              </div>

              {/* 4. Slider Interactivo Real en Píldora Flotante */}
              <div className="mt-6 flex justify-center md:mt-5">
                <div className="w-full max-w-[360px] rounded-full border border-white/10 bg-[#0F1624] px-5 py-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex-1 text-center font-mono text-[11px] text-slate-300">
                      ← Desliza para simular flujo de datos →
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((v) => !v)}
                      aria-label={isAutoPlaying ? "Pausar simulación automática" : "Reanudar simulación automática"}
                      title={isAutoPlaying ? "Pausar simulación" : "Reanudar simulación"}
                      className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-[#00B074]/50 hover:text-[#00B074] cursor-pointer"
                    >
                      {isAutoPlaying ? <Pause className="size-2.5" /> : <Play className="size-2.5" />}
                    </button>
                  </div>

                  {/* Barra customizada en degradado #003865 -> #00B074 + manejador circular con halo esmeralda */}
                  <div className="relative flex h-5 items-center">
                    {/* Pista base */}
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#003865] via-[#067a7e] to-[#00B074]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* Manejador circular luminoso */}
                    <div
                      aria-hidden="true"
                      style={{ left: `${progress}%` }}
                      className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    >
                      <span className="flex size-4 items-center justify-center rounded-full border-2 border-[#00B074] bg-white shadow-[0_0_14px_rgba(0,176,116,0.85)]">
                        <span className="size-1.5 rounded-full bg-[#00B074]" />
                      </span>
                    </div>

                    {/* Input range nativo accesible superpuesto */}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round(progress)}
                      aria-label="Simular flujo de datos en el grafo"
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

        {/* 5. Detalle Comercial Dinámico debajo del Grafo (Para clientes B2B) */}
        <div className="mx-auto mt-8 max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {currentTab.commercialCards.map((card, i) => (
                <article
                  key={card.title}
                  className="group rounded-xl border border-white/10 bg-[#0B101B]/75 p-5 transition-colors duration-200 hover:border-[#00B074]/35 hover:bg-[#0E1524]/90"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-medium tracking-tight text-white">
                      {card.title}
                    </h3>
                    <span className="font-mono text-[10px] text-[#00B074]/80">
                      0{i + 1}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {card.description}
                  </p>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Enlace técnico sutil centrado hacia #contacto */}
          <div className="mt-9 flex justify-center">
            <a
              href="#contacto"
              className="group inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wide text-slate-300 transition-colors duration-200 hover:text-[#00B074]"
            >
              <span>Consultar por esta solución</span>
              <ArrowRight className="size-3.5 text-[#00B074] transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Services
