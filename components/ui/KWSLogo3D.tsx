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
  envScene.background = new THREE.Color(0xf8fafc)

  // Softboxes fotográficos de estudio blanco para reflejos especulares nítidos en biseles de cristal
  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.5, 2.6), side: THREE.DoubleSide })
  )
  topPanel.position.set(0, 9, 2)
  topPanel.rotation.x = Math.PI / 2.2
  envScene.add(topPanel)

  const leftSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.85, 2.4), side: THREE.DoubleSide })
  )
  leftSoftbox.position.set(-12, 2.5, 6)
  leftSoftbox.lookAt(0, 0, 0)
  envScene.add(leftSoftbox)

  const rightSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 2.35, 1.95), side: THREE.DoubleSide })
  )
  rightSoftbox.position.set(12, 2.5, 6)
  rightSoftbox.lookAt(0, 0, 0)
  envScene.add(rightSoftbox)

  const frontRim = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 2.2, 2.3), side: THREE.DoubleSide })
  )
  frontRim.position.set(0, 6.5, 11)
  frontRim.lookAt(0, 0, 0)
  envScene.add(frontRim)

  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.45, 1.5), side: THREE.DoubleSide })
  )
  floorBounce.position.set(0, -8, 0)
  floorBounce.rotation.x = -Math.PI / 2
  envScene.add(floorBounce)

  const rt = pmrem.fromScene(envScene, 0.03)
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

function createGlassGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext("2d")!

  // Gradiente horizontal oficial KWS: azul marino profundo (#003865) en K -> teal en W -> verde esmeralda (#00B074) en S
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#0a2a5e")
  horizontal.addColorStop(0.24, "#003865")
  horizontal.addColorStop(0.46, "#06657c")
  horizontal.addColorStop(0.68, "#008f7a")
  horizontal.addColorStop(0.88, "#00B074")
  horizontal.addColorStop(1.0, "#19c688")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Sutil brillo óptico vertical (canto superior más cristalino, base ligeramente más densa)
  const vertical = ctx.createLinearGradient(0, 0, 0, canvas.height)
  vertical.addColorStop(0.0, "rgba(255, 255, 255, 0.28)")
  vertical.addColorStop(0.22, "rgba(255, 255, 255, 0.04)")
  vertical.addColorStop(0.78, "rgba(0, 18, 38, 0.06)")
  vertical.addColorStop(1.0, "rgba(255, 255, 255, 0.16)")
  ctx.fillStyle = vertical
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

  // Al espejar un eje impar, invertimos el orden de vértices de cada triángulo para conservar normales hacia afuera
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
  const floorReflectionRef = useRef<HTMLDivElement>(null)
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const envTexture = createStudioEnvironment(renderer)
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(28, 16 / 7, 0.1, 100)
    camera.position.set(0, 0.15, 11.2)
    camera.lookAt(0, 0, 0)

    // Iluminación escultórica de estudio sobre lienzo blanco
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyLight.position.set(5, 7, 8)
    scene.add(keyLight)

    const rimBlueLight = new THREE.DirectionalLight(0x38bdf8, 1.35)
    rimBlueLight.position.set(-8, 2, 4)
    scene.add(rimBlueLight)

    const rimEmeraldLight = new THREE.DirectionalLight(0x34d399, 1.5)
    rimEmeraldLight.position.set(8, -1, 5)
    scene.add(rimEmeraldLight)

    // Luz volumétrica interior que ilumina los biseles de la cerradura en la W
    const keyholeGlowLight = new THREE.PointLight(0x5efce8, 5.5, 6.5, 1.6)
    keyholeGlowLight.position.set(0.08, -0.05, -0.6)
    scene.add(keyholeGlowLight)

    // Luz especular dinámica que recorre los biseles del vidrio en reposo y con el mouse
    const sweepSpecularLight = new THREE.PointLight(0xffffff, 4.2, 12, 1.4)
    sweepSpecularLight.position.set(0, 1.8, 3.8)
    scene.add(sweepSpecularLight)

    // Extruir el path oficial exacto de KWSLogo.tsx
    const svgMarkup = `<svg viewBox="0 0 635 204" xmlns="http://www.w3.org/2000/svg"><path d="${KWS_LOGO_PATH}" fill-rule="evenodd" /></svg>`
    const loader = new SVGLoader()
    const svgData = loader.parse(svgMarkup)

    const gradientMap = createGlassGradientTexture()

    // Pase trasero translúcido (permite ver el espesor y bisel interior del bloque de cristal)
    const innerBackMaterial = new THREE.MeshPhysicalMaterial({
      map: gradientMap,
      color: new THREE.Color(0xe6fffa),
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      side: THREE.BackSide,
    })

    // Pase frontal principal de cristal óptico con bordes biselados
    const outerGlassMaterial = new THREE.MeshPhysicalMaterial({
      map: gradientMap,
      color: new THREE.Color(0xffffff),
      roughness: 0.07,
      metalness: 0.06,
      ior: 1.52,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      sheen: 0.3,
      sheenRoughness: 0.25,
      sheenColor: new THREE.Color(0x99f6e4),
      envMapIntensity: 1.9,
      transparent: true,
      opacity: 0.86,
      side: THREE.FrontSide,
    })

    const logoGroup = new THREE.Group()
    const geometries: THREE.BufferGeometry[] = []

    const svgWidth = 635
    const svgHeight = 204
    const centerX = svgWidth / 2
    const centerY = svgHeight / 2
    const extrudeDepth = 42
    const worldScale = 0.0114

    svgData.paths.forEach((path) => {
      const shapes = SVGLoader.createShapes(path)
      shapes.forEach((shape) => {
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: extrudeDepth,
          bevelEnabled: true,
          bevelThickness: 5.5,
          bevelSize: 4.2,
          bevelOffset: 0,
          bevelSegments: 7,
          curveSegments: 32,
        })

        // Asignar UVs normalizadas en coordenadas del SVG original para gradiente horizontal continuo K -> W -> S
        const pos = geo.attributes.position
        const uvArray = new Float32Array(pos.count * 2)
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i)
          const y = pos.getY(i)
          uvArray[i * 2] = THREE.MathUtils.clamp(x / svgWidth, 0, 1)
          uvArray[i * 2 + 1] = THREE.MathUtils.clamp(1 - y / svgHeight, 0, 1)
        }
        geo.setAttribute("uv", new THREE.BufferAttribute(uvArray, 2))

        // Centrar en el origen y voltear eje Y al espacio 3D corrigiendo winding order
        geo.translate(-centerX, -centerY, -extrudeDepth / 2)
        flipGeometryYAndFixWinding(geo)
        geo.scale(worldScale, worldScale, worldScale)

        geometries.push(geo)

        const backMesh = new THREE.Mesh(geo, innerBackMaterial)
        backMesh.renderOrder = 1
        logoGroup.add(backMesh)

        const frontMesh = new THREE.Mesh(geo, outerGlassMaterial)
        frontMesh.renderOrder = 2
        logoGroup.add(frontMesh)
      })
    })

    scene.add(logoGroup)

    // Ajuste responsivo de tamaño y cámara
    const handleResize = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.max(rect.width, 300)
      const height = Math.max(rect.height, 180)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      // Ajustar distancia de cámara para que el logo encuadre con respiro tanto en móvil como en desktop
      const targetZ = width < 520 ? 11.9 : width < 900 ? 11.2 : 10.6
      camera.position.z = targetZ
      camera.updateProjectionMatrix()
    }

    handleResize()
    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)

    // Pausar loop cuando el Hero sale del viewport para cero consumo de GPU abajo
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

      // Levitación orgánica lenta en reposo
      const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.15) * 0.11
      const idleRotY = prefersReducedMotion ? 0 : Math.sin(t * 0.55) * 0.045
      const idleRotX = prefersReducedMotion ? 0 : Math.cos(t * 0.72) * 0.025

      // Tilt / parallax 3D suave siguiendo el cursor
      const rotY = idleRotY + smoothMouseX * 0.24
      const rotX = idleRotX - smoothMouseY * 0.14

      // Expansión controlada al hacer scroll (avanzar a través de la cerradura)
      const scrollScale = 1 + smoothScroll * 0.28
      const scrollPushZ = smoothScroll * 1.15

      logoGroup.position.set(smoothMouseX * 0.12, floatY, scrollPushZ)
      logoGroup.rotation.set(rotX, rotY, smoothMouseX * -0.02)
      logoGroup.scale.setScalar(scrollScale)

      // Brillo/refracción sutil atravesando la cerradura y biseles
      const sweepX = Math.sin(t * 0.75) * 3.4 + smoothMouseX * 2.4
      const sweepY = 1.4 + Math.cos(t * 0.6) * 0.6 - smoothMouseY * 1.2
      sweepSpecularLight.position.set(sweepX, sweepY, 3.8)
      keyholeGlowLight.intensity = 5.0 + Math.sin(t * 1.8) * 1.1

      // Sincronizar haces volumétricos de la cerradura y reflejo/sombra en el piso blanco
      if (volumetricRef.current) {
        const beamX = smoothMouseX * 16
        const beamY = floatY * -40
        const beamScale = 1 + smoothScroll * 0.22
        volumetricRef.current.style.transform = `translate3d(${beamX}px, ${beamY}px, 0) scale(${beamScale})`
      }

      if (floorReflectionRef.current) {
        const shadowX = -smoothMouseX * 22
        const shadowScale = (1 - floatY * 0.45) * (1 + smoothScroll * 0.12)
        floorReflectionRef.current.style.transform = `translate3d(${shadowX}px, 0, 0) scale(${shadowScale})`
      }

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      geometries.forEach((g) => g.dispose())
      innerBackMaterial.dispose()
      outerGlassMaterial.dispose()
      gradientMap.dispose()
      envTexture.dispose()
      renderer.dispose()
    }
  }, [mouseRef, scrollProgressRef])

  return (
    <div className="relative flex w-full flex-col items-center justify-center select-none">
      {/* Contenedor principal del logo escultórico 3D */}
      <div
        ref={containerRef}
        className="relative z-20 aspect-[635/245] w-full max-w-[330px] xs:max-w-[400px] sm:max-w-[560px] md:max-w-[680px] lg:max-w-[780px]"
      >
        {/* Haces de luz volumétricos saliendo desde la cerradura de la W hacia adelante y abajo */}
        <div
          ref={volumetricRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 will-change-transform"
        >
          {/* Núcleo luminoso en el ojo de la cerradura (posición exacta ~51.1% X, ~49% Y) */}
          <div
            className="absolute left-[51.1%] top-[49%] h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(167,243,208,0.6)_38%,rgba(0,176,116,0.16)_68%,transparent_100%)] blur-[6px] animate-pulse"
            style={{ animationDuration: "4.5s" }}
          />

          {/* Haz volumétrico cónico principal proyectándose hacia adelante sobre el piso */}
          <svg
            viewBox="0 0 635 320"
            fill="none"
            className="absolute -inset-x-[6%] top-[4%] h-[138%] w-[112%] overflow-visible"
          >
            <defs>
              <linearGradient id="kwsBeamLeft" x1="324" y1="115" x2="250" y2="305" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <stop offset="28%" stopColor="#7DD3FC" stopOpacity="0.32" />
                <stop offset="68%" stopColor="#003865" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#003865" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kwsBeamRight" x1="324" y1="115" x2="395" y2="305" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
                <stop offset="30%" stopColor="#6EE7B7" stopOpacity="0.38" />
                <stop offset="72%" stopColor="#00B074" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kwsBeamCenter" x1="324" y1="108" x2="324" y2="310" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="35%" stopColor="#CCFBF1" stopOpacity="0.45" />
                <stop offset="75%" stopColor="#34D399" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>
              <filter id="kwsBeamBlur" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            <g filter="url(#kwsBeamBlur)">
              <polygon points="315,115 333,115 260,305 198,295" fill="url(#kwsBeamLeft)" />
              <polygon points="316,115 334,115 442,295 376,305" fill="url(#kwsBeamRight)" />
              <polygon points="318,112 331,112 368,310 280,310" fill="url(#kwsBeamCenter)" />
            </g>
          </svg>
        </div>

        {/* Fallback SVG cristalino instantáneo durante SSR / antes de montar WebGL */}
        <div
          aria-hidden={webglReady}
          className={`pointer-events-none absolute inset-0 flex items-center justify-center px-[7%] transition-opacity duration-500 ${
            webglReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 635 204"
            className="h-auto w-full drop-shadow-[0_18px_28px_rgba(0,56,101,0.18)]"
          >
            <defs>
              <linearGradient id="kwsFallbackGrad" x1="0" y1="102" x2="635" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#003865" />
                <stop offset="50%" stopColor="#047481" />
                <stop offset="100%" stopColor="#00B074" />
              </linearGradient>
            </defs>
            <path
              d={KWS_LOGO_PATH}
              fillRule="evenodd"
              clipRule="evenodd"
              fill="url(#kwsFallbackGrad)"
              fillOpacity="0.9"
            />
          </svg>
        </div>

        {/* Canvas WebGL 3D real */}
        <canvas
          ref={canvasRef}
          aria-label="KeyWay Solutions 3D Optical Crystal Logo"
          role="img"
          className={`relative z-20 size-full transition-opacity duration-500 ${
            webglReady ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* Sombra suave, reflejo difuso del logo y cáusticas proyectadas sobre el piso blanco */}
      <div
        ref={floorReflectionRef}
        aria-hidden="true"
        className="pointer-events-none relative -mt-6 sm:-mt-9 z-10 flex w-full max-w-[340px] sm:max-w-[580px] md:max-w-[700px] lg:max-w-[800px] flex-col items-center will-change-transform"
      >
        {/* Sombra de contacto suave bajo K, W y S */}
        <div className="h-5 w-[78%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.13)_0%,rgba(0,56,101,0.08)_42%,transparent_75%)] blur-[10px]" />

        {/* Cáusticas azul / esmeralda proyectadas sobre el piso blanco */}
        <div className="absolute -top-1 h-16 w-[62%] rounded-full bg-[radial-gradient(ellipse_at_30%_45%,rgba(0,56,101,0.13)_0%,transparent_55%),radial-gradient(ellipse_at_52%_45%,rgba(0,176,116,0.22)_0%,transparent_52%),radial-gradient(ellipse_at_75%_45%,rgba(16,185,129,0.14)_0%,transparent_55%)] blur-[16px]" />

        {/* Reflejo especular invertido y muy difuminado del logo KWS sobre el piso brillante */}
        <div
          className="-mt-2 w-[78%] opacity-[0.16] blur-[8px]"
          style={{
            transform: "scaleY(-0.48) perspective(500px) rotateX(28deg)",
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 55%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 55%, transparent 100%)",
          }}
        >
          <svg viewBox="0 0 635 204" className="h-auto w-full">
            <defs>
              <linearGradient id="kwsFloorRefl" x1="0" y1="102" x2="635" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#003865" />
                <stop offset="50%" stopColor="#00807A" />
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

