"use client"

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import "./StaggeredMenu.css"

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect

export interface StaggeredMenuItem {
  label: string
  ariaLabel?: string
  link: string
}

export interface StaggeredMenuSocialItem {
  label: string
  link: string
}

export interface StaggeredMenuProps {
  position?: "left" | "right"
  colors?: string[]
  items?: StaggeredMenuItem[]
  socialItems?: StaggeredMenuSocialItem[]
  displaySocials?: boolean
  displayItemNumbering?: boolean
  className?: string
  logo?: React.ReactNode
  logoHref?: string
  logoAriaLabel?: string
  headerAction?: React.ReactNode
  menuButtonColor?: string
  openMenuButtonColor?: string
  accentColor?: string
  changeMenuColorOnOpen?: boolean
  isFixed?: boolean
  closeOnClickAway?: boolean
  socialsTitle?: string
  onMenuOpen?: () => void
  onMenuClose?: () => void
}

export function StaggeredMenu({
  position = "right",
  colors = ["#0B2545", "#00B074"],
  items = [],
  socialItems = [],
  displaySocials = true,
  displayItemNumbering = true,
  className = "",
  logo,
  logoHref = "#top",
  logoAriaLabel = "KeyWay Solutions — Volver al inicio",
  headerAction,
  menuButtonColor = "#0B2545",
  openMenuButtonColor = "#0B2545",
  accentColor = "#00B074",
  changeMenuColorOnOpen = true,
  isFixed = true,
  closeOnClickAway = true,
  socialsTitle = "Contacto directo",
  onMenuOpen,
  onMenuClose,
}: StaggeredMenuProps) {
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)

  const panelRef = useRef<HTMLElement>(null)
  const preLayersRef = useRef<HTMLDivElement>(null)
  const preLayerElsRef = useRef<HTMLDivElement[]>([])
  const plusHRef = useRef<HTMLSpanElement>(null)
  const plusVRef = useRef<HTMLSpanElement>(null)
  const iconRef = useRef<HTMLSpanElement>(null)
  const textInnerRef = useRef<HTMLSpanElement>(null)
  const toggleBtnRef = useRef<HTMLButtonElement>(null)

  const [textLines, setTextLines] = useState<string[]>(["Menú", "Cerrar"])

  const openTlRef = useRef<gsap.core.Timeline | null>(null)
  const closeTweenRef = useRef<gsap.core.Tween | null>(null)
  const spinTweenRef = useRef<gsap.core.Tween | null>(null)
  const textCycleAnimRef = useRef<gsap.core.Tween | null>(null)
  const colorTweenRef = useRef<gsap.core.Tween | null>(null)
  const busyRef = useRef(false)

  // Inicializar estado fuera de pantalla antes de pintar (sin warnings de SSR)
  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current
      const preContainer = preLayersRef.current
      const plusH = plusHRef.current
      const plusV = plusVRef.current
      const icon = iconRef.current
      const textInner = textInnerRef.current

      if (!panel || !plusH || !plusV || !icon || !textInner) return

      const preLayers = preContainer
        ? (Array.from(preContainer.querySelectorAll(".sm-prelayer")) as HTMLDivElement[])
        : []
      preLayerElsRef.current = preLayers

      const offscreen = position === "left" ? -100 : 100
      gsap.set([panel, ...preLayers], { xPercent: offscreen })
      gsap.set(plusH, { transformOrigin: "50% 50%", rotate: 0 })
      gsap.set(plusV, { transformOrigin: "50% 50%", rotate: 90 })
      gsap.set(icon, { rotate: 0, transformOrigin: "50% 50%" })
      gsap.set(textInner, { yPercent: 0 })

      if (toggleBtnRef.current) {
        gsap.set(toggleBtnRef.current, { color: menuButtonColor })
      }
    })

    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position])

  // Sincronizar cambio dinámico de color Light / Dark según scroll cuando cambia menuButtonColor
  useEffect(() => {
    const btn = toggleBtnRef.current
    if (!btn) return
    const targetColor =
      openRef.current && changeMenuColorOnOpen
        ? openMenuButtonColor
        : menuButtonColor
    colorTweenRef.current?.kill()
    colorTweenRef.current = gsap.to(btn, {
      color: targetColor,
      duration: 0.28,
      ease: "power2.out",
    })
  }, [menuButtonColor, openMenuButtonColor, changeMenuColorOnOpen, open])

  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current
    const layers = preLayerElsRef.current
    if (!panel) return null

    openTlRef.current?.kill()
    if (closeTweenRef.current) {
      closeTweenRef.current.kill()
      closeTweenRef.current = null
    }

    const itemEls = Array.from(panel.querySelectorAll(".sm-panel-itemLabel"))
    const numberEls = Array.from(panel.querySelectorAll(".sm-panel-list[data-numbering] .sm-panel-item"))
    const socialTitle = panel.querySelector(".sm-socials-title")
    const socialLinks = Array.from(panel.querySelectorAll(".sm-socials-link"))

    const layerStates = layers.map((el) => ({
      el,
      start: Number(gsap.getProperty(el, "xPercent")),
    }))
    const panelStart = Number(gsap.getProperty(panel, "xPercent"))

    if (itemEls.length) {
      gsap.set(itemEls, { yPercent: 140, rotate: 8 })
    }
    if (numberEls.length) {
      gsap.set(numberEls, { "--sm-num-opacity": 0 } as gsap.TweenVars)
    }
    if (socialTitle) {
      gsap.set(socialTitle, { opacity: 0 })
    }
    if (socialLinks.length) {
      gsap.set(socialLinks, { y: 20, opacity: 0 })
    }

    const tl = gsap.timeline({ paused: true })

    layerStates.forEach((ls, i) => {
      tl.fromTo(
        ls.el,
        { xPercent: ls.start },
        { xPercent: 0, duration: 0.48, ease: "power4.out" },
        i * 0.07
      )
    })

    const lastTime = layerStates.length ? (layerStates.length - 1) * 0.07 : 0
    const panelInsertTime = lastTime + (layerStates.length ? 0.08 : 0)
    const panelDuration = 0.62

    tl.fromTo(
      panel,
      { xPercent: panelStart },
      { xPercent: 0, duration: panelDuration, ease: "power4.out" },
      panelInsertTime
    )

    if (itemEls.length) {
      const itemsStart = panelInsertTime + panelDuration * 0.16
      tl.to(
        itemEls,
        {
          yPercent: 0,
          rotate: 0,
          duration: 0.85,
          ease: "power4.out",
          stagger: { each: 0.08, from: "start" },
        },
        itemsStart
      )

      if (numberEls.length) {
        tl.to(
          numberEls,
          {
            duration: 0.5,
            ease: "power2.out",
            "--sm-num-opacity": 1,
            stagger: { each: 0.07, from: "start" },
          } as gsap.TweenVars,
          itemsStart + 0.12
        )
      }
    }

    if (socialTitle || socialLinks.length) {
      const socialsStart = panelInsertTime + panelDuration * 0.4
      if (socialTitle) {
        tl.to(socialTitle, { opacity: 1, duration: 0.45, ease: "power2.out" }, socialsStart)
      }
      if (socialLinks.length) {
        tl.to(
          socialLinks,
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power3.out",
            stagger: { each: 0.07, from: "start" },
          },
          socialsStart + 0.05
        )
      }
    }

    openTlRef.current = tl
    return tl
  }, [])

  const playOpen = useCallback(() => {
    if (busyRef.current) return
    busyRef.current = true
    const tl = buildOpenTimeline()
    if (tl) {
      tl.eventCallback("onComplete", () => {
        busyRef.current = false
      })
      tl.play(0)
    } else {
      busyRef.current = false
    }
  }, [buildOpenTimeline])

  const playClose = useCallback(() => {
    openTlRef.current?.kill()
    openTlRef.current = null

    const panel = panelRef.current
    const layers = preLayerElsRef.current
    if (!panel) return

    const all = [...layers, panel]
    closeTweenRef.current?.kill()
    const offscreen = position === "left" ? -100 : 100

    closeTweenRef.current = gsap.to(all, {
      xPercent: offscreen,
      duration: 0.32,
      ease: "power3.in",
      overwrite: "auto",
      onComplete: () => {
        const itemEls = Array.from(panel.querySelectorAll(".sm-panel-itemLabel"))
        if (itemEls.length) {
          gsap.set(itemEls, { yPercent: 140, rotate: 8 })
        }
        const numberEls = Array.from(
          panel.querySelectorAll(".sm-panel-list[data-numbering] .sm-panel-item")
        )
        if (numberEls.length) {
          gsap.set(numberEls, { "--sm-num-opacity": 0 } as gsap.TweenVars)
        }
        const socialTitle = panel.querySelector(".sm-socials-title")
        const socialLinks = Array.from(panel.querySelectorAll(".sm-socials-link"))
        if (socialTitle) gsap.set(socialTitle, { opacity: 0 })
        if (socialLinks.length) gsap.set(socialLinks, { y: 20, opacity: 0 })
        busyRef.current = false
      },
    })
  }, [position])

  const animateIcon = useCallback((opening: boolean) => {
    const icon = iconRef.current
    if (!icon) return
    spinTweenRef.current?.kill()
    spinTweenRef.current = gsap.to(icon, {
      rotate: opening ? 225 : 0,
      duration: opening ? 0.7 : 0.35,
      ease: opening ? "power4.out" : "power3.inOut",
      overwrite: "auto",
    })
  }, [])

  const animateColor = useCallback(
    (opening: boolean) => {
      const btn = toggleBtnRef.current
      if (!btn) return
      colorTweenRef.current?.kill()
      const targetColor =
        changeMenuColorOnOpen && opening ? openMenuButtonColor : menuButtonColor
      colorTweenRef.current = gsap.to(btn, {
        color: targetColor,
        delay: opening ? 0.14 : 0,
        duration: 0.28,
        ease: "power2.out",
      })
    },
    [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen]
  )

  const animateText = useCallback((opening: boolean) => {
    const inner = textInnerRef.current
    if (!inner) return
    textCycleAnimRef.current?.kill()

    const currentLabel = opening ? "Menú" : "Cerrar"
    const targetLabel = opening ? "Cerrar" : "Menú"
    const seq = [currentLabel, targetLabel, targetLabel]
    setTextLines(seq)

    gsap.set(inner, { yPercent: 0 })
    const finalShift = ((seq.length - 1) / seq.length) * 100

    textCycleAnimRef.current = gsap.to(inner, {
      yPercent: -finalShift,
      duration: 0.46,
      ease: "power4.out",
    })
  }, [])

  const closeMenu = useCallback(() => {
    if (!openRef.current) return
    openRef.current = false
    setOpen(false)
    onMenuClose?.()
    playClose()
    animateIcon(false)
    animateColor(false)
    animateText(false)
  }, [playClose, animateIcon, animateColor, animateText, onMenuClose])

  const toggleMenu = useCallback(() => {
    const target = !openRef.current
    openRef.current = target
    setOpen(target)

    if (target) {
      onMenuOpen?.()
      playOpen()
    } else {
      onMenuClose?.()
      playClose()
    }

    animateIcon(target)
    animateColor(target)
    animateText(target)
  }, [playOpen, playClose, animateIcon, animateColor, animateText, onMenuOpen, onMenuClose])

  // Cerrar con tecla Escape
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, closeMenu])

  const preLayerColors = colors.length ? colors.slice(0, 4) : ["#0B2545", "#00B074"]

  return (
    <div
      className={`staggered-menu-wrapper ${isFixed ? "fixed-wrapper" : ""} ${className}`}
      style={{ ["--sm-accent" as string]: accentColor }}
      data-position={position}
      data-open={open || undefined}
    >
      {/* Backdrop sutil para cerrar haciendo clic fuera del panel */}
      <div
        aria-hidden="true"
        className="sm-backdrop"
        onClick={closeOnClickAway ? closeMenu : undefined}
      />

      {/* Capas escalonadas KWS (#0B2545 -> #00B074) */}
      <div ref={preLayersRef} className="sm-prelayers" aria-hidden="true">
        {preLayerColors.map((c, i) => (
          <div key={`${c}-${i}`} className="sm-prelayer" style={{ background: c }} />
        ))}
      </div>

      {/* Barra superior despejada: solo cerradura a la izquierda y acciones + Menú a la derecha */}
      <header className="staggered-menu-header" aria-label="Navegación principal">
        <a
          href={logoHref}
          aria-label={logoAriaLabel}
          onClick={() => {
            if (openRef.current) closeMenu()
          }}
          className="sm-logo group rounded-md p-1 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]"
        >
          {logo}
        </a>

        <div className="sm-header-actions">
          {headerAction}

          <button
            ref={toggleBtnRef}
            type="button"
            className="sm-toggle"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="staggered-menu-panel"
            onClick={toggleMenu}
          >
            <span className="sm-toggle-textWrap" aria-hidden="true">
              <span ref={textInnerRef} className="sm-toggle-textInner">
                {textLines.map((line, i) => (
                  <span className="sm-toggle-line" key={`${line}-${i}`}>
                    {line}
                  </span>
                ))}
              </span>
            </span>

            <span ref={iconRef} className="sm-icon" aria-hidden="true">
              <span ref={plusHRef} className="sm-icon-line" />
              <span ref={plusVRef} className="sm-icon-line" />
            </span>
          </button>
        </div>
      </header>

      {/* Panel desplegable blanco */}
      <aside
        id="staggered-menu-panel"
        ref={panelRef}
        className="staggered-menu-panel"
        aria-hidden={!open}
      >
        <div className="sm-panel-inner">
          <ul
            className="sm-panel-list"
            role="list"
            data-numbering={displayItemNumbering || undefined}
          >
            {items.map((item, idx) => (
              <li className="sm-panel-itemWrap" key={`${item.label}-${idx}`}>
                <a
                  className="sm-panel-item"
                  href={item.link}
                  aria-label={item.ariaLabel ?? item.label}
                  onClick={() => closeMenu()}
                >
                  <span className="sm-panel-itemLabel">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          {displaySocials && socialItems.length > 0 && (
            <div className="sm-socials" aria-label={socialsTitle}>
              <h3 className="sm-socials-title">{socialsTitle}</h3>
              <ul className="sm-socials-list" role="list">
                {socialItems.map((s, i) => {
                  const isExternal = s.link.startsWith("http")
                  return (
                    <li key={`${s.label}-${i}`} className="sm-socials-item">
                      <a
                        href={s.link}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        onClick={!isExternal ? () => closeMenu() : undefined}
                        className="sm-socials-link"
                      >
                        {s.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

export default StaggeredMenu
