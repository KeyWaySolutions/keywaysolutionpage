import { ContactVaultProvider } from "@/components/contact-vault-context"
import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Solutions } from "@/components/solutions"
import { About } from "@/components/about"
import { Contact } from "@/components/contact"
import { AnimatedBG } from "@/components/animated-bg"

export default function Page() {
  return (
    <ContactVaultProvider>
      <div
        id="top"
        className="relative min-h-screen bg-[#06080d] text-foreground overflow-x-clip"
      >
        <Navbar />
        <main className="relative">
          {/* Escenario Sticky Portal compartido: Hero (z-10) -> revelación radial de #proceso desde la cerradura (z-20) */}
          <Hero />

          {/* Continuidad sin costuras sobre #06080d: termina limpiamente en #nosotros */}
          <div
            id="dark-content-surface"
            className="relative z-20 -mt-[18vh] bg-transparent text-foreground overflow-clip"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[26vh] bottom-0 z-0 overflow-clip"
            >
              <AnimatedBG />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#06080d] to-transparent" />
            </div>

            <div className="relative z-10">
              <Solutions />
              <About />
            </div>
          </div>
        </main>

        {/* Interior exclusivo de la Bóveda (#contacto + Footer): solo accesible al abrir la bóveda o mediante CTAs explícitos */}
        <Contact />
      </div>
    </ContactVaultProvider>
  )
}
