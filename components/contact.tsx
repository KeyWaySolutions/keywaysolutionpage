"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, Check, Loader2 } from "lucide-react"
import emailjs from "@emailjs/browser"
import { useContactVault } from "@/components/contact-vault-context"
import { Footer } from "@/components/footer"
import { cn } from "@/lib/utils"

const SERVICE_OPTIONS = [
  "Landing Pages",
  "Web Corporativa",
  "E-commerce",
  "Agentes IA",
  "Flujos Autónomos",
  "ERP / CRM a Medida",
  "Integraciones & APIs",
] as const

type ServiceOption = (typeof SERVICE_OPTIONS)[number]

const GOAL_OPTIONS = [
  "ordenar mi operación",
  "lanzar un nuevo proyecto",
  "escalar lo que ya tengo",
  "automatizar tareas manuales",
] as const

type GoalOption = (typeof GOAL_OPTIONS)[number]

const GRID_COLS = [120, 320, 520, 720, 920, 1120, 1320]
const HORIZON_Y = 480
const FLOOR_LINES = [
  { x1: 720, x2: 720 },
  { x1: 520, x2: 240 },
  { x1: 920, x2: 1200 },
  { x1: 320, x2: -220 },
  { x1: 1120, x2: 1660 },
  { x1: 120, x2: -680 },
  { x1: 1320, x2: 2120 },
]
const FLOOR_HORIZONTALS = [510, 550, 604, 676, 770]

interface InlineSelectProps<T extends string> {
  value: T
  options: readonly T[]
  onChange: (next: T) => void
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  variant: "emerald" | "navy"
  ariaLabel: string
}

