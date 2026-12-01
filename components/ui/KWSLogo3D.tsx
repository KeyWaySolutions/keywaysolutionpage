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
  // Fondo de estudio oscuro-neutro controlado para que los reflejos especulares recorten las aristas sin lavar los colores
  envScene.background = new THREE.Color(0x162235)

  // Tira de luz superior fina para crear specular highlight blanco nítido en los biseles superiores
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 3.2),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.2, 3.3, 3.4),
      side: THREE.DoubleSide,
    })
  )
  topStrip.position.set(0, 9.5, 4.5)
  topStrip.rotation.x = Math.PI / 2.6
  envScene.add(topStrip)

  // Tira especular diagonal frontal superior (efecto acrílico/cristal tallado)
  const bevelAccent = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 1.8),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.4, 2.55, 2.6),
      side: THREE.DoubleSide,
    })
  )
  bevelAccent.position.set(-2, 6.2, 11.5)
  bevelAccent.lookAt(0, 0, 0)
  envScene.add(bevelAccent)

  // Softbox lateral izquierdo frío (refuerza azul marino profundo en K)
  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 9),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.55, 0.95, 1.45),
      side: THREE.DoubleSide,
    })
  )
  leftPanel.position.set(-13, 1.5, 5)
  leftPanel.lookAt(0, 0, 0)
  envScene.add(leftPanel)

  // Softbox lateral derecho esmeralda (refuerza saturación verde en S)
  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 9),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.35, 1.45, 1.05),
      side: THREE.DoubleSide,
    })
  )
  rightPanel.position.set(13, 1.5, 5)
  rightPanel.lookAt(0, 0, 0)
  envScene.add(rightPanel)

  // Rebote inferior muy suave
  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 16),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.55, 0.65, 0.72),
      side: THREE.DoubleSide,
    })
  )
  floorPanel.position.set(0, -9, 2)
  floorPanel.rotation.x = -Math.PI / 2
  envScene.add(floorPanel)

  const rt = pmrem.fromScene(envScene, 0.025)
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

function createFrontGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext("2d")!

  // Degradado de marca rico, profundo y 100% saturado:
  // Azul marino intenso (#002B52 / #003865) en K -> azul petróleo/teal (#006B6E) en W -> esmeralda saturado (#009E68 / #00B074) en S
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#002344")
  horizontal.addColorStop(0.2, "#002B52")
  horizontal.addColorStop(0.36, "#003865")
  horizontal.addColorStop(0.54, "#006B6E")
  horizontal.addColorStop(0.76, "#009E68")
  horizontal.addColorStop(1.0, "#00B074")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Sutil gradiente vertical de profundidad acrílica (sin blanquear el cuerpo)
  const vertical = ctx.createLinearGradient(0, 0, 0, canvas.height)
  vertical.addColorStop(0.0, "rgba(255, 255, 255, 0.09)")
  vertical.addColorStop(0.16, "rgba(255, 255, 255, 0.0)")
  vertical.addColorStop(0.78, "rgba(0, 12, 24, 0.08)")
  vertical.addColorStop(1.0, "rgba(0, 10, 22, 0.22)")
  ctx.fillStyle = vertical
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createSideExtrusionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 64
  const ctx = canvas.getContext("2d")!

  // Cantos y extrusión más oscuros y definidos para volumen 3D físico y alto contraste contra #FFFFFF
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#001429")
  horizontal.addColorStop(0.25, "#001C3A")
  horizontal.addColorStop(0.52, "#003E44")
  horizontal.addColorStop(0.78, "#006040")
  horizontal.addColorStop(1.0, "#00734C")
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
    // NeutralToneMapping preserva intacta la saturación de #002B52 y #00B074 sin blanquear los highlights
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.toneMappingExposure = 1.02
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const envTexture = createStudioEnvironment(renderer)
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(27, 635 / 225, 0.1, 100)
    camera.position.set(0, 0.12, 10.2)
    camera.lookAt(0, 0, 0)

    // Iluminación balanceada: preserva saturación profunda en caras y crea filo especular blanco en aristas superiores
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.72)
    scene.add(ambientLight)

    const topSpecularLight = new THREE.DirectionalLight(0xffffff, 1.85)
    topSpecularLight.position.set(2.5, 9, 6.5)
    scene.add(topSpecularLight)

    const frontFillLight = new THREE.DirectionalLight(0xf8fafc, 0.85)
    frontFillLight.position.set(-3, 2, 10)
    scene.add(frontFillLight)

    const emeraldRimLight = new THREE.DirectionalLight(0x10b981, 0.95)
    emeraldRimLight.position.set(9, 1.5, 4)
    scene.add(emeraldRimLight)

    // Destello sutil en el bisel interno de la cerradura (sin saturar la cara frontal)
    const keyholeRimLight = new THREE.PointLight(0x5eead4, 2.2, 3.6, 2.0)
    keyholeRimLight.position.set(0.08, -0.04, -0.55)
    scene.add(keyholeRimLight)

    // Luz especular fina que recorre suavemente las aristas superiores del cristal
    const sweepSpecularLight = new THREE.PointLight(0xffffff, 2.6, 11, 1.8)
    sweepSpecularLight.position.set(0, 2.6, 3.6)
    scene.add(sweepSpecularLight)

    // Extruir el path oficial exacto de KWSLogo.tsx
    const svgMarkup = `<svg viewBox="0 0 635 204" xmlns="http://www.w3.org/2000/svg"><path d="${KWS_LOGO_PATH}" fill-rule="evenodd" /></svg>`
    const loader = new SVGLoader()
    const svgData = loader.parse(svgMarkup)

    const frontMap = createFrontGradientTexture()
    const sideMap = createSideExtrusionTexture()

    // Material Grupo 0 (Caras frontales y traseras): 100% sólido + acabado cristal acrílico pulido por clearcoat
    const frontMaterial = new THREE.MeshPhysicalMaterial({
      map: frontMap,
      color: new THREE.Color(0xffffff),
      roughness: 0.14,
      metalness: 0.08,
      ior: 1.52,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      envMapIntensity: 0.82,
      transparent: false,
      opacity: 1.0,
    })

    // Material Grupo 1 (Cantos extruidos y biseles): tonos más oscuros y profundos + filo especular blanco en aristas
    const sideMaterial = new THREE.MeshPhysicalMaterial({
      map: sideMap,
      color: new THREE.Color(0xffffff),
      roughness: 0.09,
      metalness: 0.22,
      ior: 1.56,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      envMapIntensity: 1.45,
      transparent: false,
      opacity: 1.0,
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
          bevelThickness: 4.8,
          // Bisel preciso y contenido para mantener ultra filosa la silueta de la cerradura dentro de la W
          bevelSize: 3.1,
          bevelOffset: 0,
          bevelSegments: 8,
          curveSegments: 36,
        })

        // UVs normalizadas en coordenadas del SVG original para gradiente continuo K -> W -> S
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

        // ExtrudeGeometry usa grupo 0 para caras (front/back) y grupo 1 para extrusión/biseles
        const mesh = new THREE.Mesh(geo, [frontMaterial, sideMaterial])
        logoGroup.add(mesh)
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

      // Levitación flotante orgánica en reposo
      const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.15) * 0.095
      // Ligera inclinación 3D en reposo para lucir de inmediato la extrusión de los cantos y biseles
      const idleRotY = prefersReducedMotion ? 0 : -0.055 + Math.sin(t * 0.55) * 0.045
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

      // Brillo especular fino recorriendo las aristas superiores
      const sweepX = Math.sin(t * 0.7) * 3.6 + smoothMouseX * 2.2
      const sweepY = 2.4 + Math.cos(t * 0.55) * 0.35 - smoothMouseY * 0.9
      sweepSpecularLight.position.set(sweepX, sweepY, 3.6)
      keyholeRimLight.intensity = 2.0 + Math.sin(t * 1.6) * 0.45

      if (volumetricRef.current) {
        const beamX = smoothMouseX * 14
        const beamY = floatY * -34
        const beamScale = 1 + smoothScroll * 0.22
        volumetricRef.current.style.transform = `translate3d(${beamX}px, ${beamY}px, 0) scale(${beamScale})`
      }

      if (floorReflectionRef.current) {
        const shadowX = -smoothMouseX * 18
        const shadowScale = (1 - floatY * 0.4) * (1 + smoothScroll * 0.1)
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
      frontMaterial.dispose()
      sideMaterial.dispose()
      frontMap.dispose()
      sideMap.dispose()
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
        {/* Haz de luz fino y direccional saliendo desde la cerradura (detrás de las letras para mantener bordes filosos) */}
        <div
          ref={volumetricRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 will-change-transform"
        >
          <svg
            viewBox="0 0 635 280"
            fill="none"
            className="absolute inset-x-0 top-[2%] h-[126%] w-full overflow-visible"
          >
            <defs>
              <linearGradient id="kwsKeyholeBeam" x1="324" y1="104" x2="324" y2="265" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.42" />
                <stop offset="35%" stopColor="#00B074" stopOpacity="0.22" />
                <stop offset="70%" stopColor="#006B6E" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#003865" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kwsKeyholeCore" x1="324" y1="100" x2="324" y2="235" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
                <stop offset="45%" stopColor="#6EE7B7" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>
              <filter id="kwsTightBeamBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.2" />
              </filter>
            </defs>

            {/* Haz direccional contenido hacia abajo desde el portal de la cerradura */}
            <g filter="url(#kwsTightBeamBlur)">
              <polygon points="315,112 334,112 364,262 284,262" fill="url(#kwsKeyholeBeam)" />
              <polygon points="320,106 329,106 344,235 304,235" fill="url(#kwsKeyholeCore)" />
            </g>
          </svg>
        </div>

        {/* Fallback SVG sólido 100% opaco durante SSR / antes de montar WebGL */}
        <div
          aria-hidden={webglReady}
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[4.5%] transition-opacity duration-400 ${
            webglReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 635 204"
            className="h-auto w-full drop-shadow-[0_14px_22px_rgba(0,43,82,0.2)]"
          >
            <defs>
              <linearGradient id="kwsFallbackGrad" x1="0" y1="102" x2="635" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#002B52" />
                <stop offset="28%" stopColor="#003865" />
                <stop offset="54%" stopColor="#006B6E" />
                <stop offset="82%" stopColor="#009E68" />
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

        {/* Canvas WebGL 3D sólido con acabado cristal acrílico */}
        <canvas
          ref={canvasRef}
          aria-label="KeyWay Solutions 3D Sculptural Logo"
          role="img"
          className={`relative z-20 size-full transition-opacity duration-400 ${
            webglReady ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* Sombra de contacto limpia + reflejo corto y sutil en azul/esmeralda sobre el piso blanco */}
      <div
        ref={floorReflectionRef}
        aria-hidden="true"
        className="pointer-events-none relative -mt-3 sm:-mt-5 z-10 flex w-full max-w-[330px] sm:max-w-[560px] md:max-w-[680px] lg:max-w-[780px] flex-col items-center will-change-transform"
      >
        {/* Sombra de contacto física suave debajo del logo levitando */}
        <div className="h-3.5 w-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,43,82,0.16)_0%,rgba(0,107,110,0.08)_48%,transparent_78%)] blur-[7px]" />

        {/* Toque cáustico azul/esmeralda limpio (sin gris sucio) */}
        <div className="absolute -top-0.5 h-9 w-[54%] rounded-full bg-[radial-gradient(ellipse_at_24%_50%,rgba(0,56,101,0.12)_0%,transparent_55%),radial-gradient(ellipse_at_51%_50%,rgba(0,176,116,0.18)_0%,transparent_50%),radial-gradient(ellipse_at_78%_50%,rgba(0,158,104,0.13)_0%,transparent_55%)] blur-[11px]" />

        {/* Reflejo invertido corto y limpio del logo en el piso (opacity 17% con máscara corta) */}
        <div
          className="-mt-1.5 h-10 sm:h-12 w-[78%] overflow-hidden opacity-[0.17] blur-[3.5px]"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.22) 45%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.22) 45%, transparent 100%)",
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
