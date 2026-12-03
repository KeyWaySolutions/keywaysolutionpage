"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type PanInfo,
} from "framer-motion"
import { cn } from "@/lib/utils"

interface LockPinMember {
  id: string
  number: string
  label: string
  name: string
  role: string
  linkedin: string
  description: string
  tone: "titanium" | "sapphire" | "deep-sapphire"
}

const LOCK_PINS: LockPinMember[] = [
  {
    id: "trato-directo",
    number: "01",
    label: "TRATO DIRECTO",
    name: "Octavio Leiva",
    role: "",
    linkedin: "https://www.linkedin.com/in/octavio-leiva-048407288",
    description:
      "Sin intermediarios ni capas comerciales: hablás desde el día uno con quienes diseñan y construyen tu solución.",
    tone: "titanium",
  },
  {
    id: "ingenieria-real",
    number: "02",
    label: "INGENIERÍA REAL",
    name: "Damián Ducret",
    role: "",
    linkedin: "https://www.linkedin.com/in/damian-ducret",
    description:
      "Arquitectura limpia, criterio técnico y código pensado para responder en producción desde el primer lanzamiento.",
    tone: "sapphire",
  },
  {
    id: "escala-propia",
    number: "03",
    label: "ESCALA PROPIA",
    name: "Valentina Schenberger",
    role: "",
    linkedin: "https://www.linkedin.com/in/valentinaschenberger2004",
    description:
      "Tecnología tuya, documentada y sin ataduras, preparada para sumar módulos y crecer al ritmo de tu negocio.",
    tone: "deep-sapphire",
  },
]

const RESTING_COPY =
  "Tres especialistas alineados de punta a punta con tu negocio."

const PIN_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 22,
  mass: 0.9,
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  )
}

interface PinCylinderVisualProps {
  tone: LockPinMember["tone"]
  isAligned: boolean
  isActive: boolean
}

