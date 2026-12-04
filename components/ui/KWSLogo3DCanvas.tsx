"use client"

import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei"
import type { MotionValue } from "framer-motion"
import { KWS_LOGO_PATH } from "@/components/icons/KWSLogo"

export interface KWSLogoTouchState {
  targetX: number
  targetY: number
  gyroX: number
  gyroY: number
  spark: number
}

export interface KWSLogo3DCanvasProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  touchRef?: React.MutableRefObject<KWSLogoTouchState>
  scrollProgress: MotionValue<number>
  reducedMotion: boolean
  isVisible: boolean
}

const SVG_WIDTH = 635
const SVG_HEIGHT = 204
const WORLD_WIDTH = 6.2
const WORLD_SCALE = WORLD_WIDTH / SVG_WIDTH
const BASE_LOGO_Y = 0.32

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

function createVibrantGlassGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext("2d")!

  // Degradado horizontal vibrante:
  // Izquierda (K): Azul zafiro intenso (#0A3D7A / #004B87)
  // Centro (W): Teal / turquesa profundo (#008280)
  // Derecha (S): Verde esmeralda brillante (#00C282 / #00B074)
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0.0, "#0A3D7A")
  horizontal.addColorStop(0.24, "#004B87")
  horizontal.addColorStop(0.5, "#008280")
  horizontal.addColorStop(0.78, "#00B074")
  horizontal.addColorStop(1.0, "#00C282")
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function buildExtrudedKWSGeometry(): THREE.BufferGeometry {
  const svgMarkup = `<svg viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" xmlns="http://www.w3.org/2000/svg"><path d="${KWS_LOGO_PATH}" fill-rule="evenodd" /></svg>`
  const loader = new SVGLoader()
  const svgData = loader.parse(svgMarkup)

  // Dimensiones físicas exactas en unidades de mundo:
  // depth: 0.55, bevelThickness: 0.08, bevelSize: 0.045, bevelSegments: 8, curveSegments: 24
  const extrudeDepthSvg = 0.55 / WORLD_SCALE
  const bevelThicknessSvg = 0.08 / WORLD_SCALE
  const bevelSizeSvg = 0.045 / WORLD_SCALE

  const partGeometries: THREE.BufferGeometry[] = []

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
        curveSegments: 24,
      })

      flipGeometryYAndFixWinding(geo)
      geo.scale(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE)

      // Garantizar formato no-indexado uniforme antes de fusionar
      const nonIndexed = geo.index ? geo.toNonIndexed() : geo
      if (nonIndexed !== geo) geo.dispose()
      partGeometries.push(nonIndexed)
    })
  })

  const merged = mergeGeometries(partGeometries, false)
  partGeometries.forEach((g) => g.dispose())

  if (!merged) {
    return new THREE.BoxGeometry(1, 1, 0.55)
  }

  // Centrar la geometría completa manteniendo intactas las proporciones K, W (con cerradura) y S
  merged.center()
  merged.computeBoundingBox()

  // CRÍTICO: Normalizar UVs de todos los vértices de 0 a 1 en X y en Y usando el bounding box real
  const bbox = merged.boundingBox!
  const sizeX = Math.max(bbox.max.x - bbox.min.x, 0.0001)
  const sizeY = Math.max(bbox.max.y - bbox.min.y, 0.0001)
  const pos = merged.attributes.position
  const uvs = new Float32Array(pos.count * 2)

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    uvs[i * 2] = (x - bbox.min.x) / sizeX
    uvs[i * 2 + 1] = (y - bbox.min.y) / sizeY
  }

  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
  merged.computeVertexNormals()
  return merged
}

interface KWSGlassRigProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  touchRef?: React.MutableRefObject<KWSLogoTouchState>
  scrollProgress: MotionValue<number>
  reducedMotion: boolean
}

