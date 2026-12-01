"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei"
import { KWS_LOGO_PATH } from "@/components/icons/KWSLogo"

interface KWSLogo3DProps {
  /** Normalized mouse coordinates in [-1, 1] */
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  /** Normalized scroll progress through the Hero in [0, 1] */
  scrollProgressRef: React.MutableRefObject<number>
}

const SVG_WIDTH = 635
const SVG_HEIGHT = 204
const WORLD_WIDTH = 7.2
const WORLD_SCALE = WORLD_WIDTH / SVG_WIDTH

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

function createGlassTintTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext("2d")!

  // Degradado horizontal continuo de cristal tintado:
  // Azul marino zafiro profundo (#003865) en K -> azul petróleo/teal en W -> verde esmeralda vibrante (#00B074) en S
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#002B5C")
  horizontal.addColorStop(0.24, "#003865")
  horizontal.addColorStop(0.46, "#04657C")
  horizontal.addColorStop(0.68, "#008E7A")
  horizontal.addColorStop(0.88, "#00B074")
  horizontal.addColorStop(1.0, "#10C786")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Sutil variación vertical luminosa para realzar los biseles superiores
  const vertical = ctx.createLinearGradient(0, 0, 0, canvas.height)
  vertical.addColorStop(0.0, "rgba(255, 255, 255, 0.14)")
  vertical.addColorStop(0.25, "rgba(255, 255, 255, 0.02)")
  vertical.addColorStop(0.85, "rgba(0, 20, 45, 0.06)")
  vertical.addColorStop(1.0, "rgba(255, 255, 255, 0.08)")
  ctx.fillStyle = vertical
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext("2d")!

  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126)
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1)")
  grad.addColorStop(0.25, "rgba(209, 250, 229, 0.85)")
  grad.addColorStop(0.55, "rgba(0, 176, 116, 0.35)")
  grad.addColorStop(1.0, "rgba(0, 176, 116, 0)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createBeamConeTexture(tint: "emerald" | "cyan"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 512
  const ctx = canvas.getContext("2d")!

  // Degradado vertical desde el foco de la cerradura (arriba) hacia el piso (abajo)
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512)
  if (tint === "emerald") {
    vGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.92)")
    vGrad.addColorStop(0.22, "rgba(167, 243, 208, 0.62)")
    vGrad.addColorStop(0.58, "rgba(0, 176, 116, 0.24)")
    vGrad.addColorStop(1.0, "rgba(0, 176, 116, 0)")
  } else {
    vGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.72)")
    vGrad.addColorStop(0.28, "rgba(125, 211, 252, 0.38)")
    vGrad.addColorStop(0.65, "rgba(45, 212, 191, 0.14)")
    vGrad.addColorStop(1.0, "rgba(0, 56, 101, 0)")
  }

  ctx.fillStyle = vGrad
  ctx.fillRect(0, 0, 256, 512)

  // Máscara horizontal suave para bordes volumétricos orgánicos
  ctx.globalCompositeOperation = "destination-in"
  const hGrad = ctx.createLinearGradient(0, 0, 256, 0)
  hGrad.addColorStop(0.0, "rgba(0,0,0,0)")
  hGrad.addColorStop(0.28, "rgba(0,0,0,0.85)")
  hGrad.addColorStop(0.5, "rgba(0,0,0,1)")
  hGrad.addColorStop(0.72, "rgba(0,0,0,0.85)")
  hGrad.addColorStop(1.0, "rgba(0,0,0,0)")
  ctx.fillStyle = hGrad
  ctx.fillRect(0, 0, 256, 512)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

interface KWSGlassSceneProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  scrollProgressRef: React.MutableRefObject<number>
  reducedMotion: boolean
}

function ResponsiveCamera() {
  const { camera, size } = useThree()

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const width = size.width
    cam.position.z = width < 480 ? 11.4 : width < 768 ? 10.6 : 9.8
    cam.position.y = 0.05
    cam.lookAt(0, -0.15, 0)
    cam.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}