function PinCylinderVisual({
  tone,
  isAligned,
  isActive,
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
        "relative h-[155px] w-[78px] select-none sm:h-[190px] sm:w-[96px] md:h-[220px] md:w-[116px]",
        "transition-[filter] duration-300",
        isActive
          ? "drop-shadow-[0_0_24px_rgba(0,176,116,0.34)]"
          : isAligned
            ? "drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)]"
            : "drop-shadow-[0_18px_32px_rgba(0,0,0,0.75)]"
      )}
    >
      {/* Cápsula cilíndrica externa en cristal esmerilado y metal zafiro */}
      <div
        className={cn(
          "relative size-full overflow-hidden rounded-[18px] md:rounded-[24px] transition-all duration-300",
          "border",
          isActive
            ? "border-[#00B074]/70 shadow-[inset_0_0_22px_rgba(0,176,116,0.22),0_0_0_1px_rgba(0,176,116,0.28)]"
            : isAligned
              ? "border-white/20 shadow-[inset_0_0_18px_rgba(148,197,235,0.12)]"
              : "border-white/22 shadow-[inset_0_0_18px_rgba(0,176,116,0.14)]"
        )}
      >
        {/* === MITAD SUPERIOR: Cristal esmerilado translúcido + núcleo metálico superior === */}
        <div className="relative h-1/2 w-full overflow-hidden">
          {/* Cristal esmerilado base */}
          <div
            className="absolute inset-0 backdrop-blur-[5px]"
            style={{
              background:
                "linear-gradient(90deg, rgba(203,225,242,0.28) 0%, rgba(186,214,236,0.12) 22%, rgba(120,154,185,0.06) 54%, rgba(164,208,230,0.18) 86%, rgba(210,235,248,0.32) 100%)",
            }}
          />

          {/* Núcleo cilíndrico interno superior */}
          <div
            className="absolute inset-x-[17%] top-[16%] bottom-0 rounded-t-[9px] md:rounded-t-[12px] opacity-95"
            style={{
              background: upperCoreGradient,
              boxShadow:
                "inset 0 2px 6px rgba(255,255,255,0.28), 0 0 12px rgba(4,10,22,0.55)",
            }}
          />

          {/* Tapa superior del núcleo interno */}
          <div
            className="absolute inset-x-[17%] top-[13%] h-[10px] rounded-[50%] md:h-[13px]"
            style={{
              background:
                "linear-gradient(180deg, rgba(226,238,248,0.45) 0%, rgba(70,104,138,0.35) 100%)",
              border: "1px solid rgba(255,255,255,0.28)",
            }}
          />

          {/* Velo esmerilado frontal sobre el núcleo */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(235,245,255,0.22) 0%, rgba(205,226,244,0.09) 55%, rgba(160,210,225,0.14) 100%)",
            }}
          />

          {/* Rebotes internos de luz esmeralda en el cristal superior al acercarse/alinearse al láser */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-12 transition-opacity duration-300 md:h-16",
              isAligned ? "opacity-90" : isActive ? "opacity-60" : "opacity-25"
            )}
            style={{
              background:
                "radial-gradient(ellipse 85% 95% at 72% 100%, rgba(0,176,116,0.46) 0%, rgba(0,176,116,0.16) 48%, transparent 80%)",
            }}
          />

          {/* Tapa elíptica superior del cilindro de cristal */}
          <div
            className="pointer-events-none absolute inset-x-[3px] top-[2px] h-[14px] rounded-[50%] md:inset-x-[4px] md:top-[3px] md:h-[19px]"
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
          {/* Base zafiro profundo #071C36 / obsidiana */}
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
            className="absolute inset-x-[17%] top-0 bottom-[14%] rounded-b-[9px] md:rounded-b-[12px]"
            style={{
              background: lowerCoreGradient,
              boxShadow:
                "inset 0 -2px 6px rgba(0,176,116,0.14), 0 0 12px rgba(2,6,14,0.65)",
            }}
          />

          {/* Refracción interna esmeralda debajo de la junta */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 h-10 transition-opacity duration-300 md:h-14",
              isAligned ? "opacity-85" : "opacity-20"
            )}
            style={{
              background:
                "radial-gradient(ellipse 90% 100% at 50% 0%, rgba(0,176,116,0.34) 0%, rgba(0,176,116,0.08) 55%, transparent 85%)",
            }}
          />

          {/* Destello esmeralda en el borde inferior cuando el pin está elevado sobre el láser */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-10 transition-opacity duration-300",
              !isAligned ? "opacity-90" : "opacity-15"
            )}
            style={{
              background:
                "radial-gradient(ellipse 75% 90% at 50% 100%, rgba(0,176,116,0.55) 0%, rgba(0,176,116,0.12) 55%, transparent 85%)",
            }}
          />

          {/* Bisel elíptico inferior */}
          <div
            className="pointer-events-none absolute inset-x-[4px] bottom-[3px] h-[12px] rounded-[50%] md:inset-x-[5px] md:bottom-[4px] md:h-[16px]"
            style={{
              borderBottom: isAligned
                ? "1px solid rgba(186,225,245,0.38)"
                : "1px solid rgba(0,176,116,0.65)",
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
            background: isAligned
              ? "linear-gradient(180deg, rgba(167,243,208,0.32) 0%, rgba(0,176,116,0.36) 50%, rgba(167,243,208,0.22) 100%)"
              : "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(167,243,208,0.18) 50%, rgba(0,176,116,0.36) 100%)",
          }}
        />

        {/* === JUNTA HORIZONTAL CENTRAL (LÍNEA DE CORTE / SHEAR SEAM EXACTA AL 50%) === */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
        >
          {/* Bisel oscuro mecanizado */}
          <div className="h-[1.5px] w-full bg-[#02060d]/90" />
          {/* Filo luminoso de la junta */}
          <div
            className={cn(
              "h-[1.5px] w-full transition-all duration-300",
              isAligned
                ? "bg-gradient-to-r from-[#00B074]/70 via-[#A7F3D0] to-[#00B074]/70 shadow-[0_0_12px_rgba(0,176,116,0.95),0_0_24px_rgba(0,176,116,0.55)]"
                : isActive
                  ? "bg-gradient-to-r from-white/25 via-[#6EE7B7]/85 to-white/25 shadow-[0_0_8px_rgba(0,176,116,0.5)]"
                  : "bg-gradient-to-r from-white/15 via-white/45 to-white/15"
            )}
          />
        </div>
      </div>
    </div>
  )
}

