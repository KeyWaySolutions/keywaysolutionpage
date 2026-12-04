"use client"

import { useEffect, useRef, useState } from "react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import { ArrowRight, Check, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface SolutionOption {
  id: string
  label: string
  title: string
  description: string
  points: [string, string, string]
}

interface AiChatQuestion {
  id: string
  question: string
  reply: string
  statusBadge: string
}

interface AiChatModeConfig {
  id: "agentes" | "flujos"
  label: string
  agentName: string
  initialGreeting: string
  initialStatus: string
  questions: [AiChatQuestion, AiChatQuestion, AiChatQuestion]
}

const AI_CHAT_MODES: Record<"agentes" | "flujos", AiChatModeConfig> = {
  agentes: {
    id: "agentes",
    label: "Agentes IA",
    agentName: "Agente IA · KWS",
    initialGreeting:
      "Hola, soy un Agente IA diseñado a medida para tu negocio. Puedo responder consultas, calificar clientes y coordinar turnos usando tu propia información. Tocá una pregunta para ver cómo trabajamos.",
    initialStatus: "En línea",
    questions: [
      {
        id: "agentes-resolver",
        question: "¿Qué puede resolver un Agente IA?",
        reply:
          "Responde consultas frecuentes, recopila datos clave de cada cliente potencial y coordina turnos o reuniones automáticamente, derivando la conversación a tu equipo cuando requiere atención humana.",
        statusBadge: "Atención activa",
      },
      {
        id: "agentes-integracion",
        question: "¿Se integra con WhatsApp y mi web?",
        reply:
          "Sí. Lo conectamos directamente a WhatsApp Business, al chat de tu sitio web y a tu CRM o agenda para que todas las conversaciones queden registradas y sincronizadas.",
        statusBadge: "WhatsApp · Web · CRM",
      },
      {
        id: "agentes-aprende",
        question: "¿Cómo aprende la información de mi negocio?",
        reply:
          "Lo configuramos con tus propios documentos, catálogo, políticas y tono de marca. Solo responde con información validada por tu equipo y se actualiza fácilmente cuando cambian tus servicios.",
        statusBadge: "Base propia validada",
      },
    ],
  },
  flujos: {
    id: "flujos",
    label: "Flujos Autónomos",
    agentName: "Flujos Autónomos · KWS",
    initialGreeting:
      "Los flujos autónomos conectan tus herramientas para ejecutar tareas operativas sin intervención manual. Elegí una pregunta para conocer cómo los implementamos.",
    initialStatus: "Sincronizado",
    questions: [
      {
        id: "flujos-tareas",
        question: "¿Qué tareas repetitivas pueden automatizar?",
        reply:
          "Clasificación de correos y comprobantes, carga automática de pedidos o clientes en planillas y CRM, envío de alertas internas y generación de reportes operativos sin trabajo manual.",
        statusBadge: "Flujo operativo",
      },
      {
        id: "flujos-herramientas",
        question: "¿Se conecta con las herramientas que ya usamos?",
        reply:
          "Sí. Integramos correo, WhatsApp, CRM, sistemas de facturación, hojas de cálculo y APIs propias para eliminar la doble carga de datos sin obligarte a reemplazar todo tu stack actual.",
        statusBadge: "Sistemas conectados",
      },
      {
        id: "flujos-equipo",
        question: "¿Qué cambia en el día a día de mi equipo?",
        reply:
          "Tu equipo deja de copiar y pegar información entre plataformas y se enfoca en decisiones y clientes, con menos errores manuales y trazabilidad clara en cada paso.",
        statusBadge: "Operación ordenada",
      },
    ],
  },
}

const AI_SIDEBAR_ITEMS: Array<{ id: "agentes" | "flujos"; label: string }> = [
  { id: "agentes", label: "Agentes IA" },
  { id: "flujos", label: "Flujos Autónomos" },
]

const WEB_OPTIONS: SolutionOption[] = [
  {
    id: "landing",
    label: "Landing Pages",
    title: "Landing Pages",
    description:
      "Páginas enfocadas en convertir visitas de campañas en consultas reales.",
    points: [
      "Diseño veloz orientado a conversión",
      "Integración directa con WhatsApp y CRM",
      "Medición lista para anuncios",
    ],
  },
  {
    id: "corporativa",
    label: "Web Corporativa",
    title: "Web Corporativa",
    description:
      "Presencia institucional sólida que posiciona tu marca a nivel profesional.",
    points: [
      "Identidad visual a medida",
      "Optimizada para buscadores (SEO)",
      "Autoadministrable y escalable",
    ],
  },
  {
    id: "ecommerce",
    label: "E-commerce",
    title: "E-commerce",
    description:
      "Tienda online rápida para vender de forma continua sin fricción en el checkout.",
    points: [
      "Catálogo y stock sincronizado",
      "Medios de pago y envíos locales",
      "Panel simple de pedidos",
    ],
  },
]

