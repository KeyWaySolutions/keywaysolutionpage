"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from "framer-motion"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface LockPinMember {
  id: string
  number: string
  name: string
  role?: string
  badgeLabel: string
  bio: string
  linkedin: string
  tone: "titanium" | "sapphire" | "deep-sapphire"
}

const RESTING_BADGE = "SOCIOS FUNDADORES · UTN"
const RESTING_BIO =
  "Somos tres socios fundadores y estudiantes avanzados de Ingeniería en Sistemas. Unimos formación técnica sólida y práctica real para diseñar, programar y acompañar cada proyecto de principio a fin."

const LOCK_PINS: LockPinMember[] = [
  {
    id: "octavio-leiva",
    number: "01",
    name: "Octavio Leiva",
    role: "",
    badgeLabel: "OCTAVIO LEIVA · SOCIO FUNDADOR",
    bio: "Estudiante avanzado de Ingeniería en Sistemas y co-fundador de KeyWay Solutions. Enfocado en arquitectura de software, desarrollo full-stack y construcción de soluciones a medida.",
    linkedin: "https://www.linkedin.com/in/octavio-leiva-048407288",
    tone: "titanium",
  },
  {
    id: "damian-ducret",
    number: "02",
    name: "Damián Ducret",
    role: "",
    badgeLabel: "DAMIÁN DUCRET · SOCIO FUNDADOR",
    bio: "Estudiante avanzado de Ingeniería en Sistemas y co-fundador de KeyWay Solutions. Enfocado en ingeniería de sistemas, integraciones técnicas y desarrollo orientado a resultados reales.",
    linkedin: "https://www.linkedin.com/in/damian-ducret",
    tone: "sapphire",
  },
  {
    id: "valentina-schenberger",
    number: "03",
    name: "Valentina Schenberger",
    role: "",
    badgeLabel: "VALENTINA SCHENBERGER · SOCIA FUNDADORA",
    bio: "Estudiante avanzada de Ingeniería en Sistemas y co-fundadora de KeyWay Solutions. Aporta análisis de sistemas, diseño técnico y desarrollo enfocado en ordenar y potenciar cada operación.",
    linkedin: "https://www.linkedin.com/in/valentinaschenberger2004",
    tone: "deep-sapphire",
  },
]

const ELEVATED_Y = -52

const PIN_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 22,
  mass: 0.9,
}

function LinkedInIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-[15px] h-[15px] shrink-0 block text-slate-300 transition-colors duration-200 group-hover:text-[#00B074]"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

interface PinCylinderVisualProps {
  tone: LockPinMember["tone"]
  isLocked: boolean
  isActive: boolean
  celebratePulse: boolean
}

function PinCylinderVisual({
  tone,
  isLocked,
  isActive,
  celebratePulse,
}: PinCylinderVisualProps) {
  const upperCoreGradient =
    tone === "titanium"
      ? "linear-gradient(90deg, #1b222c 0%, #909ba8 24%, #d8e1ea 36%, #596472 56%, #131820 76%, #68798a 92%, #242d38 100%)"
      : tone === "sapphire"
        ? "linear-gradient(90deg, #0b1b32 0%, #3d648f 24%, #9abce0 36%, #24476e 56%, #071324 76%, #2e6787 92%, #0e243d 100%)"
        : "linear-gradient(90deg, #09172b 0%, #335c85 24%, #8ab4d8 35%, #1d3c60 56%, #06101f 76%, #25687a 92%, #0c2238 100%)"

  const lowerCoreGradient =
    tone === "titanium"
      ? "linear-gradient(90deg, #0c1118 0%, #4b5563 24%, #94a3b8 34%, #1f2937 54%, #06090e 75%, #2c4c57 92%, #0f1722 100%)"
      : tone === "sapphire"
        ? "linear-gradient(90deg, #051123 0%, #143f75 24%, #2e6ab0 35%, #091d38 56%, #030914 76%, #0d4559 92%, #071c36 100%)"
        : "linear-gradient(90deg, #040f1f 0%, #103766 24%, #1f5c99 35%, #071931 56%, #030812 76%, #0b5158 92%, #06182e 100%)"

  return (
    <div
      className={cn(
        "relative h-[155px] w-[84px] select-none md:h-[180px] md:w-[104px]",
        "transition-[filter] duration-300",
        celebratePulse && isLocked
          ? "drop-shadow-[0_0_28px_rgba(0,176,116,0.52)]"
          : isActive
            ? "drop-shadow-[0_0_22px_rgba(0,176,116,0.34)]"
            : isLocked
              ? "drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]"
              : "drop-shadow-[0_16px_28px_rgba(0,0,0,0.75)]"
      )}
    >
      {/* Cápsula cilíndrica externa en cristal esmerilado y metal zafiro */}
      <div
        className={cn(
          "relative size-full overflow-hidden rounded-[18px] border transition-all duration-300 md:rounded-[22px]",
          celebratePulse && isLocked
            ? "border-[#34D399]/80 shadow-[inset_0_0_26px_rgba(0,176,116,0.32),0_0_0_1px_rgba(52,211,153,0.4)]"
            : isActive
              ? "border-[#00B074]/70 shadow-[inset_0_0_20px_rgba(0,176,116,0.22),0_0_0_1px_rgba(0,176,116,0.28)]"
              : isLocked
                ? "border-white/20 shadow-[inset_0_0_16px_rgba(148,197,235,0.12)]"
                : "border-white/24 shadow-[inset_0_0_16px_rgba(0,176,116,0.14)]"
        )}
      >
        {/* === MITAD SUPERIOR: Cristal esmerilado translúcido + núcleo metálico superior === */}
        <div className="relative h-1/2 w-full overflow-hidden">
          <div
            className="absolute inset-0 backdrop-blur-[5px]"
            style={{
              background:
                "linear-gradient(90deg, rgba(203,225,242,0.28) 0%, rgba(186,214,236,0.12) 22%, rgba(120,154,185,0.06) 54%, rgba(164,208,230,0.18) 86%, rgba(210,235,248,0.32) 100%)",
            }}
          />

          {/* Núcleo cilíndrico interno superior */}
          <div
            className="absolute inset-x-[17%] top-[16%] bottom-0 rounded-t-[8px] opacity-95 md:rounded-t-[10px]"
            style={{
              background: upperCoreGradient,
              boxShadow:
                "inset 0 2px 6px rgba(255,255,255,0.28), 0 0 12px rgba(4,10,22,0.55)",
            }}
          />

          {/* Tapa superior del núcleo interno */}
          <div
            className="absolute inset-x-[17%] top-[13%] h-[9px] rounded-[50%] md:h-[11px]"
            style={{
              background:
                "linear-gradient(180deg, rgba(226,238,248,0.45) 0%, rgba(70,104,138,0.35) 100%)",
              border: "1px solid rgba(255,255,255,0.28)",
            }}
          />

          {/* Velo esmerilado frontal */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(235,245,255,0.22) 0%, rgba(205,226,244,0.09) 55%, rgba(160,210,225,0.14) 100%)",
            }}
          />

          {/* Rebotes internos de luz esmeralda en el cristal superior */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-[40px] transition-opacity duration-300 md:h-[52px]",
              celebratePulse && isLocked
                ? "opacity-100"
                : isLocked
                  ? "opacity-85"
                  : isActive
                    ? "opacity-55"
                    : "opacity-20"
            )}
            style={{
              background:
                "radial-gradient(ellipse 85% 95% at 72% 100%, rgba(0,176,116,0.52) 0%, rgba(0,176,116,0.18) 48%, transparent 80%)",
            }}
          />

          {/* Tapa elíptica superior del cilindro */}
          <div
            className="pointer-events-none absolute inset-x-[3px] top-[2px] h-[13px] rounded-[50%] md:inset-x-[4px] md:top-[3px] md:h-[16px]"
            style={{
              background:
                tone === "titanium"
                  ? "linear-gradient(180deg, rgba(235,244,252,0.44) 0%, rgba(165,190,210,0.18) 65%, rgba(255,255,255,0.12) 100%)"
                  : "linear-gradient(180deg, rgba(190,235,235,0.34) 0%, rgba(30,90,130,0.16) 60%, rgba(0,176,116,0.22) 100%)",
              boxShadow:
                "inset 0 1px 1.5px rgba(255,255,255,0.6), 0 1px 4px rgba(0,0,0,0.35)",
            }}
          />
        </div>

        {/* === MITAD INFERIOR: Zafiro oscuro / obsidiana metálica + núcleo inferior === */}
        <div className="relative h-1/2 w-full overflow-hidden">
          <div
            className="absolute inset-0 backdrop-blur-[4px]"
            style={{
              background:
                tone === "titanium"
                  ? "linear-gradient(90deg, rgba(168,188,204,0.22) 0%, rgba(24,33,44,0.55) 24%, rgba(8,12,18,0.72) 58%, rgba(36,54,68,0.46) 86%, rgba(176,204,220,0.24) 100%)"
                  : "linear-gradient(90deg, rgba(110,175,215,0.22) 0%, rgba(7,28,54,0.68) 24%, rgba(4,12,26,0.82) 58%, rgba(11,48,84,0.58) 86%, rgba(92,190,205,0.28) 100%)",
            }}
          />

          {/* Núcleo cilíndrico interno inferior */}
          <div
            className="absolute inset-x-[17%] top-0 bottom-[14%] rounded-b-[8px] md:rounded-b-[10px]"
            style={{
              background: lowerCoreGradient,
              boxShadow:
                "inset 0 -2px 6px rgba(0,176,116,0.14), 0 0 12px rgba(2,6,14,0.65)",
            }}
          />

          {/* Refracción interna esmeralda debajo de la junta */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 h-[36px] transition-opacity duration-300 md:h-[46px]",
              celebratePulse && isLocked
                ? "opacity-100"
                : isLocked
                  ? "opacity-80"
                  : "opacity-15"
            )}
            style={{
              background:
                "radial-gradient(ellipse 90% 100% at 50% 0%, rgba(0,176,116,0.38) 0%, rgba(0,176,116,0.1) 55%, transparent 85%)",
            }}
          />

          {/* Destello esmeralda en el borde inferior cuando el pin está elevado */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-[36px] transition-opacity duration-300",
              !isLocked ? "opacity-95" : "opacity-15"
            )}
            style={{
              background:
                "radial-gradient(ellipse 75% 90% at 50% 100%, rgba(0,176,116,0.58) 0%, rgba(0,176,116,0.12) 55%, transparent 85%)",
            }}
          />

          {/* Bisel elíptico inferior */}
          <div
            className="pointer-events-none absolute inset-x-[4px] bottom-[3px] h-[11px] rounded-[50%] md:inset-x-[5px] md:bottom-[4px] md:h-[14px]"
            style={{
              borderBottom: isLocked
                ? "1px solid rgba(186,225,245,0.38)"
                : "1px solid rgba(0,176,116,0.7)",
              background:
                "linear-gradient(180deg, transparent 0%, rgba(160,210,235,0.12) 100%)",
            }}
          />
        </div>

        {/* === REFLEJOS ESPECULARES VERTICALES DEL VIDRIO === */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 left-[9%] w-[9%] rounded-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.12) 48%, rgba(255,255,255,0.04) 52%, rgba(255,255,255,0.16) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-3 right-[8%] w-[4%] rounded-full"
          style={{
            background: isLocked
              ? "linear-gradient(180deg, rgba(167,243,208,0.32) 0%, rgba(0,176,116,0.38) 50%, rgba(167,243,208,0.22) 100%)"
              : "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(167,243,208,0.18) 50%, rgba(0,176,116,0.38) 100%)",
          }}
        />

        {/* === JUNTA HORIZONTAL CENTRAL (SHEAR SEAM EXACTA AL 50%) === */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
        >
          <div className="h-[1.5px] w-full bg-[#02060d]/90" />
          <div
            className={cn(
              "w-full transition-all duration-300",
              celebratePulse && isLocked
                ? "h-[2.5px] bg-gradient-to-r from-[#34D399] via-[#ECFDF5] to-[#34D399] shadow-[0_0_18px_#00B074,0_0_34px_rgba(52,211,153,0.95)]"
                : isLocked
                  ? "h-[1.5px] bg-gradient-to-r from-[#00B074]/70 via-[#A7F3D0] to-[#00B074]/70 shadow-[0_0_12px_rgba(0,176,116,0.95),0_0_24px_rgba(0,176,116,0.55)]"
                  : isActive
                    ? "h-[1.5px] bg-gradient-to-r from-white/25 via-[#6EE7B7]/85 to-white/25 shadow-[0_0_8px_rgba(0,176,116,0.5)]"
                    : "h-[1.5px] bg-gradient-to-r from-white/15 via-white/45 to-white/15"
            )}
          />
        </div>
      </div>
    </div>
  )
}

