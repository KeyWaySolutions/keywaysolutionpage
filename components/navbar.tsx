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
    label: "Email",
    link: "mailto:keywayscontacto@gmail.com",
  },
]

export function Navbar() {
  const [darkSurface, setDarkSurface] = useState(false)

  useEffect(() => {
    const updateNavState = () => {
      const heroEl = document.getElementById("inicio")
      const contactEl = document.getElementById("contacto")
      const vh = window.innerHeight || 800

      // Volver automáticamente a azul marino #0B2545 al entrar en la sección blanca #contacto
      const isInLightContact = contactEl
        ? contactEl.getBoundingClientRect().top <= 56
        : false

      if (isInLightContact) {
        setDarkSurface(false)
        return
      }

      if (heroEl) {
        const rect = heroEl.getBoundingClientRect()
        const scrollableSpan = Math.max(rect.height - vh, 1)
        const progress = Math.min(Math.max(-rect.top / scrollableSpan, 0), 1)
        // Adelantado a progress = 0.48 cuando el portal #06080d ya domina la pantalla
        setDarkSurface(progress >= 0.48)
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
    <>
      {/* Degradado superior sutil exclusivo para mobile (< md) detrás del header fijo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[80px] md:hidden"
      >
        <div
          className={`absolute inset-0 bg-gradient-to-b from-[#06080d] via-[#06080d]/85 to-transparent transition-opacity duration-300 ${
            darkSurface ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-b from-white via-white/85 to-transparent transition-opacity duration-300 ${
            darkSurface ? "opacity-0" : "opacity-100"
          }`}
        />
      </div>

      <StaggeredMenu
        position="right"
        isFixed={true}
        colors={["#0B2545", "#00B074"]}
        accentColor="#00B074"
        items={menuItems}
        socialItems={socialItems}
        displaySocials={true}
        displayItemNumbering={false}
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
      />
    </>
  )
}
