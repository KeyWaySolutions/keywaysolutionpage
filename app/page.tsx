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
    <div id="top" className="relative min-h-screen bg-[#06080d] text-foreground overflow-x-clip">
      <Navbar />
      <main className="relative">
        <Hero />

        {/* Continuidad directa e invisible en #06080d desde el fundido Zoom-to-Dark del Hero */}
        <div
          id="dark-content-surface"
          className="relative z-10 bg-[#06080d] text-foreground overflow-clip"
        >
          {/* Fondo animado contenido únicamente en la zona oscura con entrada continua desde #06080d */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-clip"
          >
            <AnimatedBG />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#06080d] to-transparent" />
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