export function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const isInView = useInView(stageRef, { once: true, amount: 0.3 })

  // Pins 01 & 02 alinean al entrar en viewport; Pin 03 inicia elevado esperando interacción
  const [alignedPins, setAlignedPins] = useState<[boolean, boolean, boolean]>([
    true,
    true,
    false,
  ])
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null)
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const [hasCompletedEntry, setHasCompletedEntry] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Contadores para disparar destellos radiales puntuales al encajar cada pin y pulso completo al alinear los 3
  const [flareCounts, setFlareCounts] = useState<[number, number, number]>([
    0, 0, 0,
  ])
  const [fullPulseKey, setFullPulseKey] = useState(0)

  const wasDraggingRef = useRef(false)
  const prevAllAlignedRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  const alignedCount = alignedPins.filter(Boolean).length
  const allAligned = alignedCount === 3

  // Dispara el pulso luminoso de punta a punta del láser al completarse las 3 piezas
  useEffect(() => {
    if (allAligned && !prevAllAlignedRef.current) {
      setFullPulseKey((k) => k + 1)
    }
    prevAllAlignedRef.current = allAligned
  }, [allAligned])

  useEffect(() => {
    if (!isInView || hasCompletedEntry) return
    const timer = window.setTimeout(() => setHasCompletedEntry(true), 450)
    return () => window.clearTimeout(timer)
  }, [isInView, hasCompletedEntry])

  const elevatedOffset = isMobile ? -48 : -64

  const setPinAligned = useCallback((index: number, nextAligned: boolean) => {
    setHasCompletedEntry(true)
    setAlignedPins((prev) => {
      if (prev[index] === nextAligned) return prev
      const next: [boolean, boolean, boolean] = [...prev] as [
        boolean,
        boolean,
        boolean,
      ]
      next[index] = nextAligned
      return next
    })
    if (nextAligned) {
      setFlareCounts((prev) => {
        const next: [number, number, number] = [...prev] as [
          number,
          number,
          number,
        ]
        next[index] = prev[index] + 1
        return next
      })
    }
  }, [])

  const handlePinClick = useCallback(
    (index: number, pinId: string, isPointerTouch: boolean) => {
      if (wasDraggingRef.current) return
      const currentlyAligned = alignedPins[index]
      const nextAligned = !currentlyAligned
      setPinAligned(index, nextAligned)
      if (isPointerTouch) {
        setSelectedPinId(pinId)
      }
    },
    [alignedPins, setPinAligned]
  )

  const handleDragEnd = useCallback(
    (index: number, info: PanInfo) => {
      setDraggingIndex(null)
      const currentlyAligned = alignedPins[index]
      const startY = currentlyAligned ? 0 : elevatedOffset
      const projectedY = startY + info.offset.y
      const snapThreshold = elevatedOffset * 0.45

      const shouldAlign =
        info.velocity.y > 180
          ? true
          : info.velocity.y < -180
            ? false
            : projectedY > snapThreshold

      setPinAligned(index, shouldAlign)

      window.setTimeout(() => {
        wasDraggingRef.current = false
      }, 60)
    },
    [alignedPins, elevatedOffset, setPinAligned]
  )

  const activePinId = hoveredPinId ?? selectedPinId
  const activePin = LOCK_PINS.find((pin) => pin.id === activePinId) ?? null

  // Intensidad progresiva del haz láser según la cantidad de pines alineados
  const laserGlowOpacity =
    alignedCount === 3
      ? 1
      : alignedCount === 2
        ? 0.72
        : alignedCount === 1
          ? 0.45
          : 0.25

  return (
    <section
      id="nosotros"
      ref={sectionRef}
      onClick={() => setSelectedPinId(null)}
      className="relative min-h-[90vh] overflow-hidden bg-[#06080d] py-28 text-white scroll-mt-12 md:py-36"
    >
      {/* Grilla de puntos ultra sutil continua con el resto de la web */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      {/* Halo ambiental ultra sutil en zafiro/esmeralda detrás del mecanismo */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: allAligned ? 0.95 : 0.55 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute left-1/2 top-[54%] h-[340px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,176,116,0.11)_0%,rgba(7,28,54,0.16)_46%,transparent_76%)] blur-[72px]"
      />

      {/* 1. Encabezado superior izquierdo */}
      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl font-semibold tracking-tight leading-[1.05] text-white md:text-6xl"
        >
          <span className="block">Tres piezas.</span>
          <span className="block">Una sola llave.</span>
        </motion.h2>
      </div>

      {/* 2. Escenario del mecanismo interactivo de 3 pines + haz láser horizontal */}
      <div ref={stageRef} className="relative z-10 mt-20 md:mt-28">
        {/* Franja simétrica del láser: top-1/2 coincide exactamente con la junta central de cada pin alineado */}
        <div className="relative flex h-[210px] w-full items-center justify-center md:h-[280px]">
          {/* Haz láser horizontal esmeralda (#00B074) de punta a punta */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2"
          >
            {/* Resplandor ambiental difuso del láser */}
            <motion.div
              animate={{
                opacity: laserGlowOpacity,
                scaleY: allAligned ? 1.25 : 0.95,
              }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-x-0 top-1/2 h-12 -translate-y-1/2 bg-[linear-gradient(90deg,transparent_0%,rgba(0,176,116,0.08)_12%,rgba(0,176,116,0.22)_50%,rgba(0,176,116,0.08)_88%,transparent_100%)] blur-xl"
            />

            {/* Línea central de 1px con glow esmeralda progresivo */}
            <motion.div
              animate={{
                opacity: 0.45 + laserGlowOpacity * 0.55,
              }}
              transition={{ duration: 0.4 }}
              className="relative h-px w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(0,176,116,0.45) 10%, #00B074 28%, #6EE7B7 50%, #00B074 72%, rgba(0,176,116,0.45) 90%, transparent 100%)",
                boxShadow: allAligned
                  ? "0 0 10px rgba(0,176,116,0.95), 0 0 26px rgba(0,176,116,0.6), 0 0 48px rgba(0,176,116,0.3)"
                  : "0 0 8px rgba(0,176,116,0.75), 0 0 18px rgba(0,176,116,0.35)",
              }}
            />

            {/* Pulso luminoso completo de izquierda a derecha al alinear los 3 pines */}
            {fullPulseKey > 0 && !prefersReducedMotion && (
              <motion.div
                key={fullPulseKey}
                initial={{ x: "-25%", opacity: 0 }}
                animate={{ x: "125%", opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-1/2 left-0 h-[3px] w-[38%] -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[#A7F3D0] to-transparent shadow-[0_0_24px_#00B074,0_0_40px_#6EE7B7]"
              />
            )}
          </div>

          {/* 3 columnas de pines en una sola fila horizontal (desktop y mobile) */}
          <div className="relative z-10 mx-auto grid w-full max-w-4xl grid-cols-3 items-center gap-2 px-3 sm:gap-6 sm:px-6 md:gap-10">
            {LOCK_PINS.map((pin, index) => {
              const isAligned = alignedPins[index]
              const isActive = activePinId === pin.id
              const isDragging = draggingIndex === index
              const shouldAnimateEntry = prefersReducedMotion || isInView

              const targetY = !shouldAnimateEntry
                ? elevatedOffset - 40
                : isAligned
                  ? 0
                  : elevatedOffset

              return (
                <div
                  key={pin.id}
                  className="relative flex items-center justify-center"
                >
                  {/* Chispa/destello sutil sobre el láser cuando un pin está elevado esperando encajar */}
                  <AnimatePresence>
                    {!isAligned && shouldAnimateEntry && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{
                          opacity: prefersReducedMotion ? 0.85 : [0.55, 1, 0.55],
                          scale: prefersReducedMotion ? 1 : [0.88, 1.12, 0.88],
                        }}
                        exit={{ opacity: 0, scale: 0.4 }}
                        transition={{
                          duration: 2.2,
                          repeat: prefersReducedMotion ? 0 : Infinity,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
                      >
                        {/* Núcleo brillante */}
                        <span className="block size-2.5 rounded-full bg-[#D1FAE5] shadow-[0_0_12px_#00B074,0_0_26px_#00B074,0_0_44px_rgba(0,176,116,0.8)]" />
                        {/* Destello horizontal */}
                        <span className="absolute top-1/2 left-1/2 h-[1.5px] w-14 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#A7F3D0] to-transparent md:w-20" />
                        {/* Destello vertical */}
                        <span className="absolute top-1/2 left-1/2 h-10 w-[1.5px] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-[#A7F3D0] to-transparent md:h-14" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Destello radial puntual (flare) al encajar el pin en la línea de corte */}
                  {flareCounts[index] > 0 && !prefersReducedMotion && (
                    <motion.div
                      key={`${pin.id}-flare-${flareCounts[index]}`}
                      aria-hidden="true"
                      initial={{ scale: 0.35, opacity: 0.95 }}
                      animate={{ scale: 2.15, opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none absolute top-1/2 left-1/2 z-30 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.9)_0%,rgba(0,176,116,0.45)_38%,transparent_72%)] md:size-24"
                    />
                  )}

                  {/* Pin cilíndrico arrastrable y clicable */}
                  <motion.div
                    role="button"
                    tabIndex={0}
                    aria-pressed={isAligned}
                    aria-label={`${pin.number} · ${pin.label} — ${pin.name}. ${
                      isAligned
                        ? "Pieza alineada. Tocá o deslizá hacia arriba para liberar."
                        : "Tocá o deslizá hacia abajo para alinear la pieza."
                    }`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: elevatedOffset - 46 }
                    }
                    animate={{
                      opacity: shouldAnimateEntry ? 1 : 0,
                      y: targetY,
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                            y: {
                              ...PIN_SPRING,
                              delay:
                                isInView && !hasCompletedEntry && !isDragging
                                  ? index * 0.09
                                  : 0,
                            },
                            opacity: {
                              duration: 0.45,
                              delay: index * 0.08,
                            },
                          }
                    }
                    drag="y"
                    dragConstraints={{
                      top: elevatedOffset - 12,
                      bottom: 14,
                    }}
                    dragElastic={0.14}
                    dragMomentum={false}
                    onDragStart={() => {
                      wasDraggingRef.current = true
                      setDraggingIndex(index)
                      setSelectedPinId(pin.id)
                    }}
                    onDragEnd={(_, info) => handleDragEnd(index, info)}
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
                        setSelectedPinId((current) =>
                          current === pin.id ? null : current
                        )
                      }
                    }}
                    onFocus={() => setSelectedPinId(pin.id)}
                    onClick={(e) => {
                      e.stopPropagation()
                      const isTouchLike =
                        e.nativeEvent instanceof PointerEvent
                          ? e.nativeEvent.pointerType !== "mouse"
                          : isMobile
                      handlePinClick(index, pin.id, isTouchLike)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        e.stopPropagation()
                        setSelectedPinId(pin.id)
                        setPinAligned(index, !isAligned)
                      }
                    }}
                    className={cn(
                      "group relative cursor-grab touch-none outline-none will-change-transform active:cursor-grabbing",
                      "focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-4 focus-visible:ring-offset-[#06080d] rounded-[24px]"
                    )}
                  >
                    {/* Micro-movimiento sutil de respiración cuando el pin no está alineado */}
                    <motion.div
                      animate={
                        !isAligned &&
                        !isDragging &&
                        !prefersReducedMotion &&
                        shouldAnimateEntry
                          ? { y: [0, -5, 0] }
                          : { y: 0 }
                      }
                      transition={
                        !isAligned && !isDragging && !prefersReducedMotion
                          ? {
                              duration: 2.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                          : { duration: 0.25 }
                      }
                      className="relative"
                    >
                      {/* Etiqueta superior flotante vinculada al pin */}
                      <div className="pointer-events-none absolute bottom-full left-1/2 mb-3 w-max max-w-[104px] -translate-x-1/2 text-center sm:max-w-none md:mb-4">
                        <span
                          className={cn(
                            "inline-flex flex-wrap items-center justify-center gap-x-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors duration-200 sm:text-xs md:flex-nowrap md:whitespace-nowrap md:tracking-[0.15em]",
                            isActive ? "text-white" : "text-slate-300/85"
                          )}
                        >
                          <span
                            className={cn(
                              "font-semibold transition-colors duration-200",
                              isActive || !isAligned
                                ? "text-[#34D399]"
                                : "text-[#00B074]"
                            )}
                          >
                            {pin.number}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span>{pin.label}</span>
                        </span>
                      </div>

                      <PinCylinderVisual
                        tone={pin.tone}
                        isAligned={isAligned}
                        isActive={isActive}
                      />
                    </motion.div>
                  </motion.div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 3. Nombres e ícono minimalista de LinkedIn fijos debajo de cada columna (sin saltar al mover el pin) */}
        <div className="relative z-10 mx-auto mt-3 grid w-full max-w-4xl grid-cols-3 gap-2 px-3 sm:gap-6 sm:px-6 md:mt-5 md:gap-10">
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
                <div className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
                  <span
                    className={cn(
                      "text-xs font-medium transition-colors duration-200 sm:text-sm md:text-base",
                      isActive ? "text-white" : "text-white/90"
                    )}
                  >
                    {pin.name}
                  </span>
                  <a
                    href={pin.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Perfil de LinkedIn de ${pin.name}`}
                    title={`LinkedIn de ${pin.name}`}
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors duration-200 hover:text-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
                  >
                    <LinkedInIcon className="size-3.5 md:size-4" />
                  </a>
                </div>

                {pin.role.trim().length > 0 && (
                  <span className="mt-0.5 text-xs text-slate-400">
                    {pin.role}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Frase de cierre dinámica inferior centrada + hint sutil */}
      <div className="relative z-10 mx-auto mt-10 max-w-2xl px-6 text-center md:mt-14">
        <div className="flex min-h-[3.5rem] items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activePin ? activePin.id : "resting"}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={cn(
                "text-pretty text-sm leading-relaxed md:text-base",
                activePin ? "text-slate-200" : "text-slate-300"
              )}
            >
              {activePin ? activePin.description : RESTING_COPY}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-2 h-5">
          <AnimatePresence>
            {!allAligned && !alignedPins[2] && (
              <motion.p
                key="align-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="text-xs text-slate-500"
              >
                Tocá o deslizá la pieza 03 para alinear la llave
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