function InlineSelect<T extends string>({
  value,
  options,
  onChange,
  isOpen,
  onToggle,
  onClose,
  variant,
  ariaLabel,
}: InlineSelectProps<T>) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const [menuOffsetX, setMenuOffsetX] = useState(0)

  // Garantizar que el desplegable nunca sobresalga de los bordes laterales en pantallas de 360px-390px
  useEffect(() => {
    if (!isOpen) return
    const updatePosition = () => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vw = window.innerWidth || 390
      const margin = 16
      const menuWidth = Math.min(256, vw - margin * 2)
      let shift = 0
      if (rect.left + menuWidth > vw - margin) {
        shift = vw - margin - menuWidth - rect.left
      }
      if (rect.left + shift < margin) {
        shift = margin - rect.left
      }
      setMenuOffsetX(Math.round(shift))
    }
    updatePosition()
    window.addEventListener("resize", updatePosition)
    return () => window.removeEventListener("resize", updatePosition)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onClose()
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onClose])

  return (
    <span ref={containerRef} className="relative inline-block align-baseline">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex cursor-pointer items-baseline gap-1.5 border-b-2 pb-0.5 text-left font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-2",
          variant === "emerald"
            ? "border-[#00B074] text-[#00B074] hover:border-[#009964] hover:text-[#009964]"
            : "border-[#0B2545] text-[#0B2545] hover:border-[#00B074] hover:text-[#003865]"
        )}
      >
        <span>{value}</span>
        {variant === "emerald" && (
          <span
            aria-hidden="true"
            className={cn(
              "inline-block self-center text-[0.42em] leading-none transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          >
            ▾
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            role="listbox"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{
              left: `${menuOffsetX}px`,
              maxWidth: "calc(100vw - 32px)",
            }}
            className="absolute top-full z-40 mt-2 w-[240px] rounded-2xl border border-slate-200/90 bg-white p-1.5 text-left shadow-[0_22px_50px_-12px_rgba(11,37,69,0.2)] sm:w-[256px]"
          >
            {options.map((opt) => {
              const selected = opt === value
              return (
                <li key={opt} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt)
                      onClose()
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      selected
                        ? "bg-[#00B074]/10 text-[#0B2545]"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#0B2545]"
                    )}
                  >
                    <span>{opt}</span>
                    {selected && (
                      <Check
                        className="h-[15px] w-[15px] shrink-0 text-[#00B074]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </span>
  )
}

export function Contact() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const {
    isContactOpen,
    preselectedService,
    openOrigin,
    closeContact,
    clearPreselectedService,
  } = useContactVault()

  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const [nombre, setNombre] = useState("")
  const [email, setEmail] = useState("")
  const [servicio, setServicio] = useState<ServiceOption>("Agentes IA")
  const [objetivo, setObjetivo] = useState<GoalOption>("ordenar mi operación")
  const [detalle, setDetalle] = useState("")
  const [openDropdown, setOpenDropdown] = useState<
    "servicio" | "objetivo" | null
  >(null)

  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    nombre?: boolean
    email?: boolean
  }>({})

  // Aplicar servicio preseleccionado al abrir desde IDE 01 o IDE 03
  useEffect(() => {
    if (!preselectedService) return
    if ((SERVICE_OPTIONS as readonly string[]).includes(preselectedService)) {
      setServicio(preselectedService as ServiceOption)
    }
    setSent(false)
    setErrorMsg(null)
    clearPreselectedService()
  }, [preselectedService, clearPreselectedService])

  // Posicionar scroll interno arriba cada vez que se abre la bóveda
  useEffect(() => {
    if (isContactOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0
    }
    if (!isContactOpen) {
      setOpenDropdown(null)
    }
  }, [isContactOpen])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return

    const cleanName = nombre.trim()
    const cleanEmail = email.trim()
    const cleanDetalle = detalle.trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    const missingName = cleanName.length === 0
    const invalidEmail = !emailRegex.test(cleanEmail)

    if (missingName || invalidEmail) {
      setFieldErrors({ nombre: missingName, email: invalidEmail })
      if (missingName && invalidEmail) {
        setErrorMsg(
          "Completá tu nombre y un correo electrónico válido para poder responderte."
        )
      } else if (missingName) {
        setErrorMsg("Por favor, completá tu nombre antes de enviar la consulta.")
      } else {
        setErrorMsg("Ingresá un correo electrónico válido para poder escribirte.")
      }
      return
    }

    setFieldErrors({})
    setErrorMsg(null)

    try {
      setLoading(true)

      const conversationalMessage = `Hola KeyWay, soy ${cleanName} y quiero impulsar mi negocio con ${servicio} para ${objetivo}. Pueden escribirme a ${cleanEmail}.`
      const fullMessage = cleanDetalle
        ? `${conversationalMessage}\n\nDetalle del proyecto:\n${cleanDetalle}`
        : conversationalMessage

      const templateParams = {
        name: cleanName,
        email: cleanEmail,
        message: fullMessage,
      }

      // Configuración real de EmailJS preservada (notificación al equipo + auto-reply al cliente en paralelo)
      await Promise.all([
        emailjs.send(
          "service_qygg8mt",
          "template_09qrqwe",
          templateParams,
          "E7FvfI4MEqw9_rACi"
        ),
        emailjs.send(
          "service_qygg8mt",
          "template_4jo1ayn",
          templateParams,
          "E7FvfI4MEqw9_rACi"
        ),
      ])

      setSent(true)
      setNombre("")
      setEmail("")
      setDetalle("")
    } catch (error) {
      console.error("Error al enviar el email:", error)
      setErrorMsg(
        "No pudimos enviar tu consulta en este momento. Verificá tu conexión e intentá nuevamente."
      )
    } finally {
      setLoading(false)
    }
  }

  const vw = typeof window !== "undefined" ? window.innerWidth : 1280
  const vh = typeof window !== "undefined" ? window.innerHeight : 800
  const portalMaxRadius = openOrigin
    ? Math.hypot(
        Math.max(openOrigin.cx, vw - openOrigin.cx),
        Math.max(openOrigin.cy, vh - openOrigin.cy)
      ) * 1.06
    : 0

  return (
    <AnimatePresence>
      {isContactOpen && (
        <motion.div
          key="vault-contact-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Formulario de contacto de KeyWay Solutions"
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : openOrigin
                ? {
                    clipPath: `circle(0px at ${openOrigin.cx}px ${openOrigin.cy}px)`,
                    opacity: 1,
                  }
                : { opacity: 0, y: 18 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : openOrigin
                ? {
                    clipPath: `circle(${portalMaxRadius}px at ${openOrigin.cx}px ${openOrigin.cy}px)`,
                    opacity: 1,
                  }
                : { opacity: 1, y: 0 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : openOrigin
                ? {
                    clipPath: `circle(0px at ${openOrigin.cx}px ${openOrigin.cy}px)`,
                    opacity: 0.9,
                  }
                : { opacity: 0, y: 14 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.15 }
              : openOrigin
                ? { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
                : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
          }
          className="fixed inset-0 z-40 overflow-hidden bg-[#FFFFFF] text-[#0B2545]"
        >
          {/* Anillo luminoso esmeralda #00B074 bordeando el portal circular al abrir desde el Dial */}
          {openOrigin && !prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ left: openOrigin.cx, top: openOrigin.cy }}
              initial={{ width: 0, height: 0, opacity: 0.95 }}
              animate={{
                width: portalMaxRadius * 2,
                height: portalMaxRadius * 2,
                opacity: [0.95, 0.85, 0],
              }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#00B074] shadow-[0_0_32px_#00B074,inset_0_0_22px_rgba(0,176,116,0.35)]"
            />
          )}

          {/* Contenedor scrolleable interno con el formulario + Footer arquitectónico */}
          <div
            ref={scrollContainerRef}
            className="relative flex h-full w-full flex-col justify-between overflow-y-auto overflow-x-hidden"
          >
            {/* Grilla arquitectónica ultra tenue en perspectiva heredada del Hero */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-0 opacity-70"
            >
              <svg
                viewBox="0 0 1440 860"
                preserveAspectRatio="xMidYMid slice"
                className="h-full w-full"
              >
                <defs>
                  <linearGradient
                    id="contactWallGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="480"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="rgba(11, 37, 69, 0.015)" />
                    <stop offset="60%" stopColor="rgba(11, 37, 69, 0.038)" />
                    <stop offset="100%" stopColor="rgba(11, 37, 69, 0.045)" />
                  </linearGradient>
                  <linearGradient
                    id="contactFloorGrad"
                    x1="0"
                    y1="480"
                    x2="0"
                    y2="860"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="rgba(11, 37, 69, 0.048)" />
                    <stop offset="65%" stopColor="rgba(11, 37, 69, 0.032)" />
                    <stop offset="100%" stopColor="rgba(11, 37, 69, 0.01)" />
                  </linearGradient>
                </defs>

                <g stroke="url(#contactWallGrad)" strokeWidth="1">
                  {GRID_COLS.map((x) => (
                    <line key={`cv-${x}`} x1={x} y1={0} x2={x} y2={HORIZON_Y} />
                  ))}
                  <line x1={0} y1={140} x2={1440} y2={140} />
                  <line x1={0} y1={310} x2={1440} y2={310} />
                </g>

                <line
                  x1={0}
                  y1={HORIZON_Y}
                  x2={1440}
                  y2={HORIZON_Y}
                  stroke="rgba(11, 37, 69, 0.045)"
                  strokeWidth="1"
                />

                <g stroke="url(#contactFloorGrad)" strokeWidth="1">
                  {FLOOR_LINES.map((line, i) => (
                    <line
                      key={`cfl-${i}`}
                      x1={line.x1}
                      y1={HORIZON_Y}
                      x2={line.x2}
                      y2={860}
                    />
                  ))}
                  {FLOOR_HORIZONTALS.map((y) => (
                    <line key={`cfh-${y}`} x1={0} y1={y} x2={1440} y2={y} />
                  ))}
                </g>
              </svg>
            </div>

            {/* Sección principal con buen aire superior (pt-24 md:pt-28) para no chocar con la cerradura fija */}
            <section
              id="contacto"
              className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-6 pt-[96px] pb-[56px] md:pt-[112px] md:pb-[72px]"
            >
              {/* Botón minimalista ← Volver para cerrar la bóveda y volver exactamente al punto previo */}
              <div className="mb-[28px] md:mb-[34px]">
                <button
                  type="button"
                  onClick={closeContact}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/90 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#0B2545]/80 transition-colors hover:border-[#00B074]/60 hover:text-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
                >
                  <ArrowLeft
                    className="h-[14px] w-[14px] transition-transform duration-200 group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>Volver</span>
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {sent ? (
                  /* Pantalla de confirmación animada */
                  <motion.div
                    key="contact-success"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="py-[24px] md:py-[36px]"
                  >
                    <div className="mb-[22px] inline-flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#00B074]/12 text-[#00B074] ring-1 ring-[#00B074]/30">
                      <Check className="h-[28px] w-[28px] stroke-[2.25]" />
                    </div>

                    <h2 className="text-3xl font-semibold tracking-tight text-[#0B2545] sm:text-4xl">
                      ¡Consulta enviada!
                    </h2>
                    <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                      Te respondemos en menos de 24 horas hábiles.
                    </p>

                    <div className="mt-[28px] flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSent(false)
                          setErrorMsg(null)
                        }}
                        className="inline-flex cursor-pointer items-center rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-[#0B2545] transition-colors hover:border-[#00B074] hover:text-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
                      >
                        Enviar otra consulta
                      </button>
                      <button
                        type="button"
                        onClick={closeContact}
                        className="inline-flex cursor-pointer items-center rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
                      >
                        Volver al sitio
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* Formulario conversacional editorial */
                  <motion.form
                    key="contact-form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-2xl font-semibold tracking-tight leading-[1.52] text-[#0B2545] sm:text-3xl sm:leading-[1.48] md:text-[2.6rem] md:leading-[1.45]">
                      <span>Hola KeyWay, soy </span>
                      <span className="inline-grid max-w-full align-baseline">
                        <span
                          aria-hidden="true"
                          className="invisible col-start-1 row-start-1 whitespace-pre border-b-2 border-transparent pb-0.5 pr-1 font-semibold"
                        >
                          {nombre || "tu nombre"}
                        </span>
                        <input
                          id="contacto-nombre"
                          type="text"
                          name="name"
                          autoComplete="name"
                          value={nombre}
                          onChange={(e) => {
                            setNombre(e.target.value)
                            if (fieldErrors.nombre) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                nombre: false,
                              }))
                            }
                          }}
                          placeholder="tu nombre"
                          aria-label="Tu nombre"
                          className={cn(
                            "col-start-1 row-start-1 w-full min-w-[1px] border-b-2 bg-transparent pb-0.5 font-semibold text-[#0B2545] placeholder:font-semibold placeholder:text-slate-400/85 outline-none transition-colors",
                            fieldErrors.nombre
                              ? "border-rose-500 focus:border-rose-500"
                              : "border-slate-300 focus:border-[#00B074]"
                          )}
                        />
                      </span>
                      <span> y quiero impulsar mi negocio con </span>
                      <InlineSelect
                        value={servicio}
                        options={SERVICE_OPTIONS}
                        onChange={setServicio}
                        isOpen={openDropdown === "servicio"}
                        onToggle={() =>
                          setOpenDropdown((prev) =>
                            prev === "servicio" ? null : "servicio"
                          )
                        }
                        onClose={() => setOpenDropdown(null)}
                        variant="emerald"
                        ariaLabel="Seleccionar servicio"
                      />
                      <span> para </span>
                      <InlineSelect
                        value={objetivo}
                        options={GOAL_OPTIONS}
                        onChange={setObjetivo}
                        isOpen={openDropdown === "objetivo"}
                        onToggle={() =>
                          setOpenDropdown((prev) =>
                            prev === "objetivo" ? null : "objetivo"
                          )
                        }
                        onClose={() => setOpenDropdown(null)}
                        variant="navy"
                        ariaLabel="Seleccionar objetivo"
                      />
                      <span>. Pueden escribirme a </span>
                      {/* Input de email + punto final agrupados para que el "." nunca caiga huérfano a otra línea */}
                      <span className="inline-flex max-w-full items-baseline">
                        <input
                          id="contacto-email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            if (fieldErrors.email) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                email: false,
                              }))
                            }
                          }}
                          placeholder="tu@email.com"
                          aria-label="Tu correo electrónico"
                          className={cn(
                            "w-[220px] max-w-[calc(100%-16px)] border-b-2 bg-transparent pb-0.5 font-semibold text-[#0B2545] placeholder:font-semibold placeholder:text-slate-400/85 outline-none transition-colors sm:w-[270px] md:w-[320px]",
                            fieldErrors.email
                              ? "border-rose-500 focus:border-rose-500"
                              : "border-slate-300 focus:border-[#00B074]"
                          )}
                        />
                        <span className="shrink-0">.</span>
                      </span>
                    </div>

                    {/* Línea adicional opcional debajo */}
                    <div className="mt-[34px] md:mt-[42px]">
                      <input
                        id="contacto-detalle"
                        type="text"
                        name="message"
                        value={detalle}
                        onChange={(e) => setDetalle(e.target.value)}
                        placeholder="Contanos brevemente tu proyecto (opcional)"
                        aria-label="Contanos brevemente tu proyecto (opcional)"
                        className="w-full border-b border-slate-300/90 bg-transparent pb-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition-colors focus:border-[#00B074] sm:text-base"
                      />
                    </div>

                    {/* Feedback limpio de validación o error de red */}
                    <AnimatePresence>
                      {errorMsg && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="mt-3 text-sm font-medium text-rose-600"
                        >
                          {errorMsg}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    {/* Fila de acción: Botón limpio y sobrio sin puntos luminosos */}
                    <div className="mt-[34px] flex items-center md:mt-[42px]">
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B2545] px-[32px] py-[16px] text-sm font-medium text-white shadow-[0_14px_30px_-8px_rgba(11,37,69,0.42),0_4px_12px_rgba(0,56,101,0.18)] transition-all duration-200 hover:bg-[#00B074] hover:shadow-[0_16px_34px_-8px_rgba(0,176,116,0.42)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-2 sm:text-base"
                      >
                        {loading ? (
                          <>
                            <Loader2
                              className="h-[16px] w-[16px] animate-spin"
                              aria-hidden="true"
                            />
                            <span>Enviando...</span>
                          </>
                        ) : (
                          <span>Enviar consulta</span>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </section>

            {/* Footer minimalista integrado dentro de la bóveda blanca */}
            <div className="relative z-10 w-full">
              <Footer />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
