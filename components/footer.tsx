"use client"

import { KeyholeIcon } from "@/components/icons/KeyholeIcon"

export function Footer() {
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
        <div className="flex items-center justify-start border-t border-slate-200 py-[28px] md:py-[32px]">
          {/* Izquierda: Ícono de cerradura KWS + KeyWay Solutions */}
          <a
            href="#top"
            className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
          >
            <KeyholeIcon className="h-[24px] w-auto transition-transform duration-200 group-hover:scale-105" />
            <span className="text-sm font-semibold tracking-tight text-[#0B2545]">
              KeyWay Solutions
            </span>
          </a>
        </div>
      </div>
    </footer>
  )
}
