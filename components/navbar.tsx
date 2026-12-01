"use client"

import { useState, useEffect } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { KeyholeIcon } from "@/components/icons/KeyholeIcon"

const links = [
  { label: "Servicios", href: "#servicios" },
  { label: "Tecnologías", href: "#tecnologias" },
  { label: "Nosotros", href: "#nosotros" },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [darkSurface, setDarkSurface] = useState(false)

  useEffect(() => {
    const updateNavState = () => {
      const heroEl = document.getElementById("inicio")
      const vh = window.innerHeight || 800

      if (heroEl) {
        const rect = heroEl.getBoundingClientRect()
        const scrollableSpan = Math.max(rect.height - vh, 1)
        const progress = Math.min(Math.max(-rect.top / scrollableSpan, 0), 1)

        // Sincronizado con la fase 0.55 -> 0.90 (Oscurecimiento total hacia #06080d)
        const isDarkPhase = progress >= 0.62
        setDarkSurface(isDarkPhase)
        setPastHero(isDarkPhase)
      } else {
        const isDark = window.scrollY > vh * 0.85
        setDarkSurface(isDark)
        setPastHero(isDark)
      }
    }

    updateNavState()
    window.addEventListener("scroll", updateNavState, { passive: true })
    window.addEventListener("resize", updateNavState, { passive: true })
    return () => {
      window.removeEventListener("scroll", updateNavState)
      window.removeEventListener("resize", updateNavState)
    }
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-all duration-300",
        darkSurface
          ? "border-white/10 bg-[#06080d]/80 shadow-[0_4px_24px_rgba(0,0,0,0.32)]"
          : "border-slate-200/75 bg-white/80 shadow-[0_1px_12px_rgba(15,23,42,0.03)]"
      )}
    >
      <nav
        aria-label="Navegación principal"
        className="mx-auto grid h-16 max-w-[1360px] grid-cols-3 items-center px-5 sm:px-8"
      >
        {/* Izquierda: Únicamente el ícono geométrico de la cerradura */}
        <div className="flex items-center justify-start">
          <a
            href="#top"
            aria-label="KeyWay Solutions — Volver al inicio"
            className="group inline-flex items-center justify-center rounded-md p-1.5 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
          >
            <KeyholeIcon className="h-7 w-auto transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,176,116,0.35)]" />
          </a>
        </div>

        {/* Centro: 3 enlaces centrados matemáticamente respecto a la pantalla */}
        <div className="hidden items-center justify-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium tracking-[-0.01em] transition-colors duration-200",
                darkSurface
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-700 hover:text-[#003865]"
              )}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Espacio central vacío en móvil para mantener grid de 3 columnas */}
        <div className="md:hidden" />

        {/* Derecha: Indicador • 01 en el Hero -> Agendar Consulta → al hacer scroll */}
        <div className="flex items-center justify-end gap-3">
          {/* Contenedor animado desktop */}
          <div className="relative hidden h-9 items-center justify-end md:flex">
            {/* Estado inicial en Hero: punto verde esmeralda pulsante + 01 */}
            <div
              aria-hidden={pastHero}
              className={cn(
                "flex items-center gap-2.5 transition-all duration-300 ease-out",
                pastHero
                  ? "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
                  : "translate-y-0 scale-100 opacity-100"
              )}
            >
              <span className="relative flex size-2.5 items-center justify-center">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00B074]/45" />
                <span className="relative inline-flex size-2 rounded-full bg-[#00B074] shadow-[0_0_8px_rgba(0,176,116,0.65)]" />
              </span>
              <span
                className={cn(
                  "font-mono text-xs tracking-wider transition-colors duration-300",
                  darkSurface ? "text-slate-400" : "text-slate-500"
                )}
              >
                01
              </span>
            </div>

            {/* Estado scrolled: botón compacto Agendar Consulta → */}
            <a
              href="#contacto"
              tabIndex={pastHero ? 0 : -1}
              aria-hidden={!pastHero}
              className={cn(
                "absolute right-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-300 ease-out",
                darkSurface
                  ? "bg-[#00B074] text-slate-950 shadow-[0_0_20px_rgba(0,176,116,0.3)] hover:bg-[#00c482]"
                  : "bg-[#0B2545] text-white shadow-[0_6px_18px_rgba(11,37,69,0.22)] hover:bg-[#003865]",
                pastHero
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none translate-y-1.5 scale-95 opacity-0"
              )}
            >
              <span>Agendar Consulta</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          {/* Indicador compacto + botón menú en móvil */}
          <div className="flex items-center gap-3 md:hidden">
            {!pastHero && (
              <div className="flex items-center gap-1.5">
                <span className="relative flex size-2 items-center justify-center">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00B074]/45" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#00B074]" />
                </span>
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    darkSurface ? "text-slate-400" : "text-slate-500"
                  )}
                >
                  01
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-md border transition-colors",
                darkSurface
                  ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
                  : "border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100"
              )}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Menú móvil adaptativo */}
      <div
        className={cn(
          "overflow-hidden border-t transition-[max-height,background-color,border-color] duration-300 ease-in-out md:hidden",
          darkSurface
            ? "border-white/10 bg-[#070b14]/95"
            : "border-slate-200/80 bg-white/95",
          open ? "max-h-72" : "max-h-0"
        )}
      >
        <div className="flex flex-col gap-1 px-6 py-4">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                darkSurface
                  ? "text-slate-300 hover:bg-white/5 hover:text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-[#003865]"
              )}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contacto"
            onClick={() => setOpen(false)}
            className={cn(
              "mt-2 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-center text-xs font-medium transition-colors",
              darkSurface
                ? "bg-[#00B074] text-slate-950 hover:bg-[#00c482]"
                : "bg-[#0B2545] text-white hover:bg-[#003865]"
            )}
          >
            <span>Agendar Consulta</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </header>
  )
}