function KWSGlassSculpture({
  mouseRef,
  scrollProgressRef,
  reducedMotion,
}: KWSGlassSceneProps) {
  const groupRef = useRef<THREE.Group>(null)
  const keyholeLightRef = useRef<THREE.PointLight>(null)
  const beamGroupRef = useRef<THREE.Group>(null)
  const smoothMouse = useRef({ x: 0, y: 0 })
  const smoothScroll = useRef(0)

  const whiteBg = useMemo(() => new THREE.Color("#f8fafc"), [])

  const { geometries, tintTexture, glowTexture, emeraldBeamTex, cyanBeamTex } =
    useMemo(() => {
      const svgMarkup = `<svg viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" xmlns="http://www.w3.org/2000/svg"><path d="${KWS_LOGO_PATH}" fill-rule="evenodd" /></svg>`
      const loader = new SVGLoader()
      const svgData = loader.parse(svgMarkup)

      const centerX = SVG_WIDTH / 2
      const centerY = SVG_HEIGHT / 2

      // Dimensiones físicas exactas en unidades de mundo (depth: 0.45, bevelThickness: 0.08, bevelSize: 0.045, bevelSegments: 8)
      const extrudeDepthSvg = 0.45 / WORLD_SCALE
      const bevelThicknessSvg = 0.08 / WORLD_SCALE
      const bevelSizeSvg = 0.045 / WORLD_SCALE

      const geos: THREE.BufferGeometry[] = []

      svgData.paths.forEach((path) => {
        const shapes = SVGLoader.createShapes(path)
        shapes.forEach((shape) => {
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: extrudeDepthSvg,
            bevelEnabled: true,
            bevelThickness: bevelThicknessSvg,
            bevelSize: bevelSizeSvg,
            bevelOffset: 0,
            bevelSegments: 8,
            curveSegments: 36,
          })

          // UVs normalizadas a lo ancho del logo completo para gradiente continuo #003865 -> #00B074
          const pos = geo.attributes.position
          const uvArray = new Float32Array(pos.count * 2)
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i)
            const y = pos.getY(i)
            uvArray[i * 2] = THREE.MathUtils.clamp(x / SVG_WIDTH, 0, 1)
            uvArray[i * 2 + 1] = THREE.MathUtils.clamp(1 - y / SVG_HEIGHT, 0, 1)
          }
          geo.setAttribute("uv", new THREE.BufferAttribute(uvArray, 2))

          geo.translate(-centerX, -centerY, -extrudeDepthSvg / 2)
          flipGeometryYAndFixWinding(geo)
          geo.scale(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE)

          geos.push(geo)
        })
      })

      return {
        geometries: geos,
        tintTexture: createGlassTintTexture(),
        glowTexture: createRadialGlowTexture(),
        emeraldBeamTex: createBeamConeTexture("emerald"),
        cyanBeamTex: createBeamConeTexture("cyan"),
      }
    }, [])

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose())
      tintTexture.dispose()
      glowTexture.dispose()
      emeraldBeamTex.dispose()
      cyanBeamTex.dispose()
    }
  }, [geometries, tintTexture, glowTexture, emeraldBeamTex, cyanBeamTex])

  // Coordenada exacta del ojo de la cerradura en la W dentro del espacio mundo
  const keyholePos: [number, number, number] = [
    (324.6 - SVG_WIDTH / 2) * WORLD_SCALE,
    -(100 - SVG_HEIGHT / 2) * WORLD_SCALE,
    -0.28,
  ]

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return

    const t = state.clock.getElapsedTime()
    const lerpFactor = Math.min(delta * 5.2, 0.14)

    const targetMX = reducedMotion ? 0 : mouseRef.current.x
    const targetMY = reducedMotion ? 0 : mouseRef.current.y
    const targetScroll = reducedMotion ? 0 : scrollProgressRef.current

    smoothMouse.current.x += (targetMX - smoothMouse.current.x) * lerpFactor
    smoothMouse.current.y += (targetMY - smoothMouse.current.y) * lerpFactor
    smoothScroll.current += (targetScroll - smoothScroll.current) * Math.min(delta * 7, 0.18)

    // Levitación flotante orgánica en reposo
    const floatY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.1
    const idleRotY = reducedMotion ? -0.05 : -0.065 + Math.sin(t * 0.55) * 0.045
    const idleRotX = reducedMotion ? 0.03 : 0.04 + Math.cos(t * 0.72) * 0.02

    // Tilt 3D suave siguiendo el cursor + expansión controlada al scrollear
    const rotY = idleRotY + smoothMouse.current.x * 0.24
    const rotX = idleRotX - smoothMouse.current.y * 0.14
    const scrollScale = 1 + smoothScroll.current * 0.24
    const scrollZ = smoothScroll.current * 0.9

    group.position.set(smoothMouse.current.x * 0.12, 0.24 + floatY, scrollZ)
    group.rotation.set(rotX, rotY, smoothMouse.current.x * -0.015)
    group.scale.setScalar(scrollScale)

    const pulse = reducedMotion ? 0 : Math.sin(t * 1.65)
    if (keyholeLightRef.current) {
      keyholeLightRef.current.intensity = 4.6 + pulse * 0.9
    }
    if (beamGroupRef.current) {
      beamGroupRef.current.scale.set(
        1 + pulse * 0.03,
        1 + pulse * 0.04,
        1
      )
    }
  })

  return (
    <group ref={groupRef} position={[0, 0.24, 0]}>
      {/* Geometría extruida oficial de KWS con MeshTransmissionMaterial de vidrio óptico real */}
      {geometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow receiveShadow>
          <MeshTransmissionMaterial
            transmission={0.92}
            thickness={1.8}
            ior={1.5}
            roughness={0.07}
            chromaticAberration={0.025}
            clearcoat={1}
            clearcoatRoughness={0.04}
            backside={true}
            backsideThickness={0.85}
            samples={8}
            resolution={512}
            map={tintTexture}
            color="#ffffff"
            attenuationColor="#007e78"
            attenuationDistance={1.4}
            background={whiteBg}
            envMapIntensity={1.65}
          />
        </mesh>
      ))}

      {/* Núcleo luminoso blanco-esmeralda justo detrás del hueco de la cerradura de la W */}
      <pointLight
        ref={keyholeLightRef}
        position={keyholePos}
        color="#6ee7b7"
        intensity={4.6}
        distance={5.5}
        decay={1.8}
      />

      <group ref={beamGroupRef} position={[keyholePos[0], keyholePos[1], -0.18]}>
        {/* Halo central nítido en el calado de la cerradura */}
        <mesh position={[0, 0, -0.06]}>
          <planeGeometry args={[1.05, 1.05]} />
          <meshBasicMaterial
            map={glowTexture}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Rayo interno brillante proyectándose hacia abajo y adelante desde la cerradura */}
        <mesh position={[0, -1.18, 0.34]} rotation={[-0.36, 0, 0]}>
          <planeGeometry args={[1.15, 2.55]} />
          <meshBasicMaterial
            map={emeraldBeamTex}
            transparent
            opacity={0.72}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Segundo plano volumétrico angular (cono externo turquesa/esmeralda difuso) */}
        <mesh position={[-0.28, -1.24, 0.42]} rotation={[-0.4, 0.14, -0.22]}>
          <planeGeometry args={[1.3, 2.7]} />
          <meshBasicMaterial
            map={cyanBeamTex}
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh position={[0.3, -1.24, 0.42]} rotation={[-0.4, -0.14, 0.22]}>
          <planeGeometry args={[1.35, 2.7]} />
          <meshBasicMaterial
            map={emeraldBeamTex}
            transparent
            opacity={0.58}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}

