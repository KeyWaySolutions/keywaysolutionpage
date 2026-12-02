import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Solutions } from "@/components/solutions"
import { About } from "@/components/about"
import { Contact } from "@/components/contact"
import { Footer } from "@/components/footer"
import { AnimatedBG } from "@/components/animated-bg"

export default function Page() {
  return (
    <div id="top" className="relative min-h-screen bg-[#06080d] text-foreground overflow-x-clip">
      <Navbar />
      <main className="relative">
        {/* Escenario Sticky Portal compartido: Hero (z-10) -> revelación radial de #proceso desde la cerradura (z-20) */}
        <Hero />

        {/* Continuidad directa en #06080d hacia las secciones inferiores tras liberarse el sticky */}
        <div
          id="dark-content-surface"
          className="relative z-10 bg-[#06080d] text-foreground overflow-clip"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-clip"
          >
            <AnimatedBG />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#06080d] to-transparent" />
          </div>

          <div className="relative z-10">
            <Solutions />
            <About />
            <Contact />
            <Footer />
          </div>
        </div>
      </main>
    </div>
  )
}
