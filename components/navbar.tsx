"use client"

import { useEffect, useState } from "react"
import { KeyholeIcon } from "@/components/icons/KeyholeIcon"
import {
  StaggeredMenu,
  type StaggeredMenuItem,
  type StaggeredMenuSocialItem,
} from "@/components/ui/StaggeredMenu"

const menuItems: StaggeredMenuItem[] = [
  { label: "Inicio", ariaLabel: "Ir al inicio", link: "#top" },
  { label: "Proceso", ariaLabel: "Ver el proceso de trabajo", link: "#proceso" },
  { label: "Soluciones", ariaLabel: "Ver soluciones", link: "#soluciones" },
  { label: "Nosotros", ariaLabel: "Conocer al equipo", link: "#nosotros" },
  { label: "Contacto", ariaLabel: "Ir a contacto", link: "#contacto" },
]

const socialItems: StaggeredMenuSocialItem[] = [
  {
    label: "Instagram",
    link: "https://www.instagram.com/keyway_solutions?igsh=aXBheWR4N3Q1c3Zy",
  },
  {
    label: "LinkedIn",
    link: "https://www.linkedin.com",
  },
  {
    label: "Email",
    link: "mailto:contacto@keywaysolutions.com",
  },
]

export function Navbar() {
  const [darkSurface, setDarkSurface] = useState(false)

  useEffect(() => {
    const updateNavState = () => {
      const heroEl = document.getElementById("inicio")
      const vh = window.innerHeight || 800

      if (heroEl) {
        const rect = heroEl.getBoundingClientRect()
        const scrollableSpan = Math.max(rect.height - vh, 1)
        const progress = Math.min(Math.max(-rect.top / scrollableSpan, 0), 1)
        // Sincronizado justo en progress = 0.65 cuando el portal #06080d ya domina la pantalla
        setDarkSurface(progress >= 0.65)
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
      menuButtonColor={darkSurface ? "#FFFFFF" : "#0B2545"}
      openMenuButtonColor="#0B2545"
      changeMenuColorOnOpen={true}
      logoNode={
        <a
          href="#top"
          aria-label="KeyWay Solutions — Volver al inicio"
          className="group inline-flex items-center justify-center rounded-md p-1 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
        >
          <KeyholeIcon className="h-7 w-auto transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,176,116,0.35)]" />
        </a>
      }
      rightAction={
        darkSurface ? (
          <a
            href="#contacto"
            className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#00B074] px-4 py-1.5 text-xs font-medium text-slate-950 shadow-[0_0_20px_rgba(0,176,116,0.28)] transition-all duration-200 hover:bg-[#00c482]"
          >
            <span>Agendar Consulta</span>
            <span aria-hidden="true">→</span>
          </a>
        ) : null
      }
    />
  )
}
