"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { KWS_LOGO_PATH } from "@/components/icons/KWSLogo"

interface KWSLogo3DProps {
  /** Normalized mouse coordinates in [-1, 1] */
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  /** Normalized scroll progress through the Hero in [0, 1] */
  scrollProgressRef: React.MutableRefObject<number>
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  // Base azul-pizarra cristalina para dar profundidad óptica sin oscurecer a negro mate ni lavar los tonos
  envScene.background = new THREE.Color(0x3a526e)

  // Tira superior de estudio de alto contraste: crea reflejos especulares nítidos en los biseles superiores
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 3.6),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(4.2, 4.4, 4.6),
      side: THREE.DoubleSide,
    })
  )
  topStrip.position.set(0, 9.5, 4.5)
  topStrip.rotation.x = Math.PI / 2.5
  envScene.add(topStrip)

  // Softbox diagonal frontal-izquierdo: hace brillar la K como cristal zafiro profundo
  const sapphireSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4.2),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.4, 3.4, 4.8),
      side: THREE.DoubleSide,
    })
  )
  sapphireSoftbox.position.set(-9.5, 5.2, 9.5)
  sapphireSoftbox.lookAt(0, 0, 0)
  envScene.add(sapphireSoftbox)

  // Softbox diagonal frontal-derecho: realza los biseles esmeralda de la W y la S
  const emeraldSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4.2),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.8, 4.0, 3.3),
      side: THREE.DoubleSide,
    })
  )
  emeraldSoftbox.position.set(9.5, 5.0, 9.5)
  emeraldSoftbox.lookAt(0, 0, 0)
  envScene.add(emeraldSoftbox)

  // Banda lateral izquierda de recorte (rim light zafiro para aristas izquierdas de la K)
  const leftRimPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.2, 2.2, 3.8),
      side: THREE.DoubleSide,
    })
  )
  leftRimPanel.position.set(-14, 0.5, 3)
  leftRimPanel.lookAt(0, 0, 0)
  envScene.add(leftRimPanel)

  // Banda lateral derecha de recorte (rim light esmeralda para la S)
  const rightRimPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.8, 3.2, 2.4),
      side: THREE.DoubleSide,
    })
  )
  rightRimPanel.position.set(14, 0.5, 3)
  rightRimPanel.lookAt(0, 0, 0)
  envScene.add(rightRimPanel)

  // Rebote luminoso inferior (simula la luz rebotada por el piso blanco arquitectónico)
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 18),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.35, 1.55, 1.65),
      side: THREE.DoubleSide,
    })
  )
  floorBounce.position.set(0, -8.5, 3)
  floorBounce.rotation.x = -Math.PI / 2
  envScene.add(floorBounce)

  const rt = pmrem.fromScene(envScene, 0.022)
  pmrem.dispose()

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose())
      } else {
        obj.material.dispose()
      }
    }
  })

  return rt.texture
}

function createOpticalGlassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext("2d")!

  // Gradiente cristal zafiro profundo (#003865) -> azul petróleo/teal (#006B6E) -> verde esmeralda vibrante (#00B074)
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#003366")
  horizontal.addColorStop(0.24, "#003F75")
  horizontal.addColorStop(0.44, "#005E78")
  horizontal.addColorStop(0.62, "#007B75")
  horizontal.addColorStop(0.84, "#00A36C")
  horizontal.addColorStop(1.0, "#00B87A")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Sutil brillo óptico superior para sugerir refracción en cristal pulido
  const vertical = ctx.createLinearGradient(0, 0, 0, canvas.height)
  vertical.addColorStop(0.0, "rgba(255, 255, 255, 0.16)")
  vertical.addColorStop(0.22, "rgba(255, 255, 255, 0.03)")
  vertical.addColorStop(0.82, "rgba(0, 18, 40, 0.06)")
  vertical.addColorStop(1.0, "rgba(255, 255, 255, 0.1)")
  ctx.fillStyle = vertical
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createInnerCoreTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 64
  const ctx = canvas.getContext("2d")!

  // Núcleo interior luminoso que la capa exterior refracta vía transmission (evita que la transmisión oscurezca sobre fondo alpha)
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#0a4c8a")
  horizontal.addColorStop(0.26, "#065896")
  horizontal.addColorStop(0.52, "#08858a")
  horizontal.addColorStop(0.78, "#0bb57c")
  horizontal.addColorStop(1.0, "#14cf8e")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createSideBevelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 64
  const ctx = canvas.getContext("2d")!

  // Cantos 3D más profundos (zafiro oscuro a esmeralda profundo) para perfilar el volumen cristalino
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#002349")
  horizontal.addColorStop(0.28, "#00305c")
  horizontal.addColorStop(0.54, "#00535a")
  horizontal.addColorStop(0.8, "#007a52")
  horizontal.addColorStop(1.0, "#008f5e")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function flipGeometryYAndFixWinding(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, -pos.getY(i))
  }
  pos.needsUpdate = true

  if (geo.index) {
    const idx = geo.index.array as Uint16Array | Uint32Array
    for (let i = 0; i < idx.length; i += 3) {
      const tmp = idx[i + 1]
      idx[i + 1] = idx[i + 2]
      idx[i + 2] = tmp
    }
    geo.index.needsUpdate = true
  } else {
    const attrs = Object.values(geo.attributes)
    for (const attr of attrs) {
      const itemSize = attr.itemSize
      const arr = attr.array as Float32Array
      for (let i = 0; i < pos.count; i += 3) {
        const b = (i + 1) * itemSize
        const c = (i + 2) * itemSize
        for (let k = 0; k < itemSize; k++) {
          const tmp = arr[b + k]
          arr[b + k] = arr[c + k]
          arr[c + k] = tmp
        }
      }
      attr.needsUpdate = true
    }
  }

  geo.computeVertexNormals()
}

