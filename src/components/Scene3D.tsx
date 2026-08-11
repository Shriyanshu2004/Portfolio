import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

function FloatingSphere() {
  const meshRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.15
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.22
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.18
  })
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.3, 64, 64]} />
      <meshStandardMaterial
        color="#7c3aed"
        roughness={0.1}
        metalness={0.9}
        emissive={new THREE.Color('#3b0764')}
        emissiveIntensity={0.5}
      />
    </mesh>
  )
}

function OrbitRing({ radius, tiltX, tiltZ, speed, color }: {
  radius: number; tiltX: number; tiltZ: number; speed: number; color: string
}) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.z = state.clock.elapsedTime * speed
  })
  return (
    <mesh ref={ref} rotation={[tiltX, 0, tiltZ]}>
      <torusGeometry args={[radius, 0.022, 16, 128]} />
      <meshStandardMaterial
        color={color}
        emissive={new THREE.Color(color)}
        emissiveIntensity={0.8}
        roughness={0.2}
        metalness={0.6}
      />
    </mesh>
  )
}

function StarField() {
  const ref = useRef<THREE.Points>(null)
  const { positions, colors } = useMemo(() => {
    const count = 1200
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#a78bfa'),
      new THREE.Color('#a3e635'),
      new THREE.Color('#f472b6'),
      new THREE.Color('#22d3ee'),
      new THREE.Color('#ffffff'),
    ]
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16
      const c = palette[Math.floor(Math.random() * palette.length)]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [])

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [positions, colors])

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.03
    ref.current.rotation.x = state.clock.elapsedTime * 0.015
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.022} vertexColors transparent opacity={0.75} sizeAttenuation />
    </points>
  )
}

export default function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={2.5} color="#7c3aed" />
      <pointLight position={[-5, -3, -3]} intensity={2} color="#a3e635" />
      <pointLight position={[2, -5, 3]} intensity={1.5} color="#f472b6" />
      <pointLight position={[-3, 3, -4]} intensity={1} color="#22d3ee" />

      <StarField />
      <FloatingSphere />
      <OrbitRing radius={2.1} tiltX={Math.PI / 3} tiltZ={0.2} speed={0.4} color="#a3e635" />
      <OrbitRing radius={2.6} tiltX={-Math.PI / 4} tiltZ={0.5} speed={-0.25} color="#f472b6" />
      <OrbitRing radius={3.1} tiltX={Math.PI / 6} tiltZ={-0.4} speed={0.18} color="#22d3ee" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.5}
      />
    </Canvas>
  )
}