const SYSTEMS_OPTIONS: SolutionOption[] = [
  {
    id: "erp-crm",
    label: "ERP / CRM a Medida",
    title: "ERP / CRM a Medida",
    description:
      "Centralizá ventas, stock y operación en un sistema adaptado a cómo trabajás.",
    points: [
      "Adiós a las planillas dispersas",
      "Roles, permisos y trazabilidad por área",
      "Tableros en tiempo real para decidir rápido",
    ],
  },
  {
    id: "apis",
    label: "Integraciones & APIs",
    title: "Integraciones & APIs",
    description:
      "Conectamos tu software actual con facturación, logística o plataformas externas.",
    points: [
      "Sincronización segura entre sistemas",
      "Cero doble carga de datos",
      "Arquitectura robusta lista para crecer",
    ],
  },
]

/* ============================================================================
 * MICRO-VISUALIZACIONES PROPIAS DE CADA IDE (CAMBIO INSTANTÁNEO SIN WAIT)
 * ========================================================================== */

function WebMicroVisual({ activeId }: { activeId: string }) {
  return (
    <div className="relative flex min-h-[148px] w-full flex-col justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-[#F8FAFC] p-3.5 sm:p-5 md:min-h-[215px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.05)_1px,transparent_1px)] [background-size:16px_16px]"
      />

      {activeId === "landing" && (
        <motion.div
          key="web-landing"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative z-10 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00B074]/30 bg-[#00B074]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#008f5d]">
              <span className="size-1.5 rounded-full bg-[#00B074]" />
              Carga optimizada
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              EN LÍNEA
            </span>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-white p-3 shadow-xs">
            <svg viewBox="0 0 240 84" fill="none" className="h-20 w-full">
              <defs>
                <linearGradient id="kwsWebConvFill" x1="0" y1="0" x2="0" y2="84" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00B074" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 8 72 C 48 68, 72 52, 114 44 C 156 36, 186 20, 232 10 L 232 80 L 8 80 Z"
                fill="url(#kwsWebConvFill)"
              />
              <motion.path
                d="M 8 72 C 48 68, 72 52, 114 44 C 156 36, 186 20, 232 10"
                stroke="#00B074"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
              />
              <motion.circle
                cx="232"
                cy="10"
                r="4"
                fill="#00B074"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.65, duration: 0.2 }}
              />
            </svg>

            <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
              <span className="font-medium text-[#0B2545]">Nueva consulta recibida</span>
              <span className="font-mono font-semibold text-[#009964]">Sincronizada con CRM</span>
            </div>
          </div>
        </motion.div>
      )}

      {activeId === "corporativa" && (
        <motion.div
          key="web-corp"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative z-10 space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-12 rounded-full bg-[#0B2545]" />
              <span className="h-2 w-6 rounded-full bg-slate-200" />
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10px] text-[#0B2545]">
              SEO · Autoadministrable
            </span>
          </div>

          <div className="grid grid-cols-12 gap-2.5">
            <div className="col-span-7 space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
              <div className="h-2.5 w-4/5 rounded bg-[#0B2545]/85" />
              <div className="h-2 w-full rounded bg-slate-200" />
              <div className="h-2 w-2/3 rounded bg-slate-200" />
              <div className="pt-1.5">
                <span className="inline-block h-5 w-20 rounded-full bg-[#00B074]" />
              </div>
            </div>
            <div className="col-span-5 flex flex-col gap-2">
              <div className="flex-1 rounded-lg border border-slate-200 bg-gradient-to-br from-[#0B2545]/10 to-[#00B074]/15 p-2.5">
                <span className="font-mono text-[10px] font-semibold text-[#0B2545]">
                  Identidad propia
                </span>
                <div className="mt-2 h-1.5 w-3/4 rounded-full bg-[#00B074]/70" />
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <span className="font-mono text-[10px] text-slate-600">En línea · SSL activo</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeId === "ecommerce" && (
        <motion.div
          key="web-ecom"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative z-10 space-y-3"
        >
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-gradient-to-br from-[#0B2545]/10 to-[#00B074]/20">
              <div className="size-6 rounded-md bg-[#0B2545]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-[#0B2545]">
                  Pedido confirmado
                </span>
                <span className="font-mono text-[10px] font-medium text-[#008f5d]">
                  Catálogo activo
                </span>
              </div>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                Pago acreditado · Envío coordinado
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-medium text-[#0B2545]">
              <span className="flex size-5 items-center justify-center rounded-full bg-[#00B074] text-white">
                <Check className="size-3" />
              </span>
              <span>Compra confirmada</span>
            </div>
            <span className="font-mono text-[10px] font-medium text-[#008f5d]">
              Stock sincronizado
            </span>
          </div>
        </motion.div>
      )}
    </div>
  )
}

function AiChatWorkspace({ activeId }: { activeId: "agentes" | "flujos" }) {
  const mode = AI_CHAT_MODES[activeId]
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    setSelectedQuestionId(null)
    setIsTyping(false)
  }, [activeId])

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    }
  }, [])

  const handleQuestionClick = (questionId: string) => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    setSelectedQuestionId(questionId)
    setIsTyping(true)
    typingTimerRef.current = setTimeout(() => {
      setIsTyping(false)
      typingTimerRef.current = null
    }, 300)
  }

  const activeQuestion =
    mode.questions.find((q) => q.id === selectedQuestionId) ?? null

  return (
    <div className="relative flex w-full max-w-2xl flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#080C15]/95 p-3.5 sm:p-5 md:p-6">
      {/* Sutil halo radial esmeralda detrás del módulo interactivo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00B074]/12 blur-3xl"
      />

      {/* Cabecera limpia del módulo de chat */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/8 pb-2.5 md:pb-3">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-wide text-[#00B074]">
          <Sparkles className="h-[14px] w-[14px]" aria-hidden="true" />
          <span>{mode.agentName}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300/90">
          <span className="h-[6px] w-[6px] rounded-full bg-[#00B074]" />
          <span>
            {isTyping
              ? "Escribiendo..."
              : activeQuestion
                ? activeQuestion.statusBadge
                : mode.initialStatus}
          </span>
        </span>
      </div>

      {/* Área de conversación en vivo con altura mínima fija (sin saltos) */}
      <div className="relative z-10 my-3.5 flex min-h-[116px] flex-col justify-center gap-2.5 md:my-5 md:min-h-[148px] md:gap-3">
        {activeQuestion && (
          <motion.div
            key={`q-${activeQuestion.id}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="ml-auto max-w-[85%] rounded-2xl rounded-tr-xs border border-white/12 bg-white/[0.06] px-4 py-2.5 text-xs text-slate-200 sm:text-sm"
          >
            {activeQuestion.question}
          </motion.div>
        )}

        <div className="max-w-[92%] rounded-2xl rounded-tl-xs border border-[#00B074]/30 bg-[#00B074]/10 px-4 py-3 text-xs leading-relaxed text-slate-100 sm:text-sm">
          {isTyping ? (
            <div
              className="flex h-6 items-center gap-1.5"
              aria-label="Escribiendo respuesta"
            >
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -2.5, 0] }}
                  transition={{
                    duration: 0.55,
                    repeat: Infinity,
                    delay: dot * 0.12,
                    ease: "easeInOut",
                  }}
                  className="h-[6px] w-[6px] rounded-full bg-[#00B074]"
                />
              ))}
            </div>
          ) : (
            <motion.p
              key={activeQuestion ? `a-${activeQuestion.id}` : `init-${mode.id}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {activeQuestion ? activeQuestion.reply : mode.initialGreeting}
            </motion.p>
          )}
        </div>
      </div>

      {/* 3 Chips de preguntas clicables */}
      <div className="relative z-10 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3.5">
        {mode.questions.map((item) => {
          const isSelected = selectedQuestionId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleQuestionClick(item.id)}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1.5 text-left text-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]",
                isSelected
                  ? "border-[#00B074]/65 bg-[#00B074]/15 text-white"
                  : "border-white/12 bg-white/[0.03] text-slate-300 hover:border-[#00B074]/50 hover:text-white"
              )}
            >
              {item.question}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SystemsMicroVisual({ activeId }: { activeId: string }) {
  return (
    <div className="relative flex min-h-[148px] w-full flex-col justify-center overflow-hidden rounded-xl border border-[#38BDF8]/15 bg-[#051225]/90 p-3.5 sm:p-5 md:min-h-[215px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#38BDF8]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-[#00B074]/12 blur-3xl"
      />

      {activeId === "erp-crm" && (
        <motion.div
          key="sys-erp"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative z-10 space-y-2.5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[10px] text-sky-300/90">
            <span>PANEL OPERATIVO EN VIVO</span>
            <span className="text-[#00B074]">● EN LÍNEA</span>
          </div>

          {[
            { area: "Stock Multidepósito", status: "Sincronizado", accent: "emerald" },
            { area: "Pedidos & Despachos", status: "En seguimiento", accent: "sky" },
            { area: "Facturación & Cuentas", status: "Al día", accent: "emerald" },
          ].map((row, idx) => (
            <motion.div
              key={row.area}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.18 }}
              className="flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2 text-xs"
            >
              <span className="text-slate-200">{row.area}</span>
              <span
                className={cn(
                  "font-mono text-[11px]",
                  row.accent === "emerald" ? "text-[#00B074]" : "text-sky-300"
                )}
              >
                {row.status}
              </span>
            </motion.div>
          ))}
        </motion.div>
      )}

      {activeId === "apis" && (
        <motion.div
          key="sys-apis"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative z-10 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="rounded-lg border border-[#38BDF8]/25 bg-[#081F3D] px-3 py-2 font-mono text-[11px] text-sky-200">
              ERP Core
            </div>

            {/* Puente API con pulso esmeralda */}
            <div className="relative flex flex-1 items-center justify-center">
              <div className="h-[2px] w-full bg-gradient-to-r from-[#38BDF8]/40 via-[#00B074] to-[#38BDF8]/40" />
              <motion.span
                animate={{ x: ["-40%", "40%", "-40%"] }}
                transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity }}
                className="absolute size-2.5 rounded-full bg-[#00B074] shadow-[0_0_12px_#00B074]"
              />
            </div>

            <div className="rounded-lg border border-[#00B074]/30 bg-[#00B074]/10 px-3 py-2 font-mono text-[11px] text-emerald-300">
              AFIP / Pagos
            </div>
          </div>

          <div className="space-y-1.5 rounded-lg border border-white/10 bg-black/25 p-3 font-mono text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span>Facturación electrónica</span>
              <span className="text-[#00B074]">Conectado a AFIP</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Pagos y logística</span>
              <span className="text-sky-300">Sincronizado</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

/* ============================================================================
 * SECCIÓN #soluciones — 3 VENTANAS IDE APILABLES AL SCROLLEAR
 * ========================================================================== */

export function Solutions() {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const isDesktopRef = useRef(false)

  const [webActive, setWebActive] = useState<string>("landing")
  const [aiActive, setAiActive] = useState<"agentes" | "flujos">("agentes")
  const [sysActive, setSysActive] = useState<string>("erp-crm")

  const bridgeRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)

  // Refs de anclaje estático (no-sticky) para calcular la posición exacta en el documento de cada slot
  const slot1AnchorRef = useRef<HTMLDivElement>(null)
  const slot2AnchorRef = useRef<HTMLDivElement>(null)
  const slot3AnchorRef = useRef<HTMLDivElement>(null)

  const card1Ref = useRef<HTMLDivElement>(null)
  const card2Ref = useRef<HTMLDivElement>(null)
  const card3Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)")
    const update = () => {
      isDesktopRef.current = mq.matches
    }
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  // Traer cualquier IDE apilado nuevamente al frente al hacer clic en su cabecera (mobile y desktop)
  const scrollToIdeSlot = (
    anchorRef: React.RefObject<HTMLDivElement | null>,
    stickyOffsetVh: number,
    mobileStickyOffsetPx: number
  ) => {
    const el = anchorRef.current
    if (!el) return
    const docTop = el.getBoundingClientRect().top + window.scrollY
    const offsetPx = isDesktopRef.current
      ? (window.innerHeight * stickyOffsetVh) / 100
      : mobileStickyOffsetPx
    window.scrollTo({
      top: Math.max(0, Math.round(docTop - offsetPx)),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    })
  }

  // 1. Puente con hilo vertical de luz esmeralda entre #proceso y el título de #soluciones
  const { scrollYProgress: bridgeProgress } = useScroll({
    target: bridgeRef,
    offset: ["start 88%", "end 45%"],
  })
  const bridgeLineScaleY = useTransform(
    bridgeProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [0, 1]
  )
  const bridgeTipTop = useTransform(bridgeProgress, (v) => `${Math.min(Math.max(v, 0), 1) * 100}%`)
  const bridgeTipOpacity = useTransform(bridgeProgress, [0, 0.08, 0.94, 1], [0, 1, 1, 0.45])

  // 2. Encendido suave del título "Soluciones diseñadas a tu medida." + tramo inferior hacia IDE 01
  const { scrollYProgress: titleProgress } = useScroll({
    target: titleRef,
    offset: ["start 86%", "start 50%"],
  })
  const titleOpacity = useTransform(
    titleProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [0.25, 1]
  )
  const titleY = useTransform(
    titleProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [16, 0]
  )
  const lowerThreadScaleY = useTransform(
    titleProgress,
    [0.35, 1],
    prefersReducedMotion ? [1, 1] : [0, 1]
  )

  // 3. Entrada iluminada del IDE 01 (Blanco) + apilado suave cuando IDE 02 sube encima
  const { scrollYProgress: card1EnterProgress } = useScroll({
    target: card1Ref,
    offset: ["start 92%", "start 52%"],
  })
  const { scrollYProgress: card2Progress } = useScroll({
    target: card2Ref,
    offset: ["start 85%", "start 16%"],
  })

  const ide1Scale = useTransform(
    [card1EnterProgress, card2Progress],
    ([enter, stack]: number[]) => {
      if (prefersReducedMotion) return 1
      const enterScale = 0.95 + Math.min(Math.max(enter, 0), 1) * 0.05
      const stackFactor = isDesktopRef.current ? 0.06 : 0.05
      const stackScale = 1 - Math.min(Math.max(stack, 0), 1) * stackFactor
      return enterScale * stackScale
    }
  )
  const ide1Opacity = useTransform(
    [card1EnterProgress, card2Progress],
    ([enter, stack]: number[]) => {
      if (prefersReducedMotion) return 1
      const enterOp = 0.75 + Math.min(Math.max(enter, 0), 1) * 0.25
      const stackOp = 1 - Math.min(Math.max(stack, 0), 1) * 0.14
      return enterOp * stackOp
    }
  )
  const ide1HaloOpacity = useTransform(
    card1EnterProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [0.15, 1]
  )

  // Cuando IDE 03 sube sobre IDE 02, IDE 02 se achica suavemente (1 -> 0.95 mobile / 0.94 desktop)
  const { scrollYProgress: card3Progress } = useScroll({
    target: card3Ref,
    offset: ["start 85%", "start 19%"],
  })
  const ide2Scale = useTransform(card3Progress, (v) => {
    if (prefersReducedMotion) return 1
    const factor = isDesktopRef.current ? 0.06 : 0.05
    return 1 - Math.min(Math.max(v, 0), 1) * factor
  })
  const ide2Opacity = useTransform(card3Progress, [0, 1], [1, 0.88])

  const selectedWeb = WEB_OPTIONS.find((o) => o.id === webActive) ?? WEB_OPTIONS[0]
  const selectedSys =
    SYSTEMS_OPTIONS.find((o) => o.id === sysActive) ?? SYSTEMS_OPTIONS[0]

  const handleConsultSolution = (
    e: React.MouseEvent<HTMLAnchorElement>,
    service: string
  ) => {
    e.preventDefault()
    window.dispatchEvent(
      new CustomEvent("kws:select-solution", {
        detail: { service },
      })
    )
    const contactEl = document.getElementById("contacto")
    if (contactEl) {
      contactEl.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  const enableStackTransform = !prefersReducedMotion

  return (
    <section
      className="relative overflow-x-clip bg-[linear-gradient(to_bottom,transparent_0%,rgba(6,8,13,0.9)_180px,#06080d_320px,#06080d_100%)] pt-0 pb-[96px] text-white md:pb-48"
    >
      {/* Grilla de puntos muy sutil difuminada desde arriba (cero frontera recta) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,transparent_0%,black_280px)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_280px)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-72 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,56,101,0.14)_0%,rgba(0,176,116,0.05)_50%,transparent_75%)] blur-[90px]"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4 md:px-6">
        {/* Puente "El pulso que desciende": hilo vertical limpio y centrado sin bordes cortados */}
        <div
          ref={bridgeRef}
          aria-hidden="true"
          className="relative mx-auto flex h-28 w-full items-stretch justify-center md:h-36"
        >
          <div className="relative h-full w-[2px] bg-gradient-to-b from-transparent via-white/10 to-white/10">
            <motion.div
              style={{
                scaleY: bridgeLineScaleY,
                transformOrigin: "top",
              }}
              className="h-full w-full bg-gradient-to-b from-[#003865] via-[#00B074] to-[#6EE7B7] shadow-[0_0_16px_rgba(0,176,116,0.75)] will-change-transform"
            />
            <motion.span
              style={{
                top: bridgeTipTop,
                opacity: bridgeTipOpacity,
              }}
              className="pointer-events-none absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A7F3D0] shadow-[0_0_12px_#00B074,0_0_24px_#6EE7B7]"
            />
          </div>
        </div>

        {/* 1. Encabezado encendido por el pulso de luz + tramo inferior con aire real hacia IDE 01 */}
        <div
          id="soluciones"
          ref={titleRef}
          className="mx-auto flex max-w-3xl flex-col items-center text-center scroll-mt-24"
        >
          <motion.h2
            style={{
              opacity: titleOpacity,
              y: titleY,
            }}
            className="text-balance pt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-[1.12] will-change-transform"
          >
            Soluciones diseñadas a tu medida.
          </motion.h2>

          <div
            aria-hidden="true"
            className="relative mt-5 h-14 w-[2px] bg-white/10 md:mt-6 md:h-16"
          >
            <motion.div
              style={{
                scaleY: lowerThreadScaleY,
                transformOrigin: "top",
              }}
              className="h-full w-full bg-gradient-to-b from-[#00B074] to-[#6EE7B7] shadow-[0_0_12px_rgba(0,176,116,0.7)] will-change-transform"
            />
            <motion.span
              style={{ opacity: lowerThreadScaleY }}
              className="pointer-events-none absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#00B074] shadow-[0_0_12px_#00B074]"
            />
          </div>
        </div>

        {/* 2. Contenedor de las 3 Ventanas IDE Apilables (Sticky Stacking Cards en Mobile y Desktop) */}
        <div className="flex flex-col">
          {/* =================================================================
              IDE 01 — SOLUCIONES WEB (Tema Light Architectural: Blanco Puro)
             ================================================================= */}
          <div ref={slot1AnchorRef} aria-hidden="true" className="h-0 w-full" />
          <div ref={card1Ref} className="sticky top-[72px] z-10 md:top-[11vh]">
            <motion.div
              aria-hidden="true"
              style={{ opacity: ide1HaloOpacity }}
              className="pointer-events-none absolute -inset-6 -z-10 rounded-3xl bg-[#00B074]/10 blur-3xl"
            />

            <motion.article
              style={{
                scale: ide1Scale,
                opacity: ide1Opacity,
                transformOrigin: "top center",
              }}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#FFFFFF] text-[#0B2545] shadow-[0_30px_80px_rgba(0,0,0,0.45)] will-change-transform md:min-h-[450px]"
            >
              {/* Barra superior clicable para traer ventana al frente */}
              <button
                type="button"
                onClick={() => scrollToIdeSlot(slot1AnchorRef, 11, 72)}
                title="Enfocar 01 // Soluciones Web"
                className="group/bar flex w-full cursor-pointer items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-left transition-colors hover:border-slate-300 hover:bg-slate-100/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00B074] md:px-5 md:py-3"
              >
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-slate-300 transition-colors group-hover/bar:bg-slate-400" />
                  <span className="size-2.5 rounded-full bg-slate-300 transition-colors group-hover/bar:bg-slate-400" />
                  <span className="size-2.5 rounded-full bg-slate-300 transition-colors group-hover/bar:bg-[#00B074]" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#00B074] opacity-0 transition-opacity group-hover/bar:opacity-100" />
                  <span className="font-mono text-[11px] font-medium tracking-wider text-slate-500 transition-colors group-hover/bar:text-[#0B2545]">
                    01 // SOLUCIONES WEB
                  </span>
                </div>
              </button>

              {/* Layout interno en 2 columnas */}
              <div className="flex flex-1 flex-col bg-white md:flex-row">
                {/* Sidebar izquierda compacta (no-scrollbar elimina la franja oscura nativa en mobile) */}
                <aside className="no-scrollbar flex w-full shrink-0 gap-1.5 overflow-x-auto border-b border-slate-200 bg-[#F8FAFC] px-3 py-2.5 md:w-[220px] md:flex-col md:gap-1.5 md:border-b-0 md:border-r md:p-4">
                  {WEB_OPTIONS.map((opt) => {
                    const isActive = opt.id === webActive
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWebActive(opt.id)}
                        className={cn(
                          "relative shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-all duration-200 cursor-pointer md:w-full md:rounded-md md:px-3 md:py-2.5 md:text-xs",
                          isActive
                            ? "border-[#00B074]/25 bg-[#00B074]/[0.08] font-semibold text-[#0B2545] md:rounded-l-none md:border-l-[3px] md:border-l-[#00B074]"
                            : "border-transparent font-medium text-slate-500 hover:bg-slate-100/80 hover:text-[#0B2545]"
                        )}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </aside>

                {/* Área principal derecha (entrada rápida y directa sin parpadeo vacío) */}
                <div className="grid flex-1 grid-cols-1 items-center gap-4 bg-white p-4 md:gap-6 md:p-8 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-6">
                    <motion.div
                      key={selectedWeb.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                    >
                      <h3 className="text-lg font-semibold tracking-tight text-[#0B2545] sm:text-2xl">
                        {selectedWeb.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 md:mt-2.5 md:text-sm">
                        {selectedWeb.description}
                      </p>

                      <ul className="mt-3 space-y-1.5 md:mt-5 md:space-y-2.5">
                        {selectedWeb.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs text-slate-700 md:gap-2.5 md:text-sm"
                          >
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#00B074] md:mt-2" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      <a
                        href="#contacto"
                        onClick={(e) =>
                          handleConsultSolution(e, selectedWeb.title)
                        }
                        className="group mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2545] transition-colors hover:text-[#009964] md:mt-6"
                      >
                        <span>Consultar por esta solución</span>
                        <ArrowRight className="size-3.5 text-[#00B074] transition-transform duration-200 group-hover:translate-x-1" />
                      </a>
                    </motion.div>
                  </div>

                  <div className="lg:col-span-6">
                    <WebMicroVisual activeId={selectedWeb.id} />
                  </div>
                </div>
              </div>
            </motion.article>
          </div>

          {/* =================================================================
              IDE 02 — AUTOMATIZACIÓN & IA (Tema Dark Obsidian: Alto Contraste)
             ================================================================= */}
          <div ref={slot2AnchorRef} aria-hidden="true" className="mt-[64px] h-0 w-full md:mt-32" />
          <div ref={card2Ref} className="sticky top-[110px] z-20 md:top-[14vh]">
            <motion.article
              style={
                enableStackTransform
                  ? {
                      scale: ide2Scale,
                      opacity: ide2Opacity,
                      transformOrigin: "top center",
                    }
                  : undefined
              }
              className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B101B] text-white shadow-[0_30px_90px_rgba(0,0,0,0.65)] will-change-transform md:min-h-[450px]"
            >
              {/* Barra superior clicable para traer ventana al frente */}
              <button
                type="button"
                onClick={() => scrollToIdeSlot(slot2AnchorRef, 14, 110)}
                title="Enfocar 02 // Automatización & IA"
                className="group/bar flex w-full cursor-pointer items-center justify-between border-b border-white/10 bg-[#080C15] px-4 py-2.5 text-left transition-colors hover:border-white/20 hover:bg-[#0D1322] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00B074] md:px-5 md:py-3"
              >
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-white/15 transition-colors group-hover/bar:bg-white/30" />
                  <span className="size-2.5 rounded-full bg-white/15 transition-colors group-hover/bar:bg-white/30" />
                  <span className="size-2.5 rounded-full bg-white/15 transition-colors group-hover/bar:bg-[#00B074]" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#00B074] opacity-0 transition-opacity group-hover/bar:opacity-100" />
                  <span className="font-mono text-[11px] font-medium tracking-wider text-slate-400 transition-colors group-hover/bar:text-white">
                    02 // AUTOMATIZACIÓN &amp; IA
                  </span>
                </div>
              </button>

              {/* Layout interno: sidebar izquierda + único módulo interactivo centrado estilo chat */}
              <div className="flex flex-1 flex-col md:flex-row">
                <aside className="no-scrollbar flex w-full shrink-0 gap-1.5 overflow-x-auto border-b border-white/10 bg-[#080C15] px-3 py-2.5 md:w-[220px] md:flex-col md:gap-1.5 md:border-b-0 md:border-r md:p-4">
                  {AI_SIDEBAR_ITEMS.map((opt) => {
                    const isActive = opt.id === aiActive
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAiActive(opt.id)}
                        className={cn(
                          "relative shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium transition-all duration-200 cursor-pointer md:w-full md:rounded-md md:px-3 md:py-2.5 md:text-xs",
                          isActive
                            ? "bg-white/[0.06] text-white md:border-l-[3px] md:border-l-[#00B074] md:rounded-l-none"
                            : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
                        )}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </aside>

                <div className="flex flex-1 items-center justify-center p-4 md:p-8">
                  <AiChatWorkspace activeId={aiActive} />
                </div>
              </div>
            </motion.article>
          </div>

          {/* =================================================================
              IDE 03 — SISTEMAS A MEDIDA (Tema Deep Sapphire Navy: Corporativo)
             ================================================================= */}
          <div ref={slot3AnchorRef} aria-hidden="true" className="mt-[64px] h-0 w-full md:mt-32" />
          <div ref={card3Ref} className="sticky top-[148px] z-30 md:top-[17vh]">
            <article className="flex flex-col overflow-hidden rounded-2xl border border-[#38BDF8]/15 bg-gradient-to-br from-[#081F3D] to-[#061428] text-white shadow-[0_30px_90px_rgba(0,0,0,0.7)] md:min-h-[450px]">
              {/* Barra superior clicable para traer ventana al frente */}
              <button
                type="button"
                onClick={() => scrollToIdeSlot(slot3AnchorRef, 17, 148)}
                title="Enfocar 03 // Sistemas a Medida"
                className="group/bar flex w-full cursor-pointer items-center justify-between border-b border-[#38BDF8]/15 bg-[#06162C]/80 px-4 py-2.5 text-left transition-colors hover:border-[#38BDF8]/30 hover:bg-[#081D3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00B074] md:px-5 md:py-3"
              >
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-sky-300/25 transition-colors group-hover/bar:bg-sky-300/45" />
                  <span className="size-2.5 rounded-full bg-sky-300/25 transition-colors group-hover/bar:bg-sky-300/45" />
                  <span className="size-2.5 rounded-full bg-sky-300/25 transition-colors group-hover/bar:bg-[#00B074]" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#00B074] opacity-0 transition-opacity group-hover/bar:opacity-100" />
                  <span className="font-mono text-[11px] font-medium tracking-wider text-sky-200/75 transition-colors group-hover/bar:text-white">
                    03 // SISTEMAS A MEDIDA
                  </span>
                </div>
              </button>

              {/* Layout interno en 2 columnas */}
              <div className="flex flex-1 flex-col md:flex-row">
                <aside className="no-scrollbar flex w-full shrink-0 gap-1.5 overflow-x-auto border-b border-[#38BDF8]/15 bg-[#06162C]/80 px-3 py-2.5 md:w-[220px] md:flex-col md:gap-1.5 md:border-b-0 md:border-r md:p-4">
                  {SYSTEMS_OPTIONS.map((opt) => {
                    const isActive = opt.id === sysActive
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSysActive(opt.id)}
                        className={cn(
                          "relative shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium transition-all duration-200 cursor-pointer md:w-full md:rounded-md md:px-3 md:py-2.5 md:text-xs",
                          isActive
                            ? "bg-white/[0.08] text-white md:border-l-[3px] md:border-l-[#00B074] md:rounded-l-none"
                            : "text-slate-300/75 hover:bg-white/[0.04] hover:text-white"
                        )}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </aside>

                <div className="grid flex-1 grid-cols-1 items-center gap-4 p-4 md:gap-6 md:p-8 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-6">
                    <motion.div
                      key={selectedSys.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                    >
                      <h3 className="text-lg font-semibold tracking-tight text-white sm:text-2xl">
                        {selectedSys.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300 md:mt-2.5 md:text-sm">
                        {selectedSys.description}
                      </p>

                      <ul className="mt-3 space-y-1.5 md:mt-5 md:space-y-2.5">
                        {selectedSys.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs text-slate-200 md:gap-2.5 md:text-sm"
                          >
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#00B074] md:mt-2" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      <a
                        href="#contacto"
                        onClick={(e) =>
                          handleConsultSolution(e, selectedSys.title)
                        }
                        className="group mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white transition-colors hover:text-[#00B074] md:mt-6"
                      >
                        <span>Consultar por esta solución</span>
                        <ArrowRight className="size-3.5 text-[#00B074] transition-transform duration-200 group-hover:translate-x-1" />
                      </a>
                    </motion.div>
                  </div>

                  <div className="lg:col-span-6">
                    <SystemsMicroVisual activeId={selectedSys.id} />
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Solutions
