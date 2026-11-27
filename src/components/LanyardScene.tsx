import { Component, memo, ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, extend, Object3DNode, ThreeEvent, useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RapierRigidBody,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier'
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import LanyardFallback from './LanyardFallback'

extend({ MeshLineGeometry, MeshLineMaterial })

declare module '@react-three/fiber' {
  interface ThreeElements {
    meshLineGeometry: Object3DNode<MeshLineGeometry, typeof MeshLineGeometry>
    meshLineMaterial: Object3DNode<MeshLineMaterial, typeof MeshLineMaterial>
  }
}

const PROFILE_PHOTO_PATH = '/profile.jpg'

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error: Error) {
    console.error('[LanyardScene] 3D Canvas error, falling back to static badge:', error)
  }
  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

class PhotoErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error: Error) {
    console.error(
      `[LanyardScene] Failed to load profile photo at "${PROFILE_PHOTO_PATH}":`,
      error
    )
  }
  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

/**
 * Rounded rectangle ShapeGeometry with normalized [0..1] UVs so textures
 * crop cleanly with cover-style repeat/offset math.
 */
function useRoundedPlaneGeometry(width: number, height: number, radius: number) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape()
    const x = -width / 2
    const y = -height / 2
    shape.moveTo(x + radius, y)
    shape.lineTo(x + width - radius, y)
    shape.quadraticCurveTo(x + width, y, x + width, y + radius)
    shape.lineTo(x + width, y + height - radius)
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    shape.lineTo(x + radius, y + height)
    shape.quadraticCurveTo(x, y + height, x, y + height - radius)
    shape.lineTo(x, y + radius)
    shape.quadraticCurveTo(x, y, x + radius, y)

    const geom = new THREE.ShapeGeometry(shape, 16)
    const pos = geom.attributes.position
    const uvs = new Float32Array(pos.count * 2)
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + width / 2) / width
      uvs[i * 2 + 1] = (pos.getY(i) + height / 2) / height
    }
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    return geom
  }, [width, height, radius])

  useEffect(() => () => geo.dispose(), [geo])
  return geo
}

/**
 * Fallback monogram texture rendered if /profile.jpg fails to load.
 */
function useFallbackPhotoTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')!
    const grad = ctx.createLinearGradient(0, 0, 512, 512)
    grad.addColorStop(0, '#0a2240')
    grad.addColorStop(1, '#061224')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 512)

    ctx.fillStyle = '#00d4ff'
    ctx.font = '700 180px "Space Grotesk", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('AF', 256, 260)

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

/**
 * Photo mesh loaded via drei's useTexture with SRGBColorSpace and cover-style UV cropping
 * biased slightly upward so the face remains centered.
 */
const ProfilePhotoPlane = ({
  geometry,
  planeAspect,
}: {
  geometry: THREE.BufferGeometry
  planeAspect: number
}) => {
  const rawTexture = useTexture(PROFILE_PHOTO_PATH)

  const photoTexture = useMemo(() => {
    const tex = rawTexture.clone()
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    tex.wrapS = THREE.ClampToEdgeWrapping
    tex.wrapT = THREE.ClampToEdgeWrapping

    const img = rawTexture.image as { width?: number; height?: number } | undefined
    if (img?.width && img?.height) {
      const imgAspect = img.width / img.height
      if (imgAspect > planeAspect) {
        const rx = planeAspect / imgAspect
        tex.repeat.set(rx, 1)
        tex.offset.set((1 - rx) / 2, 0)
      } else {
        const ry = imgAspect / planeAspect
        tex.repeat.set(1, ry)
        // Keep upper-center face framed cleanly inside the portrait window
        tex.offset.set(0, (1 - ry) * 0.65)
      }
    }

    tex.needsUpdate = true
    return tex
  }, [rawTexture, planeAspect])

  useEffect(() => () => photoTexture.dispose(), [photoTexture])

  return (
    <mesh position={[0, 0.34, 0.06]} geometry={geometry}>
      <meshPhysicalMaterial
        map={photoTexture}
        clearcoat={0.75}
        clearcoatRoughness={0.14}
        roughness={0.28}
        metalness={0.04}
      />
    </mesh>
  )
}

const FallbackPhotoPlane = ({ geometry }: { geometry: THREE.BufferGeometry }) => {
  const fallbackTex = useFallbackPhotoTexture()
  return (
    <mesh position={[0, 0.34, 0.06]} geometry={geometry}>
      <meshStandardMaterial map={fallbackTex} roughness={0.3} />
    </mesh>
  )
}

