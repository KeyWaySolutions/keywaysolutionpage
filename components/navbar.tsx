"use client"

import { useEffect, useState } from "react"
import { KeyholeIcon } from "@/components/icons/KeyholeIcon"
import { useContactVault } from "@/components/contact-vault-context"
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
  const { isContactOpen, closeContact } = useContactVault()

  useEffect(() => {
    const updateNavState = () => {
      const heroEl = document.getElementById("inicio")
      const vh = window.innerHeight || 800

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

  // Cuando la bóveda blanca (#contacto) está abierta, el header vuelve a tema claro (#0B2545)
  const effectiveDarkSurface = isContactOpen ? false : darkSurface

  return (
    <>
      {/* Degradado superior sutil exclusivo para mobile (< md) detrás del header fijo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[80px] md:hidden"
      >
        <div
          className={`absolute inset-0 bg-gradient-to-b from-[#06080d] via-[#06080d]/85 to-transparent transition-opacity duration-300 ${
            effectiveDarkSurface ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-b from-white via-white/85 to-transparent transition-opacity duration-300 ${
            effectiveDarkSurface ? "opacity-0" : "opacity-100"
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
        menuButtonColor={effectiveDarkSurface ? "#FFFFFF" : "#0B2545"}
        openMenuButtonColor="#0B2545"
        changeMenuColorOnOpen={true}
        logoNode={
          <a
            href="#top"
            onClick={(e) => {
              if (isContactOpen) {
                e.preventDefault()
                closeContact()
                window.requestAnimationFrame(() => {
                  window.scrollTo({ top: 0, behavior: "smooth" })
                })
              }
            }}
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
