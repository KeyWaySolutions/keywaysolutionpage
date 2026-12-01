"use client"

import { useEffect, useRef, useState } from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion"

const HORIZON_Y = 500
// Columnas arquitectónicas simétricas en coordenadas 0..1440
const GRID_COLS = [120, 320, 520, 720, 920, 1120, 1320]
// Proyecciones en perspectiva 3D desde el horizonte hacia el borde inferior (y=900)
const FLOOR_LINES = [
  { x1: 720, x2: 720 },
  { x1: 520, x2: 240 },
  { x1: 920, x2: 1200 },
  { x1: 320, x2: -220 },
  { x1: 1120, x2: 1660 },
  { x1: 120, x2: -680 },
  { x1: 1320, x2: 2120 },
]
// Líneas transversales del suelo en progresión geométrica para profundidad espacial
const FLOOR_HORIZONTALS = [518, 544, 580, 630, 698, 788, 898]
// Cruces de registro (+) en las intersecciones de la pared superior
const CROSS_Y_MAIN = 300
const CROSS_Y_SUB_TOP = 180
const CROSS_Y_SUB_MID = 400
const SUB_CROSS_X = [220, 420, 620, 820, 1020, 1220]
const RULER_TICKS = Array.from({ length: 25 }, (_, i) => i)

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [scrollRange, setScrollRange] = useState(720)

  // Posición normalizada del cursor [-1, 1] con useSpring suave para rotación 3D real
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { stiffness: 65, damping: 22 }
  const smoothX = useSpring(mouseX, springConfig)
  const smoothY = useSpring(mouseY, springConfig)

  // Rotación 3D del logo KWS al mover el cursor (claramente de costado con perspectiva real)
  const rotateX = useTransform(smoothY, [-1, 1], [12, -12])
  const rotateY = useTransform(smoothX, [-1, 1], [-15, 15])

  // Plano del suelo (transform-style: flat, sin inclinación): luz y sombra reaccionan solo en traslación x/y
  const lightShadowX = useTransform(smoothX, [-1, 1], [14, -14])
  const lightShadowY = useTransform(smoothY, [-1, 1], [5, -5])

  // Grilla arquitectónica de fondo con parallax mínimo
  const gridX = useTransform(smoothX, [-1, 1], [4, -4])
  const gridY = useTransform(smoothY, [-1, 1], [3, -3])

  // Escalado dinámico suave al hacer scroll hacia abajo (scrollYProgress 0 -> 1, scale 1.0 -> 1.24)
  const { scrollY } = useScroll()
  const scrollYProgress = useTransform(scrollY, [0, scrollRange], [0, 1])
  const scrollScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.24]
  )

  useEffect(() => {
    const updateRange = () => {
      setScrollRange(Math.max(window.innerHeight * 0.85, 560))
    }
    updateRange()
    window.addEventListener("resize", updateRange, { passive: true })
    return () => window.removeEventListener("resize", updateRange)
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return

    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    mouseX.set(Math.max(-1, Math.min(1, nx)))
    mouseY.set(Math.max(-1, Math.min(1, ny)))
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <section
      id="inicio"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="sticky top-0 z-10 flex h-[100svh] min-h-[640px] w-full flex-col items-center justify-center overflow-x-clip overflow-y-visible bg-gradient-to-b from-[#FFFFFF] via-[#FCFDFF] to-[#F4F7FA] pt-14 pb-10 text-slate-900"
    >
      {/* Wrapper de recorte exclusivo para la grilla de fondo (permite que el logo crezca sin recorte) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Capa 3: Lienzo Arquitectónico con parallax mínimo */}
        <motion.div
          style={{
            x: prefersReducedMotion ? 0 : gridX,
            y: prefersReducedMotion ? 0 : gridY,
          }}
          className="pointer-events-none absolute -inset-3 will-change-transform"
        >
        {/* Halo de iluminación ambiental blanca/celeste súper sutil detrás del logo */}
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

          {/* 1. Pared superior: grilla ortogonal ultra fina */}
          <g stroke="url(#wallLineGrad)" strokeWidth="1">
            {GRID_COLS.map((x) => (
              <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={HORIZON_Y} />
            ))}
            <line x1={0} y1={100} x2={1440} y2={100} />
            <line x1={0} y1={CROSS_Y_MAIN} x2={1440} y2={CROSS_Y_MAIN} />
          </g>

          {/* Línea de horizonte arquitectónica */}
          <line
            x1={0}
            y1={HORIZON_Y}
            x2={1440}
            y2={HORIZON_Y}
            stroke="url(#horizonFade)"
            strokeWidth="1"
          />

          {/* 2. Plano inferior en perspectiva 3D */}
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

          {/* 3. Cruces de registro (+) principales en la intersección superior */}
          <g stroke="rgba(15, 23, 42, 0.24)" strokeWidth="1.15" strokeLinecap="round">
            {GRID_COLS.map((x) => (
              <g key={`cx-${x}`}>
                <line x1={x - 7} y1={CROSS_Y_MAIN} x2={x + 7} y2={CROSS_Y_MAIN} />
                <line x1={x} y1={CROSS_Y_MAIN - 7} x2={x} y2={CROSS_Y_MAIN + 7} />
              </g>
            ))}
          </g>

          {/* Cruces de registro (+) secundarias tenues en centros de celdas */}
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

        {/* Sutiles marcas de regla vertical en los laterales izquierdo y derecho */}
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
      </div>

      {/* Contenido Principal Centrado del Hero (sin z-index propio ni overflow-hidden para mix-blend-multiply y scale libre) */}
      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 text-center">
        {/* Bloque del Protagonista: Plano de Suelo Fijo (flat) + Logo KWS con Perspectiva 3D Real */}
        <div className="relative flex w-full flex-col items-center justify-center">
          {/* Plano del suelo separado (transform-style: flat, SIN rotación angular) para luz de cerradura y sombra */}
          <div
            aria-hidden="true"
            style={{ transformStyle: "flat" }}
            className="pointer-events-none absolute inset-0"
          >
            {/* Pulso de luz volumétrico CSS detrás del centro inferior de la W */}
            <motion.div
              style={{
                x: prefersReducedMotion ? 0 : lightShadowX,
                y: prefersReducedMotion ? 0 : lightShadowY,
              }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: [0.25, 0.4, 0.25],
                      scale: [0.96, 1.05, 0.96],
                    }
              }
              transition={{
                duration: 5.5,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="pointer-events-none absolute left-1/2 top-[53%] h-[150px] w-[220px] sm:h-[210px] sm:w-[300px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-[radial-gradient(ellipse_55%_75%_at_50%_22%,rgba(0,176,116,0.42)_0%,rgba(45,212,191,0.22)_42%,rgba(0,176,116,0.06)_72%,transparent_100%)] blur-[22px] will-change-transform"
            />

            {/* Sombra ambiental elíptica fija en el suelo (NO se inclina con el logo) */}
            <motion.div
              style={{
                x: prefersReducedMotion ? 0 : lightShadowX,
                y: prefersReducedMotion ? 0 : lightShadowY,
              }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scaleX: [1, 0.93, 1],
                      scaleY: [1, 0.88, 1],
                    }
              }
              transition={{
                duration: 5.5,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="pointer-events-none absolute bottom-[16%] sm:bottom-[15%] left-1/2 h-7 sm:h-9 w-[66vw] max-w-[540px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(11,37,69,0.22)_0%,rgba(0,56,101,0.1)_48%,transparent_80%)] blur-[16px] will-change-transform"
            />
          </div>

          {/* Contenedor externo con mix-blend-multiply y escalado dinámico al scrollear (sin overflow-hidden) */}
          <motion.div
            style={{
              scale: scrollScale,
            }}
            className="relative w-[88vw] max-w-[780px] select-none pointer-events-none mix-blend-multiply will-change-transform"
          >
            {/* Escenario 3D padre con perspective: 1800px y transform-style: preserve-3d */}
            <div
              style={{
                perspective: 1800,
                transformStyle: "preserve-3d",
              }}
              className="w-full"
            >
              {/* Logo KWS: levitación vertical + rotación 3D (-12..12° X, -15..15° Y) + translateZ(50px) */}
              <motion.div
                animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
                transition={{
                  duration: 5.5,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
                style={{
                  rotateX: prefersReducedMotion ? 0 : rotateX,
                  rotateY: prefersReducedMotion ? 0 : rotateY,
                  z: prefersReducedMotion ? 0 : 50,
                  transformStyle: "preserve-3d",
                }}
                className="w-full will-change-transform"
              >
                {/* Recorte leve de bordes externos + máscara radial suave intactos */}
                <div
                  className="[mask-image:radial-gradient(ellipse_78%_75%_at_50%_46%,black_62%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_78%_75%_at_50%_46%,black_62%,transparent_100%)]"
                  style={{ clipPath: "inset(4% 4% 6% 4%)" }}
                >
                  <img
                    src="/images/kws-crystal.png"
                    alt="KeyWay Solutions"
                    width={1024}
                    height={576}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    className="block h-auto w-full scale-[1.06] mix-blend-multiply select-none pointer-events-none"
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Tipografía Mínima: Eslogan único en una sola línea (z-40 siempre 100% nítido por encima de la luz) */}
        <h1 className="relative z-40 -mt-7 sm:-mt-12 md:-mt-14 text-2xl md:text-3xl font-medium tracking-tight text-[#0B2545]">
          El camino a tu solución.
        </h1>

        {/* Único Botón CTA estilo píldora con micro-punto luminoso esmeralda */}
        <div className="relative z-40 mt-5 sm:mt-6 flex items-center justify-center">
          <a
            href="#contacto"
            className="group relative inline-flex items-center justify-center gap-2 rounded-full bg-[#0B2545] px-7 py-3 text-sm font-medium text-white shadow-[0_14px_30px_-8px_rgba(11,37,69,0.48),0_4px_12px_rgba(0,56,101,0.22)] transition-all duration-200 hover:bg-[#003865] hover:shadow-[0_18px_36px_-8px_rgba(0,56,101,0.52),0_0_18px_rgba(0,176,116,0.18)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <span>Agendar Consulta</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>

            {/* Micro-punto luminoso verde esmeralda (#00B074) en el borde superior derecho */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-0.5 right-1.5 flex size-2.5 items-center justify-center"
            >
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00B074]/60" />
              <span className="relative inline-flex size-2 rounded-full bg-[#00B074] shadow-[0_0_10px_#00B074,0_0_4px_#6ee7b7]" />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