/**
 * Card backdrop CanvasTexture containing the dark cloud grid, badge typography
 * ("Abdelrahman", "Backend & Cloud Engineer"), and frame border around the photo window.
 */
function useBadgeBaseTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 1080
    const ctx = canvas.getContext('2d')!

    const bg = ctx.createLinearGradient(0, 0, 768, 1080)
    bg.addColorStop(0, '#0c1730')
    bg.addColorStop(0.55, '#070d1d')
    bg.addColorStop(1, '#040711')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 768, 1080)

    // Subtle grid
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.08)'
    ctx.lineWidth = 1.5
    for (let x = 0; x <= 768; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 1080)
      ctx.stroke()
    }
    for (let y = 0; y <= 1080; y += 48) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(768, y)
      ctx.stroke()
    }

    // Header bar & pass label
    const bar = ctx.createLinearGradient(64, 0, 704, 0)
    bar.addColorStop(0, '#0ea5e9')
    bar.addColorStop(0.5, '#00d4ff')
    bar.addColorStop(1, '#38bdf8')
    ctx.fillStyle = bar
    ctx.fillRect(64, 58, 640, 4)

    ctx.fillStyle = '#38bdf8'
    ctx.font = '600 21px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText('CLOUD INFRASTRUCTURE // PASS', 384, 102)

    // Glowing portrait frame outline around the 3D photo plane
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.78)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.roundRect(122, 134, 524, 540, 32)
    ctx.stroke()

    // Name & Title
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 62px "Space Grotesk", sans-serif'
    ctx.fillText('Abdelrahman', 384, 768)

    ctx.fillStyle = '#38bdf8'
    ctx.font = '500 30px "JetBrains Mono", monospace'
    ctx.fillText('Backend & Cloud Engineer', 384, 824)

    // Divider & metadata
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.fillRect(72, 912, 624, 2)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 22px "JetBrains Mono", monospace'
    ctx.textAlign = 'left'
    ctx.fillText('NODE // TS // AWS', 72, 976)

    ctx.fillStyle = '#34d399'
    ctx.textAlign = 'right'
    ctx.fillText('● ACTIVE', 696, 976)

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    return tex
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function useStrapTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#0a1428'
    ctx.fillRect(0, 0, 512, 128)
    ctx.fillStyle = '#00d4ff'
    ctx.fillRect(0, 10, 512, 8)
    ctx.fillRect(0, 110, 512, 8)

    ctx.fillStyle = '#e0f2fe'
    ctx.font = '600 28px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ABDELRAHMAN  //  CLOUD  //', 256, 64)

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function useRoundedCardGeometry(width: number, height: number, depth: number, radius: number) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape()
    const x = -width / 2
    const y = -height / 2
    shape.moveTo(x + radius, y)
    shape.lineTo(x + width - radius, y)
    shape.quadraticCurveTo(x + width, y, x + width, y + radius)
    shape.lineTo(x + width, y + height - radius)
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    shape.lineTo(x + radius, y + height)
    shape.quadraticCurveTo(x, y + height, x, y + height - radius)
    shape.lineTo(x, y + radius)
    shape.quadraticCurveTo(x, y, x + radius, y)

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 16,
    })
    extrude.center()
    return extrude
  }, [width, height, depth, radius])

  useEffect(() => () => geo.dispose(), [geo])
  return geo
}

/**
 * Single-drop physics lanyard band. Only mounted once the preloader signals done,
 * spawning the badge above the top viewport edge so Rapier gravity drops it once,
 * swings organically, and settles.
 */
