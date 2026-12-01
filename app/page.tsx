import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Services } from "@/components/services"
import { TechStack } from "@/components/tech-stack"
import { About } from "@/components/about"
import { Contact } from "@/components/contact"
import { Footer } from "@/components/footer"
import { AnimatedBG } from "@/components/animated-bg"

export default function Page() {
  return (
    <div id="top" className="relative min-h-screen bg-[#F4F7FA] text-foreground overflow-x-clip">
      <Navbar />
      <main className="relative">
        <Hero />

        {/* Superficie oscura con borde superior redondeado (rounded-t-[28px]) que asoma al pie del Hero */}
        <div
          id="dark-content-surface"
          className="relative z-20 -mt-6 sm:-mt-7 rounded-t-[28px] border-t border-white/10 bg-background text-foreground shadow-[0_-18px_50px_rgba(2,6,23,0.16)] overflow-clip"
        >
          {/* Sutil destello esmeralda/azul en el borde superior de la transición Light -> Dark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px bg-gradient-to-r from-transparent via-[#00B074]/50 to-transparent"
          />

          {/* Fondo animado contenido únicamente en la zona oscura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-clip rounded-t-[28px]"
          >
            <AnimatedBG />
          </div>

          <div className="relative z-10">
            <Services />
            <TechStack />
            <About />
            <Contact />
            <Footer />
          </div>
        </div>
      </main>
    </div>
  )
}