export function KWSLogo3D({ mouseRef, scrollProgressRef }: KWSLogo3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    setMounted(true)
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )

    const el = wrapperRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true)
      },
      { threshold: 0.01 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={wrapperRef}
      className="relative flex w-full flex-col items-center justify-center select-none"
    >
      {/* Escena 3D React Three Fiber con cristal óptico real + Lightformers + ContactShadows */}
      <div className="relative z-20 h-[220px] xs:h-[260px] sm:h-[330px] md:h-[380px] lg:h-[420px] w-full max-w-[360px] xs:max-w-[440px] sm:max-w-[640px] md:max-w-[780px] lg:max-w-[900px]">
        {/* Fallback SVG limpio durante SSR / antes de montar WebGL */}
        {!mounted && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-[9%] pb-[12%]">
            <svg
              viewBox="0 0 635 204"
              className="h-auto w-full drop-shadow-[0_20px_28px_rgba(11,37,69,0.25)]"
            >
              <defs>
                <linearGradient
                  id="kwsSsrGrad"
                  x1="0"
                  y1="102"
                  x2="635"
                  y2="102"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#003865" />
                  <stop offset="52%" stopColor="#007377" />
                  <stop offset="100%" stopColor="#00B074" />
                </linearGradient>
              </defs>
              <path
                d={KWS_LOGO_PATH}
                fillRule="evenodd"
                clipRule="evenodd"
                fill="url(#kwsSsrGrad)"
              />
            </svg>
          </div>
        )}

        {mounted && (
          <Canvas
            dpr={[1, 2]}
            frameloop={isVisible ? "always" : "demand"}
            camera={{ fov: 28, near: 0.1, far: 100, position: [0, 0.05, 9.8] }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            className="size-full"
          >
            <ResponsiveCamera />

            {/* Iluminación de estudio de alta intensidad para reflejos especulares nítidos en los biseles */}
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 8, 6]} intensity={2.2} color="#ffffff" />
            <directionalLight position={[-7, 4, 5]} intensity={1.8} color="#dbeafe" />
            <directionalLight position={[7, 3, 5]} intensity={1.7} color="#d1fae5" />

            <Environment resolution={256} frames={1}>
              {/* Lightformer superior ancho: crea el borde biselado luminoso en K, W y S */}
              <Lightformer
                form="rect"
                intensity={3.8}
                color="#ffffff"
                position={[0, 6.5, 2.5]}
                rotation={[Math.PI / 2.2, 0, 0]}
                scale={[18, 4, 1]}
              />
              {/* Lightformer frontal-superior fino: brillo especular en cantos delanteros */}
              <Lightformer
                form="rect"
                intensity={3.2}
                color="#ffffff"
                position={[0, 3.6, 8.5]}
                rotation={[Math.PI / 6, 0, 0]}
                scale={[16, 1.6, 1]}
              />
              {/* Lightformer lateral izquierdo: realza los biseles de la K en cristal zafiro */}
              <Lightformer
                form="rect"
                intensity={3.2}
                color="#e0f2fe"
                position={[-8.5, 1.5, 3.5]}
                rotation={[0, Math.PI / 2.4, 0]}
                scale={[9, 7, 1]}
              />
              {/* Lightformer lateral derecho: realza los biseles de la S en cristal esmeralda */}
              <Lightformer
                form="rect"
                intensity={3.4}
                color="#d1fae5"
                position={[8.5, 1.5, 3.5]}
                rotation={[0, -Math.PI / 2.4, 0]}
                scale={[9, 7, 1]}
              />
              {/* Lightformer trasero de alta intensidad: atraviesa el vidrio translúcido y la cerradura */}
              <Lightformer
                form="rect"
                intensity={4.0}
                color="#f0fdfa"
                position={[0, 0.4, -7]}
                rotation={[0, 0, 0]}
                scale={[16, 8, 1]}
              />
              {/* Rebote luminoso del piso blanco */}
              <Lightformer
                form="rect"
                intensity={2.5}
                color="#f8fafc"
                position={[0, -6.5, 2]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[18, 12, 1]}
              />
            </Environment>

            <KWSGlassSculpture
              mouseRef={mouseRef}
              scrollProgressRef={scrollProgressRef}
              reducedMotion={reducedMotion}
            />

            {/* Sombra de contacto realista sobre la grilla en perspectiva blanca */}
            <ContactShadows
              position={[0, -1.6, 0]}
              opacity={0.42}
              scale={14}
              blur={2.4}
              far={4}
              resolution={512}
              color="#0b2545"
            />
          </Canvas>
        )}

        {/* Overlay óptico sutil de rayos saliendo del portal de la cerradura hacia el piso (detrás del eslogan z-40) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        >
          {/* Foco blanco-esmeralda suave en el centro del calado de la W */}
          <div className="absolute left-[50.9%] top-[43.5%] h-10 w-10 sm:h-12 sm:w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.92)_0%,rgba(209,250,229,0.58)_35%,rgba(0,176,116,0.22)_62%,transparent_100%)] blur-[4px] mix-blend-screen" />

          {/* Haces direccionales sutiles cayendo desde la cerradura sobre el suelo blanco */}
          <svg
            viewBox="0 0 900 480"
            fill="none"
            className="absolute inset-0 h-[118%] w-full overflow-visible"
          >
            <defs>
              <linearGradient id="kwsOverlayBeamCenter" x1="458" y1="196" x2="458" y2="465" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="28%" stopColor="#99F6E4" stopOpacity="0.34" />
                <stop offset="68%" stopColor="#00B074" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="kwsOverlayBeamWide" x1="458" y1="204" x2="458" y2="475" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.42" />
                <stop offset="42%" stopColor="#2DD4BF" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#00B074" stopOpacity="0" />
              </linearGradient>
              <filter id="kwsOverlaySoftBlur" x="-25%" y="-15%" width="150%" height="140%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>
            <g filter="url(#kwsOverlaySoftBlur)">
              <polygon points="444,205 472,205 568,475 348,475" fill="url(#kwsOverlayBeamWide)" />
              <polygon points="451,196 465,196 502,465 414,465" fill="url(#kwsOverlayBeamCenter)" />
            </g>
          </svg>
        </div>
      </div>

      {/* Reflejo invertido muy difuminado + halo cáustico turquesa/esmeralda sobre el piso bajo la W */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-14 sm:-mt-20 md:-mt-24 z-10 flex w-full max-w-[330px] sm:max-w-[560px] md:max-w-[680px] lg:max-w-[780px] flex-col items-center"
      >
        {/* Halo cáustico turquesa/esmeralda proyectado en el suelo justo debajo de la W */}
        <div className="h-14 sm:h-18 w-[58%] rounded-full bg-[radial-gradient(ellipse_at_50%_45%,rgba(167,243,208,0.45)_0%,rgba(0,176,116,0.22)_38%,rgba(14,116,144,0.1)_65%,transparent_84%)] blur-[14px]" />

        {/* Reflejo invertido muy difuminado del logo en el piso blanco */}
        <div
          className="-mt-11 sm:-mt-14 h-12 sm:h-16 w-[76%] overflow-hidden opacity-[0.16] blur-[5px]"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.22) 48%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.22) 48%, transparent 100%)",
          }}
        >
          <svg
            viewBox="0 0 635 204"
            className="h-auto w-full origin-top"
            style={{ transform: "scaleY(-0.36) translateY(-100%)" }}
          >
            <defs>
              <linearGradient
                id="kwsFloorRefl"
                x1="0"
                y1="102"
                x2="635"
                y2="102"
                gradientUnits="userSpaceOnUse"
              >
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
