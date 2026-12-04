"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

export interface VaultOrigin {
  cx: number
  cy: number
}

export interface OpenContactOptions {
  service?: string
  origin?: VaultOrigin | null
}

interface ContactVaultContextValue {
  isContactOpen: boolean
  preselectedService: string | null
  openOrigin: VaultOrigin | null
  openContact: (options?: OpenContactOptions) => void
  closeContact: () => void
  clearPreselectedService: () => void
}

const ContactVaultContext = createContext<ContactVaultContextValue | null>(null)

export function ContactVaultProvider({ children }: { children: ReactNode }) {
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [preselectedService, setPreselectedService] = useState<string | null>(
    null
  )
  const [openOrigin, setOpenOrigin] = useState<VaultOrigin | null>(null)
  const isOpenRef = useRef(false)

  useEffect(() => {
    isOpenRef.current = isContactOpen
  }, [isContactOpen])

  const openContact = useCallback((options?: OpenContactOptions) => {
    if (options?.service) {
      setPreselectedService(options.service)
    }
    setOpenOrigin(options?.origin ?? null)
    setIsContactOpen(true)
  }, [])

  const closeContact = useCallback(() => {
    setIsContactOpen(false)
  }, [])

  const clearPreselectedService = useCallback(() => {
    setPreselectedService(null)
  }, [])

  // Bloquear el scroll del body mientras la bóveda de contacto esté abierta y cerrar con Escape
  useEffect(() => {
    if (!isContactOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsContactOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isContactOpen])

  // Interceptar clics globales en enlaces #contacto (Hero, StaggeredMenu) y cierre limpio al navegar a otras secciones desde el menú
  useEffect(() => {
    const handleGlobalAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null
      if (!anchor) return

      const href = anchor.getAttribute("href")
      if (!href || !href.startsWith("#")) return

      if (href === "#contacto") {
        event.preventDefault()
        openContact({ origin: null })
        return
      }

      if (isOpenRef.current) {
        event.preventDefault()
        document.body.style.overflow = ""
        setIsContactOpen(false)
        const targetId = href.slice(1)
        window.requestAnimationFrame(() => {
          if (targetId === "top") {
            window.scrollTo({ top: 0, behavior: "smooth" })
            return
          }
          const el = document.getElementById(targetId)
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        })
      }
    }

    document.addEventListener("click", handleGlobalAnchorClick, true)
    return () =>
      document.removeEventListener("click", handleGlobalAnchorClick, true)
  }, [openContact])

  return (
    <ContactVaultContext.Provider
      value={{
        isContactOpen,
        preselectedService,
        openOrigin,
        openContact,
        closeContact,
        clearPreselectedService,
      }}
    >
      {children}
    </ContactVaultContext.Provider>
  )
}

export function useContactVault() {
  const ctx = useContext(ContactVaultContext)
  if (!ctx) {
    throw new Error("useContactVault must be used within ContactVaultProvider")
  }
  return ctx
}
