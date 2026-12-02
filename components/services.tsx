"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  MessageSquare,
  Compass,
  Code2,
  Rocket,
  TrendingUp,
  Check,
  ArrowLeft,
  ArrowRight,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

type SolutionTabId = "web" | "ai" | "erp"

interface ProcessStep {
  id: number
  label: string
  subtitle: string
  icon: LucideIcon
  eyebrow: string
  title: string
  description: string
  deliverables: [string, string, string]
}

interface CommercialCard {
  title: string
  description: string
}

interface SolutionCategory {
  id: SolutionTabId
  tabLabel: string
  shortTabLabel: string
  cards: [CommercialCard, CommercialCard, CommercialCard]
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 1,
    label: "Nos reunimos",
    subtitle: "Diagnóstico inicial",
    icon: MessageSquare,
    eyebrow: "ETAPA 01 · 30 MIN SIN COSTO",
    title: "Escuchamos tu negocio antes de hablar de código.",
    description:
      "Tenemos una conversación directa y sin compromiso para entender cómo trabajás hoy, dónde perdés tiempo o ventas y qué resultados concretos necesitás destrabar primero.",
    deliverables: [
      "Reunión de diagnóstico de 30 min sin costo",
      "Mapa claro de dolores operativos y oportunidades",
      "Recomendación honesta del enfoque más rentable",
    ],
  },
  {
    id: 2,
    label: "Planteamos el plan",
    subtitle: "Alcance y hoja de ruta",
    icon: Compass,
    eyebrow: "ETAPA 02 · 3 A 5 DÍAS",
    title: "Definimos arquitectura, tiempos y costos cerrados.",
    description:
      "Antes de escribir una sola línea de producción, bajamos la solución a tierra con pantallas navegables y un cronograma realista para que sepas exactamente qué vas a recibir.",
    deliverables: [
      "Propuesta con tiempos y costos cerrados",
      "Prototipo visual navegable antes de programar",
      "Hoja de ruta sin letra chica",
    ],
  },
  {
    id: 3,
    label: "Construimos juntos",
    subtitle: "Avances semanales",
    icon: Code2,
    eyebrow: "ETAPA 03 · SPRINTS SEMANALES",
    title: "Desarrollo transparente con demos reales cada semana.",
    description:
      "Trabajamos en entregas cortas para que puedas probar avances funcionales semana a semana, ajustar detalles a tiempo y mantener contacto directo con el equipo técnico.",
    deliverables: [
      "Demos semanales navegables en entorno de prueba",
      "Canal directo de feedback con el equipo de ingeniería",
      "Código limpio, seguro y listo para escalar",
    ],
  },
  {
    id: 4,
    label: "Entregamos tu solución",
    subtitle: "Lanzamiento y soporte",
    icon: Rocket,
    eyebrow: "ETAPA 04 · PUESTA EN MARCHA",
    title: "Despliegue seguro y capacitación real para tu equipo.",
    description:
      "Publicamos tu sistema o plataforma en producción con pruebas completas, entrenamos a tu equipo para que lo use con confianza desde el día uno y acompañamos el arranque.",
    deliverables: [
      "Despliegue seguro en producción con monitoreo activo",
      "Capacitación práctica y documentación para tu equipo",
      "Acompañamiento técnico post-lanzamiento",
    ],
  },
  {
    id: 5,
    label: "Tu negocio crece",
    subtitle: "Resultados y escala",
    icon: TrendingUp,
    eyebrow: "ETAPA 05 · EVOLUCIÓN CONTINUA",
    title: "Tecnología que trabaja para tu operación todos los días.",
    description:
      "Con la solución rodando en vivo, medimos impacto real en ventas, eficiencia y ahorro operativo, y evolucionamos nuevos módulos al ritmo al que crece tu empresa.",
    deliverables: [
      "Procesos más rápidos y reducción drástica de errores manuales",
      "Métricas claras para decidir con datos reales",
      "Soporte evolutivo para sumar nuevas capacidades",
    ],
  },
]