interface InteractiveLockPinProps {
  pin: LockPinMember
  index: number
  isLocked: boolean
  isActive: boolean
  isInView: boolean
  flareCount: number
  celebratePulse: boolean
  prefersReducedMotion: boolean
  onLockPin: (index: number) => void
  onHoverChange: (pinId: string | null) => void
  onSelect: (pinId: string) => void
}

function InteractiveLockPin({
  pin,
  index,
  isLocked,
  isActive,
  isInView,
  flareCount,
  celebratePulse,
  prefersReducedMotion,
  onLockPin,
  onHoverChange,
  onSelect,
}: InteractiveLockPinProps) {
  // Solo el pin sin alinear (Pin 03 antes de encastrar) se puede arrastrar/bajar; 01 y 02 permanecen alineados
  const canDragToLock = !isLocked
  const y = useMotionValue(isLocked ? 0 : ELEVATED_Y)
  const [isDragging, setIsDragging] = useState(false)
  const wasDraggingRef = useRef(false)
  const hasEnteredRef = useRef(false)

  // Entrada limpia al viewport manteniendo 01 & 02 en y=0 y 03 en y=-52px
  useEffect(() => {
    const targetY = isLocked ? 0 : ELEVATED_Y

    if (prefersReducedMotion) {
      y.set(targetY)
      hasEnteredRef.current = true
      return
    }

    if (!isInView) {
      y.set(isLocked ? -16 : ELEVATED_Y - 16)
      return
    }

    if (!hasEnteredRef.current) {
      hasEnteredRef.current = true
      const controls = animate(y, targetY, {
        ...PIN_SPRING,
        delay: index * 0.08,
      })
      return () => controls.stop()
    }

    const controls = animate(y, targetY, PIN_SPRING)
    return () => controls.stop()
  }, [isLocked, isInView, index, prefersReducedMotion, y])

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false)
    if (!canDragToLock) return

    const currentY = y.get()
    const snapThreshold = ELEVATED_Y * 0.45 // -23.4px
    const shouldLock = info.velocity.y > 160 || currentY > snapThreshold

    if (shouldLock) {
      onLockPin(index)
    } else {
      animate(y, ELEVATED_Y, PIN_SPRING)
    }

    window.setTimeout(() => {
      wasDraggingRef.current = false
    }, 60)
  }

  return (
    <div className="relative flex items-center justify-center">
      {/* Guía visual obvia sobre el láser cuando Pin 03 está sin alinear (punto pulsante + micro-flecha descendente) */}
      <AnimatePresence>
        {!isLocked && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
          >
            {/* Anillo pulsante esmeralda sobre la línea láser */}
            {!prefersReducedMotion && (
              <motion.span
                animate={{ scale: [0.9, 2.2], opacity: [0.75, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute top-1/2 left-1/2 size-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00B074]"
              />
            )}

            {/* Punto brillante sobre el láser */}
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.7, 1, 0.7], scale: [0.9, 1.15, 0.9] }
              }
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="block size-[10px] rounded-full bg-[#D1FAE5] shadow-[0_0_12px_#00B074,0_0_26px_#00B074,0_0_40px_rgba(0,176,116,0.85)]"
            />
            <span className="absolute top-1/2 left-1/2 h-[1.5px] w-[56px] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#A7F3D0] to-transparent md:w-[64px]" />

            {/* Micro-flecha descendente animada invitando a bajar la pieza hacia el láser */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, 5, 0], opacity: [0.6, 1, 0.6] }
              }
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-[12px] left-1/2 -translate-x-1/2 text-[#00B074] drop-shadow-[0_0_8px_rgba(0,176,116,0.9)]"
            >
              <ChevronDown className="h-[16px] w-[16px] stroke-[2.25]" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Destello radial puntual al encajar el pin sobre la línea de corte */}
      {flareCount > 0 && !prefersReducedMotion && (
        <motion.div
          key={`${pin.id}-flare-${flareCount}`}
          aria-hidden="true"
          initial={{ scale: 0.35, opacity: 0.95 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute top-1/2 left-1/2 z-30 size-[68px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.95)_0%,rgba(0,176,116,0.5)_38%,transparent_72%)] md:size-[96px]"
        />
      )}

      {/* Pin cilíndrico: 01 y 02 seleccionan bio al clic/hover sin desalinearse; 03 baja a encastrarse */}
      <motion.div
        role="button"
        tabIndex={0}
        aria-pressed={isActive}
        aria-label={`Pieza ${pin.number} — ${pin.name}. ${
          isLocked
            ? "Pieza alineada. Seleccioná para ver el perfil del socio fundador."
            : "Tocá o arrastrá hacia abajo para alinear la llave."
        }`}
        style={{ y }}
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: isInView || prefersReducedMotion ? 1 : 0 }}
        transition={{ duration: 0.45, delay: index * 0.08 }}
        drag={canDragToLock ? "y" : false}
        dragConstraints={{
          top: ELEVATED_Y - 10,
          bottom: 12,
        }}
        dragElastic={0.14}
        dragMomentum={false}
        onDragStart={() => {
          if (!canDragToLock) return
          wasDraggingRef.current = true
          setIsDragging(true)
          onSelect(pin.id)
        }}
        onDragEnd={handleDragEnd}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            onHoverChange(pin.id)
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            onHoverChange(null)
          }
        }}
        onFocus={() => onSelect(pin.id)}
        onClick={(e) => {
          e.stopPropagation()
          if (wasDraggingRef.current) return
          if (!isLocked) {
            onLockPin(index)
          } else {
            onSelect(pin.id)
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            e.stopPropagation()
            if (!isLocked) {
              onLockPin(index)
            } else {
              onSelect(pin.id)
            }
          }
        }}
        className={cn(
          "group relative rounded-[22px] outline-none will-change-transform",
          canDragToLock
            ? "cursor-grab touch-none active:cursor-grabbing"
            : "cursor-pointer",
          "focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-4 focus-visible:ring-offset-[#06080d]"
        )}
      >
        {/* Micro-respiración sutil cuando el pin está elevado esperando interacción */}
        <motion.div
          animate={
            !isLocked && !isDragging && !prefersReducedMotion && isInView
              ? { y: [0, -4, 0] }
              : { y: 0 }
          }
          transition={
            !isLocked && !isDragging && !prefersReducedMotion
              ? {
                  duration: 2.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.25 }
          }
          className="relative"
        >
          {/* Solo número minimalista (01, 02, 03) arriba del pin */}
          <div className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2">
            <span
              className={cn(
                "block font-mono text-xs font-medium tracking-widest transition-all duration-300",
                isActive || isLocked
                  ? "text-[#00B074] drop-shadow-[0_0_10px_rgba(0,176,116,0.55)]"
                  : "text-slate-500"
              )}
            >
              {pin.number}
            </span>
          </div>

          <PinCylinderVisual
            tone={pin.tone}
            isLocked={isLocked}
            isActive={isActive}
            celebratePulse={celebratePulse}
          />
        </motion.div>
      </motion.div>
    </div>
  )
}