function KWSGlassRig({ mouseRef, touchRef, scrollProgress, reducedMotion }: KWSGlassRigProps) {
  const { camera, size } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const shadowGroupRef = useRef<THREE.Group>(null)
  const keyholeLightRef = useRef<THREE.PointLight>(null)
  const specularFlashLightRef = useRef<THREE.PointLight>(null)
  const baseCameraZRef = useRef(13.5)
  const springStateRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 })

  const whiteBg = useMemo(() => new THREE.Color("#ffffff"), [])
  const geometry = useMemo(() => buildExtrudedKWSGeometry(), [])
  const gradientTexture = useMemo(() => createVibrantGlassGradientTexture(), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      gradientTexture.dispose()
    }
  }, [geometry, gradientTexture])

  // Calcular distancia base de cámara según aspecto del viewport para encuadre limpio en mobile y desktop
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.35)
    const fovRad = THREE.MathUtils.degToRad(cam.fov)
    const desiredCoverage = size.width < 640 ? 0.86 : size.width < 1024 ? 0.7 : 0.54
    const targetVisibleWidth = WORLD_WIDTH / desiredCoverage
    const targetVisibleHeight = targetVisibleWidth / aspect
    const computedZ = targetVisibleHeight / (2 * Math.tan(fovRad / 2))

    baseCameraZRef.current = THREE.MathUtils.clamp(computedZ, 11.2, 32)
    cam.position.set(0, 0, baseCameraZRef.current)
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return

    const dt = Math.min(delta, 0.05)
    const t = state.clock.getElapsedTime()
    const progress = THREE.MathUtils.clamp(scrollProgress.get(), 0, 1)
    const isMobileViewport = size.width < 768

    // 0.00 -> 0.12: despeje rápido de ContactShadows para que nunca se crucen con el zoom
    const shadowFade = 1 - THREE.MathUtils.clamp(progress / 0.12, 0, 1)

    // 0.00 -> 0.20: retorno suave de la rotación del mouse y levitación a 0
    const idleInfluence = 1 - THREE.MathUtils.clamp(progress / 0.2, 0, 1)
    const mx = reducedMotion ? 0 : mouseRef.current.x
    const my = reducedMotion ? 0 : mouseRef.current.y

    // En mobile (< md): flotación/inclinación ambiental viva + resorte táctil (swipe/tap) + micro-parallax gyro
    let touchRotY = 0
    let touchRotX = 0
    let ambientRotY = 0
    let ambientRotX = 0

    if (isMobileViewport && !reducedMotion) {
      ambientRotY = Math.sin(t * 0.78) * 0.22
      ambientRotX = Math.cos(t * 0.58) * 0.09

      const touch = touchRef?.current
      const spring = springStateRef.current
      const desiredX = touch ? touch.targetX + touch.gyroX : 0
      const desiredY = touch ? touch.targetY + touch.gyroY : 0

      // Física de resorte suave de regreso al centro
      const stiffness = 120
      const damping = 13
      spring.vx += ((desiredX - spring.x) * stiffness - spring.vx * damping) * dt
      spring.vy += ((desiredY - spring.y) * stiffness - spring.vy * damping) * dt
      spring.x += spring.vx * dt
      spring.y += spring.vy * dt

      touchRotY = spring.x * 0.56
      touchRotX = -spring.y * 0.24

      if (touch && touch.spark > 0.005) {
        touch.spark = THREE.MathUtils.lerp(touch.spark, 0, Math.min(dt * 5.5, 1))
      } else if (touch) {
        touch.spark = 0
      }
    }

    // Rotación 3D: desktop intacto (mouse), mobile enriquecido con inclinación viva + resorte táctil
    const targetRotY = (mx * 0.42 + ambientRotY + touchRotY) * idleInfluence
    const targetRotX = (-my * 0.2 + ambientRotX + touchRotX) * idleInfluence

    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, isMobileViewport ? 0.16 : 0.1)
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, isMobileViewport ? 0.16 : 0.1)

    // 0.05 -> 0.90: curva progresiva equilibrada (potencia 1.45) sincronizada con la apertura del portal
    const expandRaw = THREE.MathUtils.clamp((progress - 0.05) / 0.85, 0, 1)
    const expandCurve = Math.pow(expandRaw, 1.45)
    const centerAlign = THREE.MathUtils.clamp((progress - 0.02) / 0.2, 0, 1)

    const targetScale = reducedMotion ? 1 : 1 + expandCurve * 24
    const floatAmp = isMobileViewport ? 0.11 : 0.08
    const floatY = reducedMotion ? 0 : Math.sin(t * 1.15) * floatAmp * idleInfluence

    // Acercamiento progresivo de la cámara en Z en la misma curva equilibrada 1.45
    const baseZ = baseCameraZRef.current
    const targetCamZ = reducedMotion ? baseZ : THREE.MathUtils.lerp(baseZ, 4.8, expandCurve)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.22)

    // Proyección exacta del punto 44% vertical (+6% arriba del centro) en el plano Z=0 para alinear
    // milimétricamente el centro del hueco circular de la cerradura con circle(... at 50% 44%)
    const cam = camera as THREE.PerspectiveCamera
    const visibleHeightAtOrigin = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)
    const worldYAt44Percent = 0.06 * visibleHeightAtOrigin

    const targetPosX = reducedMotion ? 0 : -0.07 * targetScale * centerAlign
    const targetPosY =
      THREE.MathUtils.lerp(BASE_LOGO_Y, worldYAt44Percent - 0.02 * targetScale, centerAlign) +
      floatY

    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, 0.22))
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetPosX, 0.22)
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetPosY, 0.22)

    // Desvanecer ContactShadows por completo en 0.00 -> 0.12
    if (shadowGroupRef.current) {
      const shadowOpacity = 0.36 * shadowFade
      shadowGroupRef.current.visible = shadowFade > 0.01
      shadowGroupRef.current.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material) {
          const mat = obj.material as THREE.Material & { opacity?: number }
          if (typeof mat.opacity === "number") {
            mat.opacity = shadowOpacity
          }
        }
      })
    }

    // Pulso orgánico sutil de la luz esmeralda detrás de la cerradura + destello especular al toque táctil
    const sparkBoost = touchRef?.current?.spark ?? 0
    if (keyholeLightRef.current) {
      const pulse = reducedMotion ? 0 : Math.sin(t * 1.6) * 1.2
      keyholeLightRef.current.intensity = (8 + pulse + sparkBoost * 7.5) * Math.max(idleInfluence, 0.15)
    }
    if (specularFlashLightRef.current) {
      specularFlashLightRef.current.intensity = sparkBoost * 6.5 * idleInfluence
      specularFlashLightRef.current.position.x = (touchRef?.current?.targetX ?? 0) * 3.5
    }
  })

  return (
    <>
      <group ref={groupRef} position={[0, BASE_LOGO_Y, 0]}>
        <mesh geometry={geometry}>
          <MeshTransmissionMaterial
            background={whiteBg}
            map={gradientTexture}
            color="#ffffff"
            transmission={0.76}
            thickness={0.9}
            ior={1.48}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.04}
            chromaticAberration={0.03}
            attenuationDistance={2.8}
            attenuationColor="#4fd1c5"
            envMapIntensity={2.2}
            backside={true}
            backsideThickness={0.5}
            samples={6}
            resolution={512}
          />
        </mesh>

        {/* Luz esmeralda justo detrás del calado hueco de la cerradura */}
        <pointLight
          ref={keyholeLightRef}
          position={[0, -0.25, -1.2]}
          intensity={8}
          distance={5}
          color="#00E59B"
        />

        {/* Destello especular frontal breve al tocar/arrastrar el cristal en mobile */}
        <pointLight
          ref={specularFlashLightRef}
          position={[0, 1.4, 4.5]}
          intensity={0}
          distance={12}
          color="#ccfbf1"
        />
      </group>

      {/* Sombra 3D real proyectada en el plano del suelo (se desvanece al iniciar el zoom) */}
      <group ref={shadowGroupRef}>
        <ContactShadows
          position={[0, -1.45, 0]}
          opacity={0.36}
          scale={12}
          blur={2.4}
          far={4.5}
          resolution={512}
          color="#0B2545"
        />
      </group>
    </>
  )
}