const SOLUTION_CATEGORIES: SolutionCategory[] = [
  {
    id: "web",
    tabLabel: "01 // Desarrollo Web",
    shortTabLabel: "01 // Web",
    cards: [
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
    tabLabel: "02 // Automatización & IA",
    shortTabLabel: "02 // IA",
    cards: [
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
    tabLabel: "03 // Sistemas ERP/CRM",
    shortTabLabel: "03 // ERP/CRM",
    cards: [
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

export function Services() {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0)
  const [activeSolutionTab, setActiveSolutionTab] = useState<SolutionTabId>("ai")

  const currentStep = PROCESS_STEPS[activeStepIndex] ?? PROCESS_STEPS[0]
  const currentSolution =
    SOLUTION_CATEGORIES.find((c) => c.id === activeSolutionTab) ??
    SOLUTION_CATEGORIES[1]

  const progressPercent = (activeStepIndex / (PROCESS_STEPS.length - 1)) * 100

  const handlePrevStep = () => {
    setActiveStepIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNextStep = () => {
    setActiveStepIndex((prev) => Math.min(PROCESS_STEPS.length - 1, prev + 1))
  }

  return (
    <>
      {/* =====================================================================
          SECCIÓN 1: #proceso — 5 Nodos + Panel de Detalle Único
         ===================================================================== */}
      <section
        id="proceso"
        className="relative overflow-hidden bg-[#06080d] pt-28 pb-20 text-white scroll-mt-16"
      >
        {/* Grilla arquitectónica de puntos ultra sutil sobre #06080d */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
        />

        {/* Glow ambiental sutil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,56,101,0.16)_0%,rgba(0,176,116,0.06)_48%,transparent_75%)] blur-[80px]"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
          {/* Encabezado limpio y aireado */}
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-block font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#00B074]">
              01 // CÓMO TRABAJAMOS
            </span>
            <h2 className="mt-3 text-balance text-3xl font-medium tracking-tight text-white sm:text-4xl md:text-5xl">
              El camino a tu solución, paso a paso.
            </h2>
          </div>

          {/* Fila superior: 5 Nodos conectados por una única línea de progreso en #00B074 */}
          <div className="relative mb-10">
            {/* Línea conectora horizontal (Desktop md+) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[10%] right-[10%] top-7 hidden h-[2px] bg-white/10 md:block"
            >
              <div
                className="h-full bg-gradient-to-r from-[#003865] via-[#06827c] to-[#00B074] shadow-[0_0_12px_rgba(0,176,116,0.7)] transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Grid de 5 nodos (horizontal en desktop, lista limpia en mobile) */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-5 md:gap-2">
              {PROCESS_STEPS.map((step, idx) => {
                const Icon = step.icon
                const isActive = idx === activeStepIndex
                const isPassed = idx < activeStepIndex

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3.5 rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] md:flex-col md:items-center md:gap-0 md:border-transparent md:bg-transparent md:p-0 md:text-center",
                      isActive
                        ? "border-[#00B074]/50 bg-[#0B101B] md:border-transparent md:bg-transparent"
                        : "border-white/10 bg-[#0B101B]/50 hover:border-white/20 md:border-transparent md:bg-transparent"
                    )}
                  >
                    <div
                      className={cn(
                        "relative z-10 flex size-11 shrink-0 items-center justify-center rounded-xl border bg-[#0E1525] transition-all duration-300 md:size-14",
                        isActive
                          ? "border-[#00B074] text-[#00B074] shadow-[0_0_24px_rgba(0,176,116,0.35)] md:scale-105"
                          : isPassed
                            ? "border-[#00B074]/45 text-emerald-300"
                            : "border-white/10 text-slate-400 group-hover:border-white/25 group-hover:text-slate-200"
                      )}
                    >
                      <Icon className="size-5 md:size-6" />
                    </div>

                    <div className="min-w-0 flex-1 md:mt-3.5 md:flex-none">
                      <span
                        className={cn(
                          "block text-sm font-medium leading-snug transition-colors md:text-xs",
                          isActive
                            ? "text-white"
                            : isPassed
                              ? "text-slate-200"
                              : "text-slate-400 group-hover:text-slate-200"
                        )}
                      >
                        {step.label}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block text-xs leading-snug transition-colors md:text-[11px]",
                          isActive ? "text-[#00B074]" : "text-slate-500"
                        )}
                      >
                        {step.subtitle}
                      </span>
                    </div>

                    <span className="font-mono text-[11px] text-[#00B074]/80 md:hidden">
                      0{step.id}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Un único Panel de Detalle amplio y limpio */}
          <div className="rounded-2xl border border-white/10 bg-[#0B101B] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.45)] md:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="grid grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-10"
              >
                {/* Columna izquierda: Explicación clara y humana */}
                <div className="md:col-span-7">
                  <span className="inline-block font-mono text-xs font-medium tracking-wider text-[#00B074]">
                    {currentStep.eyebrow}
                  </span>

                  <h3 className="mt-3 text-balance text-2xl font-medium tracking-tight text-white sm:text-3xl">
                    {currentStep.title}
                  </h3>

                  <p className="mt-4 text-pretty text-sm leading-relaxed text-slate-300 sm:text-base">
                    {currentStep.description}
                  </p>
                </div>

                {/* Columna derecha: Qué te llevás / Entregables */}
                <div className="rounded-xl border border-white/10 bg-[#080C15]/80 p-5 md:col-span-5 md:p-6">
                  <span className="block font-mono text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Qué te llevás en esta etapa
                  </span>

                  <ul className="mt-4 space-y-3.5">
                    {currentStep.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-snug text-slate-200"
                      >
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border border-[#00B074]/35 bg-[#00B074]/10 text-[#00B074]">
                          <Check className="size-3.5" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controles minimalistas en la esquina inferior del panel */}
            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="font-mono text-xs text-slate-500">
                Paso 0{currentStep.id} / 0{PROCESS_STEPS.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={activeStepIndex === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={activeStepIndex === PROCESS_STEPS.length - 1}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#00B074]/35 bg-[#00B074]/10 px-3.5 py-2 font-mono text-xs font-medium text-[#00B074] transition-colors hover:border-[#00B074] hover:bg-[#00B074]/20 disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                >
                  <span>Siguiente</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECCIÓN 2: #soluciones — Independiente con 3 Pestañas + 3 Tarjetas
         ===================================================================== */}
      <section
        id="soluciones"
        className="relative overflow-hidden bg-[#06080d] py-20 text-white scroll-mt-20 sm:py-24"
      >
        {/* Grilla arquitectónica continua */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
          {/* Encabezado propio de Soluciones */}
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-block font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#00B074]">
              02 // SOLUCIONES
            </span>
            <h2 className="mt-3 text-balance text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Soluciones construidas a medida.
            </h2>
          </div>

          {/* 3 Pestañas interactivas directamente arriba de las 3 tarjetas comerciales */}
          <div className="mb-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Categorías de soluciones KeyWay Solutions"
              className="inline-grid w-full max-w-2xl grid-cols-3 rounded-xl border border-white/10 bg-[#0B101B] p-1.5 sm:inline-flex sm:w-auto sm:gap-1"
            >
              {SOLUTION_CATEGORIES.map((category) => {
                const isActive = category.id === activeSolutionTab
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSolutionTab(category.id)}
                    className={cn(
                      "relative rounded-lg px-3 py-2.5 text-center font-mono text-[11px] transition-colors duration-200 sm:px-5 sm:text-xs cursor-pointer",
                      isActive
                        ? "text-white font-medium"
                        : "text-slate-400 hover:text-slate-200"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="solutions-active-tab"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-lg border border-[#00B074]/45 bg-[#00B074]/12 shadow-[0_0_16px_rgba(0,176,116,0.16)]"
                      />
                    )}
                    <span className="relative z-10 hidden sm:inline">
                      {category.tabLabel}
                    </span>
                    <span className="relative z-10 sm:hidden">
                      {category.shortTabLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3 Tarjetas comerciales actualizándose al instante justo debajo de las pestañas */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSolution.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {currentSolution.cards.map((card, i) => (
                <article
                  key={card.title}
                  className="group rounded-xl border border-white/10 bg-[#0B101B]/85 p-6 transition-all duration-200 hover:border-[#00B074]/40 hover:bg-[#0E1524]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-base font-medium tracking-tight text-white">
                      {card.title}
                    </h3>
                    <span className="font-mono text-[11px] text-[#00B074]/85">
                      0{i + 1}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {card.description}
                  </p>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* CTA inferior centrado hacia #contacto */}
          <div className="mt-10 flex justify-center">
            <a
              href="#contacto"
              className="group inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wide text-slate-300 transition-colors duration-200 hover:text-[#00B074]"
            >
              <span>Consultar por esta solución</span>
              <ArrowRight className="size-3.5 text-[#00B074] transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}

export default Services