export function KWSLogo3D({ mouseRef, scrollProgressRef }: KWSLogo3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const volumetricRef = useRef<HTMLDivElement>(null)
  const floorGroupRef = useRef<HTMLDivElement>(null)
  const coreShadowRef = useRef<HTMLDivElement>(null)
  const penumbraShadowRef = useRef<HTMLDivElement>(null)
  const floorCausticRef = useRef<HTMLDivElement>(null)
  const [webglReady, setWebglReady] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.toneMappingExposure = 1.06
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const envTexture = createStudioEnvironment(renderer)
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(27, 635 / 225, 0.1, 100)
    camera.position.set(0, 0.12, 10.2)
    camera.lookAt(0, 0, 0)

    // Iluminación de estudio con rim lights específicas para cristal zafiro (K) y esmeralda (S)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambientLight)

    const keyTopLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyTopLight.position.set(2, 9, 7)
    scene.add(keyTopLight)

    // Rim light zafiro dedicada a iluminar los biseles de la K para que brille como cristal zafiro profundo
    const sapphireRimLight = new THREE.DirectionalLight(0x7dd3fc, 2.35)
    sapphireRimLight.position.set(-9, 4.5, 5.5)
    scene.add(sapphireRimLight)

    // Rim light esmeralda dedicada a la W y la S
    const emeraldRimLight = new THREE.DirectionalLight(0x34d399, 1.8)
    emeraldRimLight.position.set(9.5, 3, 5)
    scene.add(emeraldRimLight)

    // Foco interno dentro del calado de la cerradura que baña las aristas internas de la W
    const keyholeGlowLight = new THREE.PointLight(0x6ee7b7, 4.2, 4.8, 1.8)
    keyholeGlowLight.position.set(0.08, -0.05, -0.45)
    scene.add(keyholeGlowLight)

    // Luz especular dinámica que barre suavemente los biseles del cristal pulido
    const sweepSpecularLight = new THREE.PointLight(0xffffff, 3.6, 12, 1.6)
    sweepSpecularLight.position.set(-2, 2.5, 4.2)
    scene.add(sweepSpecularLight)

    const svgMarkup = `<svg viewBox="0 0 635 204" xmlns="http://www.w3.org/2000/svg"><path d="${KWS_LOGO_PATH}" fill-rule="evenodd" /></svg>`
    const loader = new SVGLoader()
    const svgData = loader.parse(svgMarkup)

    const frontMap = createOpticalGlassTexture()
    const sideMap = createSideBevelTexture()
    const innerCoreMap = createInnerCoreTexture()

    // Núcleo interno opaco (BackSide) que alimenta el pase de transmission con color cristalino rico sin fondo negro
    const innerCoreMaterial = new THREE.MeshStandardMaterial({
      map: innerCoreMap,
      emissiveMap: innerCoreMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.34,
      roughness: 0.2,
      metalness: 0.1,
      side: THREE.BackSide,
    })

    // Material Grupo 0 (Caras): Cristal óptico pulido semi-translúcido equilibrado
    const frontGlassMaterial = new THREE.MeshPhysicalMaterial({
      map: frontMap,
      color: new THREE.Color(0xffffff),
      transmission: 0.38,
      ior: 1.48,
      thickness: 1.2,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      attenuationColor: new THREE.Color(0x067f7b),
      attenuationDistance: 2.2,
      envMapIntensity: 1.45,
    })

    // Material Grupo 1 (Cantos extruidos y biseles): Cristal pulido profundo con reflejos especulares filosos
    const sideGlassMaterial = new THREE.MeshPhysicalMaterial({
      map: sideMap,
      color: new THREE.Color(0xffffff),
      transmission: 0.24,
      ior: 1.5,
      thickness: 1.4,
      roughness: 0.06,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      attenuationColor: new THREE.Color(0x034f74),
      attenuationDistance: 1.6,
      envMapIntensity: 1.85,
    })

    const logoGroup = new THREE.Group()
    const geometries: THREE.BufferGeometry[] = []

    const svgWidth = 635
    const svgHeight = 204
    const centerX = svgWidth / 2
    const centerY = svgHeight / 2
    const extrudeDepth = 46
    const worldScale = 0.0118

    svgData.paths.forEach((path) => {
      const shapes = SVGLoader.createShapes(path)
      shapes.forEach((shape) => {
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: extrudeDepth,
          bevelEnabled: true,
          bevelThickness: 5.2,
          bevelSize: 3.3,
          bevelOffset: 0,
          bevelSegments: 8,
          curveSegments: 36,
        })

        const pos = geo.attributes.position
        const uvArray = new Float32Array(pos.count * 2)
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i)
          const y = pos.getY(i)
          uvArray[i * 2] = THREE.MathUtils.clamp(x / svgWidth, 0, 1)
          uvArray[i * 2 + 1] = THREE.MathUtils.clamp(1 - y / svgHeight, 0, 1)
        }
        geo.setAttribute("uv", new THREE.BufferAttribute(uvArray, 2))

        geo.translate(-centerX, -centerY, -extrudeDepth / 2)
        flipGeometryYAndFixWinding(geo)
        geo.scale(worldScale, worldScale, worldScale)

        geometries.push(geo)

        // Núcleo interior para el pase opaco de refracción óptica
        const innerCoreMesh = new THREE.Mesh(geo, innerCoreMaterial)
        innerCoreMesh.scale.setScalar(0.992)
        logoGroup.add(innerCoreMesh)

        // Carcasa de cristal óptico pulido (Group 0 = caras, Group 1 = biseles y extrusión)
        const glassMesh = new THREE.Mesh(geo, [frontGlassMaterial, sideGlassMaterial])
        logoGroup.add(glassMesh)
      })
    })

    scene.add(logoGroup)

    const handleResize = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.max(rect.width, 300)
      const height = Math.max(rect.height, 140)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      const targetZ = width < 520 ? 10.6 : width < 900 ? 10.1 : 9.7
      camera.position.z = targetZ
      camera.updateProjectionMatrix()
    }

    handleResize()
    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)

    let isVisible = true
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 }
    )
    intersectionObserver.observe(container)

    setWebglReady(true)

    let rafId = 0
    const startTime = performance.now()
    let smoothMouseX = 0
    let smoothMouseY = 0
    let smoothScroll = 0

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      if (!isVisible) return

      const t = (now - startTime) * 0.001
      const targetMX = prefersReducedMotion ? 0 : mouseRef.current.x
      const targetMY = prefersReducedMotion ? 0 : mouseRef.current.y
      const targetScroll = prefersReducedMotion ? 0 : scrollProgressRef.current

      smoothMouseX += (targetMX - smoothMouseX) * 0.065
      smoothMouseY += (targetMY - smoothMouseY) * 0.065
      smoothScroll += (targetScroll - smoothScroll) * 0.09

      // Levitación orgánica lenta en reposo: floatNorm en [-1, 1] (+1 = arriba, -1 = abajo)
      const floatNorm = prefersReducedMotion ? 0 : Math.sin(t * 1.15)
      const floatY = floatNorm * 0.11

      // Leve perspectiva 3D en reposo para mostrar los biseles zafiro y esmeralda
      const idleRotY = prefersReducedMotion ? 0 : -0.06 + Math.sin(t * 0.55) * 0.045
      const idleRotX = prefersReducedMotion ? 0 : 0.035 + Math.cos(t * 0.72) * 0.02

      // Tilt / parallax 3D suave siguiendo el cursor
      const rotY = idleRotY + smoothMouseX * 0.24
      const rotX = idleRotX - smoothMouseY * 0.14

      // Expansión controlada al scrollear hacia la cerradura
      const scrollScale = 1 + smoothScroll * 0.28
      const scrollPushZ = smoothScroll * 1.1

      logoGroup.position.set(smoothMouseX * 0.12, floatY, scrollPushZ)
      logoGroup.rotation.set(rotX, rotY, smoothMouseX * -0.018)
      logoGroup.scale.setScalar(scrollScale)

      // Brillo especular dinámico barriendo los biseles superiores
      const sweepX = Math.sin(t * 0.72) * 3.8 + smoothMouseX * 2.4
      const sweepY = 2.4 + Math.cos(t * 0.55) * 0.35 - smoothMouseY * 0.9
      sweepSpecularLight.position.set(sweepX, sweepY, 4.0)

      // Respiración sutil del foco luminoso en la cerradura
      const pulse = prefersReducedMotion ? 0 : Math.sin(t * 1.65)
      keyholeGlowLight.intensity = 4.2 + pulse * 0.85

      // Sincronizar haz volumétrico con la levitación, el mouse y el scroll
      if (volumetricRef.current) {
        const beamX = smoothMouseX * 15
        const beamY = floatY * -38
        const beamScale = 1 + smoothScroll * 0.22
        const beamOpacity = 0.94 + pulse * 0.06
        volumetricRef.current.style.transform = `translate3d(${beamX}px, ${beamY}px, 0) scale(${beamScale})`
        volumetricRef.current.style.opacity = `${beamOpacity}`
      }

      // Sincronizar sombra flotante y cáusticas en el piso con la levitación:
      // Cuando sube (floatNorm > 0) -> sombra se suaviza y achica levemente
      // Cuando baja (floatNorm < 0) -> sombra se oscurece y define más
      if (floorGroupRef.current) {
        const shadowX = -smoothMouseX * 22
        floorGroupRef.current.style.transform = `translate3d(${shadowX}px, 0, 0)`
      }

      if (coreShadowRef.current) {
        const coreScaleX = (1 - floatNorm * 0.06) * (1 + smoothScroll * 0.12)
        const coreScaleY = 1 - floatNorm * 0.1
        const coreOpacity = 0.92 - floatNorm * 0.14
        coreShadowRef.current.style.transform = `scale(${coreScaleX}, ${coreScaleY})`
        coreShadowRef.current.style.opacity = `${coreOpacity}`
      }

      if (penumbraShadowRef.current) {
        const penumbraScale = (1 - floatNorm * 0.04) * (1 + smoothScroll * 0.1)
        const penumbraOpacity = 0.9 - floatNorm * 0.1
        penumbraShadowRef.current.style.transform = `scale(${penumbraScale})`
        penumbraShadowRef.current.style.opacity = `${penumbraOpacity}`
      }

      if (floorCausticRef.current) {
        const causticScale = 1 + floatNorm * 0.04 + pulse * 0.03
        const causticOpacity = 0.88 + pulse * 0.12
        floorCausticRef.current.style.transform = `scale(${causticScale})`
        floorCausticRef.current.style.opacity = `${causticOpacity}`
      }

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      geometries.forEach((g) => g.dispose())
      innerCoreMaterial.dispose()
      frontGlassMaterial.dispose()
      sideGlassMaterial.dispose()
      frontMap.dispose()
      sideMap.dispose()
      innerCoreMap.dispose()
      envTexture.dispose()
      renderer.dispose()
    }
  }, [mouseRef, scrollProgressRef])

  return (
    <div className="relative flex w-full flex-col items-center justify-center select-none">
      {/* Contenedor principal del logo escultórico 3D */}
      <div
        ref={containerRef}
        className="relative z-20 aspect-[635/225] w-full max-w-[330px] xs:max-w-[400px] sm:max-w-[560px] md:max-w-[680px] lg:max-w-[780px]"
      >
        {/* Fallback SVG cristalino durante SSR / antes de montar WebGL */}
        <div
          aria-hidden={webglReady}
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[4.5%] transition-opacity duration-400 ${
            webglReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 635 204"
            className="h-auto w-full drop-shadow-[0_18px_28px_rgba(11,37,69,0.24)]"
          >
            <defs>
              <linearGradient id="kwsFallbackGrad" x1="0" y1="102" x2="635" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#003366" />
                <stop offset="28%" stopColor="#003F75" />
                <stop offset="54%" stopColor="#006B6E" />
                <stop offset="82%" stopColor="#00A36C" />
                <stop offset="100%" stopColor="#00B074" />
              </linearGradient>
            </defs>
            <path
              d={KWS_LOGO_PATH}
              fillRule="evenodd"
              clipRule="evenodd"
              fill="url(#kwsFallbackGrad)"
            />
          </svg>
        </div>

        {/* Canvas WebGL 3D de cristal óptico pulido */}
        <canvas
          ref={canvasRef}
          aria-label="KeyWay Solutions 3D Optical Glass Logo"
          role="img"
          className={`relative z-20 size-full transition-opacity duration-400 ${
            webglReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Haz de luz volumétrico protagónico saliendo desde el calado de la cerradura de la W */}
        <div
          ref={volumetricRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 will-change-transform"
        >
          {/* Foco luminoso central nítido dentro del calado de la cerradura (blanco brillante + halo #00B074) */}
          <div className="absolute left-[51.1%] top-[49.2%] h-10 w-10 sm:h-12 sm:w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(209,250,229,0.85)_26%,rgba(0,176,116,0.42)_54%,rgba(0,176,116,0.0)_100%)] blur-[3px]" />

          {/* Dos capas de haz volumétrico proyectándose hacia abajo y adelante desde la cerradura */}
          <svg
            viewBox="0 0 635 330"
            fill="none"
            className="absolute inset-x-0 top-[2%] h-[146%] w-full overflow-visible"
          >
            <defs>
              {/* Capa externa: cono difuso en tonos turquesa/esmeralda que baña el piso en perspectiva */}
              <linearGradient id="kwsOuterCone" x1="324" y1="108" x2="324" y2="322" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.62" />
                <stop offset="28%" stopColor="#2DD4BF" stopOpacity="0.34" />
                <stop offset="62%" stopColor="#00B074" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>

              {/* Capa interna: rayo más definido y brillante saliendo por la ranura de la cerradura */}
              <linearGradient id="kwsInnerBeam" x1="324" y1="102" x2="324" y2="292" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="22%" stopColor="#CCFBF1" stopOpacity="0.68" />
                <stop offset="55%" stopColor="#34D399" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>

              {/* Rayos laterales finos de refracción saliendo por los bordes de la cerradura */}
              <linearGradient id="kwsSideRayLeft" x1="322" y1="112" x2="262" y2="305" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.58" />
                <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#003865" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kwsSideRayRight" x1="326" y1="112" x2="390" y2="305" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D1FAE5" stopOpacity="0.62" />
                <stop offset="45%" stopColor="#00B074" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>

              <filter id="kwsOuterBlur" x="-30%" y="-20%" width="160%" height="150%">
                <feGaussianBlur stdDeviation="11" />
              </filter>
              <filter id="kwsInnerBlur" x="-20%" y="-15%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.4" />
              </filter>
            </defs>

            {/* Capa 2 (Externa difusa): cono turquesa/esmeralda amplio bañando el suelo */}
            <g filter="url(#kwsOuterBlur)">
              <polygon points="310,114 338,114 440,322 208,322" fill="url(#kwsOuterCone)" />
            </g>

            {/* Capa 1 (Interna definida): rayo central brillante + refracciones laterales finas */}
            <g filter="url(#kwsInnerBlur)">
              <polygon points="319,104 330,104 358,292 290,292" fill="url(#kwsInnerBeam)" />
              <polygon points="315,116 322,116 280,305 246,300" fill="url(#kwsSideRayLeft)" />
              <polygon points="327,116 334,116 404,300 370,305" fill="url(#kwsSideRayRight)" />
            </g>
          </svg>
        </div>
      </div>

      {/* Sombra flotante realista (central marcada + penumbra exterior) + reflejo limpio + luz cáustica en el piso */}
      <div
        ref={floorGroupRef}
        aria-hidden="true"
        className="pointer-events-none relative -mt-2 sm:-mt-4 z-10 flex w-full max-w-[340px] sm:max-w-[580px] md:max-w-[700px] lg:max-w-[800px] flex-col items-center will-change-transform"
      >
        {/* Penumbra exterior suave y extendida bajo todo el ancho del logo (K, W y S) */}
        <div
          ref={penumbraShadowRef}
          className="h-8 sm:h-10 w-[92%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.13)_0%,rgba(11,37,69,0.09)_46%,transparent_78%)] blur-[20px] will-change-transform"
        />

        {/* Sombra central más marcada y realista en perspectiva justo debajo de K, W y S */}
        <div
          ref={coreShadowRef}
          className="absolute top-1.5 sm:top-2 h-4 sm:h-5 w-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(11,37,69,0.25)_0%,rgba(11,37,69,0.18)_44%,rgba(15,23,42,0.06)_72%,transparent_90%)] blur-[11px] will-change-transform"
        />

        {/* Luz cáustica turquesa/esmeralda proyectada sobre el suelo blanco por el haz de la cerradura */}
        <div
          ref={floorCausticRef}
          className="absolute -top-1 h-16 sm:h-20 w-[56%] rounded-full bg-[radial-gradient(ellipse_at_50%_42%,rgba(204,251,241,0.55)_0%,rgba(0,176,116,0.26)_32%,rgba(45,212,191,0.14)_58%,transparent_80%)] blur-[14px] will-change-transform"
        />

        {/* Reflejo invertido corto y limpio del logo en el piso (azul/esmeralda) */}
        <div
          className="-mt-6 sm:-mt-7 h-10 sm:h-12 w-[78%] overflow-hidden opacity-[0.16] blur-[3.5px]"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.2) 45%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.2) 45%, transparent 100%)",
          }}
        >
          <svg
            viewBox="0 0 635 204"
            className="h-auto w-full origin-top"
            style={{ transform: "scaleY(-0.34) translateY(-100%)" }}
          >
            <defs>
              <linearGradient id="kwsFloorRefl" x1="0" y1="102" x2="635" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#003865" />
                <stop offset="50%" stopColor="#006B6E" />
                <stop offset="100%" stopColor="#00B074" />
              </linearGradient>
            </defs>
            <path
              d={KWS_LOGO_PATH}
              fillRule="evenodd"
              clipRule="evenodd"
              fill="url(#kwsFloorRefl)"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default KWSLogo3D