export function About() {
  const stageRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const isInView = useInView(stageRef, { once: true, amount: 0.2 })

  // Estado inicial exacto: Pin 01 y Pin 02 alineados (true), Pin 03 elevado (false, y: -52px)
  const [lockedPins, setLockedPins] = useState<[boolean, boolean, boolean]>([
    true,
    true,
    false,
  ])
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null)
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)

  const [flareCounts, setFlareCounts] = useState<[number, number, number]>([
    0, 0, 0,
  ])
  const [fullPulseKey, setFullPulseKey] = useState(0)
  const [celebratePulse, setCelebratePulse] = useState(false)

  const prevAllLockedRef = useRef(false)

  const lockedCount = lockedPins.filter(Boolean).length
  const allLocked = lockedCount === 3

  // Recompensa visual al completar 3/3: onda de luz horizontal + refuerzo breve en la junta central de los 3 cilindros
  useEffect(() => {
    if (allLocked && !prevAllLockedRef.current) {
      setFullPulseKey((k) => k + 1)
      setCelebratePulse(true)
      setSelectedPinId(null)
      setHoveredPinId(null)
      const timer = window.setTimeout(() => setCelebratePulse(false), 950)
      prevAllLockedRef.current = true
      return () => window.clearTimeout(timer)
    }
    prevAllLockedRef.current = allLocked
  }, [allLocked])

  const handleLockPin = useCallback((index: number) => {
    setLockedPins((prev) => {
      if (prev[index]) return prev
      const next: [boolean, boolean, boolean] = [...prev] as [
        boolean,
        boolean,
        boolean,
      ]
      next[index] = true
      return next
    })
    setFlareCounts((prev) => {
      const next: [number, number, number] = [...prev] as [
        number,
        number,
        number,
      ]
      next[index] = prev[index] + 1
      return next
    })
  }, [])

  const handleHoverChange = useCallback((pinId: string | null) => {
    setHoveredPinId(pinId)
  }, [])

  const handleSelectPin = useCallback((pinId: string) => {
    setSelectedPinId(pinId)
  }, [])

  const activePinId = hoveredPinId ?? selectedPinId
  const activePin = LOCK_PINS.find((pin) => pin.id === activePinId) ?? null

  const laserGlowOpacity =
    lockedCount === 3
      ? 1
      : lockedCount === 2
        ? 0.72
        : lockedCount === 1
          ? 0.45
          : 0.25

  return (
    <section
      id="nosotros"
      onClick={() => setSelectedPinId(null)}
      className="relative overflow-hidden bg-[#06080d] pt-10 text-white scroll-mt-4"
    >
      {/* Grilla de puntos ultra sutil continua con el resto de la web */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      {/* Halo ambiental sutil detrás del mecanismo */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: celebratePulse ? 1 : allLocked ? 0.85 : 0.5 }}
        transition={{ duration: 0.5 }}
        className="pointer-events-none absolute left-1/2 top-[56%] h-[280px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,176,116,0.12)_0%,rgba(7,28,54,0.16)_48%,transparent_76%)] blur-[72px]"
      />

      {/* Contenedor compacto para encuadrar todo el mecanismo en un solo viewport de escritorio */}
      <div className="relative z-10 py-16 md:py-20">
        {/* 1. Encabezado superior izquierdo */}
        <div className="mx-auto mb-10 max-w-5xl px-6 md:mb-12">
          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl font-semibold tracking-tight leading-[1.06] text-white md:text-5xl"
          >
            <span className="block">Tres piezas.</span>
            <span className="block">Una sola llave.</span>
          </motion.h2>
        </div>

        {/* 2. Escenario del mecanismo interactivo de 3 pines + haz láser horizontal */}
        <div ref={stageRef} className="relative pt-8 md:pt-10">
          {/* Franja simétrica del láser: top-1/2 coincide exacto con la junta central de cada pin alineado */}
          <div className="relative flex h-[185px] w-full items-center justify-center md:h-[212px]">
            {/* Haz láser horizontal esmeralda (#00B074) de punta a punta */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2"
            >
              {/* Resplandor ambiental difuso del láser */}
              <motion.div
                animate={{
                  opacity: celebratePulse ? 1 : laserGlowOpacity,
                  scaleY: celebratePulse ? 1.55 : allLocked ? 1.2 : 0.95,
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="absolute inset-x-0 top-1/2 h-[48px] -translate-y-1/2 bg-[linear-gradient(90deg,transparent_0%,rgba(0,176,116,0.08)_12%,rgba(0,176,116,0.25)_50%,rgba(0,176,116,0.08)_88%,transparent_100%)] blur-xl"
              />

              {/* Línea central de 1px con glow esmeralda progresivo */}
              <motion.div
                animate={{
                  opacity: celebratePulse ? 1 : 0.48 + laserGlowOpacity * 0.52,
                }}
                transition={{ duration: 0.35 }}
                className="relative h-px w-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(0,176,116,0.45) 10%, #00B074 28%, #6EE7B7 50%, #00B074 72%, rgba(0,176,116,0.45) 90%, transparent 100%)",
                  boxShadow: celebratePulse
                    ? "0 0 14px #00B074, 0 0 34px rgba(0,176,116,0.85), 0 0 60px rgba(0,176,116,0.45)"
                    : allLocked
                      ? "0 0 10px rgba(0,176,116,0.95), 0 0 24px rgba(0,176,116,0.55)"
                      : "0 0 8px rgba(0,176,116,0.75), 0 0 18px rgba(0,176,116,0.35)",
                }}
              />

              {/* Onda de luz horizontal brillante al completar 3/3 */}
              {fullPulseKey > 0 && !prefersReducedMotion && (
                <motion.div
                  key={fullPulseKey}
                  initial={{ x: "-30%", opacity: 0 }}
                  animate={{ x: "130%", opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-1/2 left-0 h-[3px] w-[42%] -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[#ECFDF5] to-transparent shadow-[0_0_24px_#00B074,0_0_46px_#34D399]"
                />
              )}
            </div>

            {/* 3 columnas de pines en una sola fila horizontal */}
            <div className="relative z-10 mx-auto grid w-full max-w-4xl grid-cols-3 items-center gap-2 px-3 sm:gap-6 sm:px-6 md:gap-10">
              {LOCK_PINS.map((pin, index) => (
                <InteractiveLockPin
                  key={pin.id}
                  pin={pin}
                  index={index}
                  isLocked={lockedPins[index]}
                  isActive={activePinId === pin.id}
                  isInView={isInView}
                  flareCount={flareCounts[index]}
                  celebratePulse={celebratePulse}
                  prefersReducedMotion={prefersReducedMotion}
                  onLockPin={handleLockPin}
                  onHoverChange={handleHoverChange}
                  onSelect={handleSelectPin}
                />
              ))}
            </div>
          </div>

          {/* 3. Nombres + ícono SVG explícito de LinkedIn (siempre nítido en PC y mobile) */}
          <div className="relative z-10 mx-auto mt-[14px] grid w-full max-w-4xl grid-cols-3 gap-1.5 px-2 sm:gap-6 sm:px-6 md:mt-[18px] md:gap-10">
            {LOCK_PINS.map((pin) => {
              const isActive = activePinId === pin.id
              return (
                <div
                  key={`${pin.id}-member`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") {
                      setHoveredPinId(pin.id)
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === "mouse") {
                      setHoveredPinId((current) =>
                        current === pin.id ? null : current
                      )
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-col items-center text-center"
                >
                  <a
                    href={pin.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver perfil de LinkedIn de ${pin.name}`}
                    className={cn(
                      "group inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5 transition-all hover:border-[#00B074]/50 hover:bg-[#00B074]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] sm:px-3",
                      isActive && "border-[#00B074]/40 bg-[#00B074]/[0.06]"
                    )}
                  >
                    <span className="text-xs font-medium leading-tight text-white/95 sm:text-sm">
                      {pin.name}
                    </span>
                    <LinkedInIcon />
                  </a>

                  {pin.role && pin.role.trim().length > 0 && (
                    <span className="mt-1 text-xs text-slate-400">
                      {pin.role}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* 4. Bloque descriptivo de socios fundadores con altura fija (cero saltos de layout) */}
        <div className="mx-auto mt-[28px] max-w-2xl px-6 text-center md:mt-[32px]">
          <div className="flex min-h-[104px] flex-col items-center justify-start">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activePin ? activePin.id : "resting"}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="flex flex-col items-center"
              >
                <span className="mb-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#00B074] uppercase">
                  {activePin ? activePin.badgeLabel : RESTING_BADGE}
                </span>
                <p className="text-pretty text-sm leading-relaxed text-slate-200 md:text-base">
                  {activePin ? activePin.bio : RESTING_BIO}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-2.5 h-[18px]">
              <AnimatePresence>
                {!allLocked && !lockedPins[2] && (
                  <motion.p
                    key="align-hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-xs text-slate-500"
                  >
                    Tocá o arrastrá la pieza 03 para alinear la llave
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
