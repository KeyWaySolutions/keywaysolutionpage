"use client"

import { KeyholeIcon } from "@/components/icons/KeyholeIcon"

const FOOTER_LINKS = [
  { label: "Inicio", href: "#top" },
  { label: "Proceso", href: "#proceso" },
  { label: "Soluciones", href: "#soluciones" },
  { label: "Nosotros", href: "#nosotros" },
]

export function Footer() {
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="relative overflow-hidden bg-[#FFFFFF] text-[#0B2545]">
      {/* Marca de agua monumental tenue asomando desde el borde inferior central */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 -bottom-[0.26em] flex justify-center overflow-hidden text-[clamp(5.2rem,15vw,10.5rem)] font-bold leading-none tracking-tighter text-[#0B2545]/[0.04]"
      >
        KWS
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center justify-between gap-5 border-t border-slate-200 py-[28px] md:flex-row md:py-[32px]">
          {/* Izquierda: Ícono de cerradura KWS + KeyWay Solutions */}
          <a
            href="#top"
            className="group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] rounded-md"
          >
            <KeyholeIcon className="h-[24px] w-auto transition-transform duration-200 group-hover:scale-105" />
            <span className="text-sm font-semibold tracking-tight text-[#0B2545]">
              KeyWay Solutions
            </span>
          </a>

          {/* Derecha: Enlaces limpios + botón Volver arriba ↑ */}
          <nav
            aria-label="Navegación de pie de página"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#0B2545]/75 sm:text-sm"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors duration-200 hover:text-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] rounded-sm"
              >
                {link.label}
              </a>
            ))}

            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#0B2545] transition-colors duration-200 hover:text-[#00B074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] rounded-sm"
            >
              <span>Volver arriba</span>
              <span aria-hidden="true">↑</span>
            </button>
          </nav>
        </div>
      </div>
    </footer>
  )
}
