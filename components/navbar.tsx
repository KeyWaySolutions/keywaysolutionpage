"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { KeyholeIcon } from "@/components/icons/KeyholeIcon"
import {
  StaggeredMenu,
  type StaggeredMenuItem,
  type StaggeredMenuSocialItem,
} from "@/components/ui/StaggeredMenu"

const menuItems: StaggeredMenuItem[] = [
  { label: "Inicio", ariaLabel: "Ir al inicio", link: "#top" },
  { label: "Proceso", ariaLabel: "Ver cómo trabajamos", link: "#proceso" },
  { label: "Soluciones", ariaLabel: "Ver soluciones construidas a medida", link: "#soluciones" },
  { label: "Nosotros", ariaLabel: "Conocer al equipo de KeyWay Solutions", link: "#nosotros" },
  { label: "Contacto", ariaLabel: "Ir al formulario de contacto", link: "#contacto" },
]

const socialItems: StaggeredMenuSocialItem[] = [
  {
    label: "Instagram",
    link: "https://www.instagram.com/keyway_solutions?igsh=aXBheWR4N3Q1c3Zy",
  },
  {
    label: "GitHub",
    link: "https://github.com/KeyWaySolutions",
  },
  {
    label: "Agendar Consulta →",
    link: "#contacto",
  },
]

export function Navbar() {
  const [darkSurface, setDarkSurface] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const updateNavState = () => {
      const heroEl = document.getElementById("inicio")
      const vh = window.innerHeight || 800

      if (heroEl) {
        const rect = heroEl.getBoundingClientRect()
        const scrollableSpan = Math.max(rect.height - vh, 1)
        const progress = Math.min(Math.max(-rect.top / scrollableSpan, 0), 1)

        // Sincronizado con el fundido Zoom-to-Dark del Hero hacia #proceso
        setDarkSurface(progress >= 0.62)
      } else {
        setDarkSurface(window.scrollY > vh * 0.85)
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

  const showCompactCta = darkSurface && !menuOpen

  return (
    <StaggeredMenu
      position="right"
      isFixed={true}
      colors={["#0B2545", "#00B074"]}
      accentColor="#00B074"
      items={menuItems}
      socialItems={socialItems}
      displaySocials={true}
      displayItemNumbering={true}
      socialsTitle="Contacto directo"
      menuButtonColor={darkSurface ? "#FFFFFF" : "#0B2545"}
      openMenuButtonColor="#0B2545"
      changeMenuColorOnOpen={true}
      onMenuOpen={() => setMenuOpen(true)}
      onMenuClose={() => setMenuOpen(false)}
      logoHref="#top"
      logoAriaLabel="KeyWay Solutions — Volver al inicio"
      logo={
        <KeyholeIcon className="h-7 w-auto transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,176,116,0.35)]" />
      }
      headerAction={
        <a
          href="#contacto"
          tabIndex={showCompactCta ? 0 : -1}
          aria-hidden={!showCompactCta}
          className={cn(
            "hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#00B074] px-4 py-1.5 text-xs font-medium text-slate-950 shadow-[0_0_20px_rgba(0,176,116,0.28)] transition-all duration-300 hover:bg-[#00c482]",
            showCompactCta
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none -translate-y-1 scale-95 opacity-0"
          )}
        >
          <span>Agendar Consulta</span>
          <span aria-hidden="true">→</span>
        </a>
      }
    />
  )
}