const Band = () => {
  const bandRef = useRef<THREE.Mesh>(null)
  const fixedRef = useRef<RapierRigidBody>(null!)
  const j1Ref = useRef<RapierRigidBody>(null!)
  const j2Ref = useRef<RapierRigidBody>(null!)
  const j3Ref = useRef<RapierRigidBody>(null!)
  const cardRef = useRef<RapierRigidBody>(null!)
  const holoMatRef = useRef<THREE.ShaderMaterial>(null)
  const bandInitialized = useRef(false)

  const [dragged, setDragged] = useState<THREE.Vector3 | false>(false)
  const [hovered, setHovered] = useState(false)

  const vec = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])
  const ang = useMemo(() => new THREE.Vector3(), [])
  const euler = useMemo(() => new THREE.Euler(), [])
  const quat = useMemo(() => new THREE.Quaternion(), [])
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
    []
  )

  const baseTexture = useBadgeBaseTexture()
  const strapTexture = useStrapTexture()
  const cardGeometry = useRoundedCardGeometry(1.9, 2.68, 0.055, 0.14)
  const photoPlaneGeo = useRoundedPlaneGeometry(1.18, 1.24, 0.09)

  const holoUniforms = useMemo(
    () => ({
      uTilt: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
    }),
    []
  )

  useRopeJoint(fixedRef, j1Ref, [[0, 0, 0], [0, 0, 0], 0.68])
  useRopeJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], 0.68])
  useRopeJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], 0.68])
  useSphericalJoint(j3Ref, cardRef, [[0, 0, 0], [0, 1.45, 0]])

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab'
      return () => {
        document.body.style.cursor = 'auto'
      }
    }
  }, [hovered, dragged])

  useFrame((state, delta) => {
    if (dragged && cardRef.current) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
      dir.copy(vec).sub(state.camera.position).normalize()
      vec.add(dir.multiplyScalar(state.camera.position.length()))
      ;[cardRef, j1Ref, j2Ref, j3Ref, fixedRef].forEach((r) => r.current?.wakeUp())
      cardRef.current.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      })
    }

    if (fixedRef.current && j1Ref.current && j2Ref.current && j3Ref.current && bandRef.current) {
      curve.points[0].copy(j3Ref.current.translation())
      curve.points[1].copy(j2Ref.current.translation())
      curve.points[2].copy(j1Ref.current.translation())
      curve.points[3].copy(fixedRef.current.translation())

      const geom = bandRef.current.geometry as MeshLineGeometry
      geom.setPoints(curve.getPoints(32))
      if (!bandInitialized.current) {
        bandInitialized.current = true
        bandRef.current.visible = true
      }

      if (cardRef.current) {
        const r = cardRef.current.rotation()
        quat.set(r.x, r.y, r.z, r.w)
        euler.setFromQuaternion(quat)

        if (holoMatRef.current) {
          holoMatRef.current.uniforms.uTilt.value.set(euler.y, euler.x)
          holoMatRef.current.uniforms.uTime.value += delta
        }

        const av = cardRef.current.angvel()
        ang.set(av.x, av.y, av.z)
        cardRef.current.setAngvel(
          { x: ang.x, y: ang.y - euler.y * 0.16, z: ang.z },
          true
        )
      }
    }
  })

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    ;(e.target as HTMLElement)?.setPointerCapture?.(e.pointerId)
    if (!cardRef.current) return
    const t = cardRef.current.translation()
    setDragged(new THREE.Vector3().copy(e.point).sub(vec.set(t.x, t.y, t.z)))
  }

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    ;(e.target as HTMLElement)?.releasePointerCapture?.(e.pointerId)
    setDragged(false)
  }

  return (
    <>
      {/* Fixed anchor sits above the top edge of the camera frustum; card spawns above viewport and drops once */}
      <group position={[0, 3.85, 0]}>
        <RigidBody ref={fixedRef} type="fixed" angularDamping={2} linearDamping={2} />
        <RigidBody ref={j1Ref} position={[0.14, 0.08, 0]} angularDamping={2} linearDamping={2}>
          <BallCollider args={[0.08]} />
        </RigidBody>
        <RigidBody ref={j2Ref} position={[0.28, 0.16, 0]} angularDamping={2} linearDamping={2}>
          <BallCollider args={[0.08]} />
        </RigidBody>
        <RigidBody ref={j3Ref} position={[0.42, 0.24, 0]} angularDamping={2} linearDamping={2}>
          <BallCollider args={[0.08]} />
        </RigidBody>

        <RigidBody
          ref={cardRef}
          position={[0.62, 0.45, 0.18]}
          rotation={[0.08, -0.18, -0.12]}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
          angularDamping={1.85}
          linearDamping={1.4}
          colliders={false}
        >
          <CuboidCollider args={[0.95, 1.34, 0.06]} />

          <group
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          >
            {/* Rounded badge chassis */}
            <mesh geometry={cardGeometry}>
              <meshPhysicalMaterial
                color="#0b152c"
                metalness={0.35}
                roughness={0.28}
                clearcoat={0.9}
                clearcoatRoughness={0.14}
              />
            </mesh>

            {/* Front card base UI */}
            <mesh position={[0, 0, 0.056]}>
              <planeGeometry args={[1.76, 2.52]} />
              <meshPhysicalMaterial
                map={baseTexture}
                clearcoat={1}
                clearcoatRoughness={0.12}
                roughness={0.24}
                metalness={0.08}
                iridescence={0.6}
                iridescenceIOR={1.35}
              />
            </mesh>

            {/* Centered portrait photo loaded with useTexture('/profile.jpg') + fallback */}
            <PhotoErrorBoundary fallback={<FallbackPhotoPlane geometry={photoPlaneGeo} />}>
              <Suspense fallback={<FallbackPhotoPlane geometry={photoPlaneGeo} />}>
                <ProfilePhotoPlane geometry={photoPlaneGeo} planeAspect={1.18 / 1.24} />
              </Suspense>
            </PhotoErrorBoundary>

            {/* Tilt-reactive holographic foil overlay */}
            <mesh position={[0, 0, 0.063]}>
              <planeGeometry args={[1.76, 2.52]} />
              <shaderMaterial
                ref={holoMatRef}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                uniforms={holoUniforms}
                vertexShader={`
                  varying vec2 vUv;
                  void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                  }
                `}
                fragmentShader={`
                  uniform vec2 uTilt;
                  uniform float uTime;
                  varying vec2 vUv;
                  void main() {
                    float angle = (vUv.x * 1.4 + vUv.y * 0.9) + uTilt.x * 1.8 - uTilt.y * 1.4;
                    float band = smoothstep(0.35, 0.5, fract(angle + uTime * 0.08)) *
                                 (1.0 - smoothstep(0.5, 0.65, fract(angle + uTime * 0.08)));
                    vec3 holo = mix(vec3(0.0, 0.83, 1.0), vec3(0.45, 0.72, 1.0), sin(angle * 4.0) * 0.5 + 0.5);
                    float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
                    gl_FragColor = vec4(holo, band * 0.24 * edge);
                  }
                `}
              />
            </mesh>

            {/* Brushed metal clip & ring assembly */}
            <group position={[0, 1.38, 0]}>
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[0.42, 0.2, 0.14]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.2, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.09, 0.022, 12, 24]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.18} />
              </mesh>
            </group>
          </group>
        </RigidBody>
      </group>

      {/* MeshLine strap (hidden until first physics frame updates curve points) */}
      <mesh ref={bandRef} visible={false}>
        <meshLineGeometry />
        <meshLineMaterial
          color="#ffffff"
          lineWidth={0.34}
          resolution={new THREE.Vector2(1000, 1000)}
          useMap={1}
          map={strapTexture}
          repeat={new THREE.Vector2(-3, 1)}
        />
      </mesh>
    </>
  )
}