export default function KWSLogo3DCanvas({
  mouseRef,
  touchRef,
  scrollProgress,
  reducedMotion,
  isVisible,
}: KWSLogo3DCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ fov: 28, near: 0.1, far: 100, position: [0, 0, 13.5] }}
      gl={{
        alpha: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.25,
      }}
      className="size-full"
    >
      {/* Iluminación de estudio para reflejos especulares filosos en los biseles */}
      <ambientLight intensity={1.3} color="#ffffff" />
      <directionalLight position={[6, 8, 10]} intensity={2.6} color="#ffffff" />
      <directionalLight position={[-6, 4, 8]} intensity={1.8} color="#d8f3ff" />

      <Environment resolution={256} frames={1}>
        {/* Panel superior principal */}
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#ffffff"
          position={[0, 7, 3]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[18, 4.5, 1]}
        />
        {/* Panel frontal fino para capturar filo blanco en biseles frontales */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffffff"
          position={[0, 3.2, 10]}
          rotation={[Math.PI / 8, 0, 0]}
          scale={[16, 2, 1]}
        />
        {/* Costado izquierdo (reflejos nítidos en la K al girar) */}
        <Lightformer
          form="rect"
          intensity={4.0}
          color="#eef8ff"
          position={[-9, 1.5, 4]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[10, 7, 1]}
        />
        {/* Costado derecho (reflejos nítidos en la S al girar) */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#ecfdf5"
          position={[9, 1.5, 4]}
          rotation={[0, -Math.PI / 2.4, 0]}
          scale={[10, 7, 1]}
        />
        {/* Retroiluminación blanca intensa detrás del cristal */}
        <Lightformer
          form="rect"
          intensity={5.0}
          color="#ffffff"
          position={[0, 0.5, -8]}
          rotation={[0, 0, 0]}
          scale={[18, 9, 1]}
        />
        {/* Rebote inferior del piso blanco */}
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#ffffff"
          position={[0, -7, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[20, 12, 1]}
        />
      </Environment>

      <KWSGlassRig
        mouseRef={mouseRef}
        touchRef={touchRef}
        scrollProgress={scrollProgress}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  )
}