/**
 * Persistent 3D Canvas wrapper: mounts once and stays mounted.
 * Waits for `ready` (preloader done) before mounting the badge once so it drops exactly once.
 */
const LanyardScene = memo(({ ready }: { ready: boolean }) => {
  const [hasDropped, setHasDropped] = useState(false)

  useEffect(() => {
    useTexture.preload(PROFILE_PHOTO_PATH)
  }, [])

  useEffect(() => {
    if (ready && !hasDropped) {
      setHasDropped(true)
    }
  }, [ready, hasDropped])

  return (
    <CanvasErrorBoundary fallback={<LanyardFallback />}>
      <div className="relative h-[460px] sm:h-[520px] w-full select-none touch-none">
        <Canvas
          camera={{ position: [0, 0.3, 9.2], fov: 28 }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={1.35} />
          <directionalLight position={[4, 6, 5]} intensity={2.4} color="#e0f2fe" />
          <pointLight position={[-4, 1, 4]} intensity={2.2} color="#00d4ff" />
          <pointLight position={[3, -3, 3]} intensity={1.2} color="#0ea5e9" />

          <Physics gravity={[0, -24, 0]} timeStep={1 / 60}>
            {hasDropped && <Band />}
          </Physics>
        </Canvas>

        {hasDropped && (
          <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-cyan-400/20 bg-[#040711]/80 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan-300/80 backdrop-blur-md">
            Drag &amp; Swing Badge
          </p>
        )}
      </div>
    </CanvasErrorBoundary>
  )
})

LanyardScene.displayName = 'LanyardScene'

export default LanyardScene
