import { useRef, useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sphere, MeshDistortMaterial, Float, Stars } from '@react-three/drei'
import * as THREE from 'three'

// Priority → color mapping
const PRIORITY_COLORS = {
  low:      { color: '#06b6d4', emissive: '#0891b2', intensity: 0.4 },
  medium:   { color: '#7c3aed', emissive: '#5b21b6', intensity: 0.5 },
  high:     { color: '#f59e0b', emissive: '#d97706', intensity: 0.6 },
  critical: { color: '#ef4444', emissive: '#dc2626', intensity: 0.8 },
}

function TaskOrb({ task, index, total, onComplete }) {
  const meshRef = useRef()
  const ringRef = useRef()
  const colors = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium

  // Distribute orbs in a circular pattern
  const angle = (index / Math.max(total, 1)) * Math.PI * 2
  const radius = Math.min(2.5 + total * 0.1, 4)
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  const y = (Math.sin(index * 1.3) * 0.8)

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    meshRef.current.rotation.x = t * 0.2
    meshRef.current.rotation.z = t * 0.15
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.5
      ringRef.current.rotation.x = Math.sin(t * 0.3) * 0.3
    }
  })

  const opacity = task.completed ? 0.25 : 1

  return (
    <Float speed={1.5 + index * 0.1} rotationIntensity={0.2} floatIntensity={0.5}>
      <group position={[x, y, z]}>
        <mesh
          ref={meshRef}
          onClick={() => !task.completed && onComplete(task.id)}
          onPointerOver={() => document.body.style.cursor = task.completed ? 'default' : 'pointer'}
          onPointerOut={() => document.body.style.cursor = 'default'}
        >
          <sphereGeometry args={[0.32, 32, 32]} />
          <MeshDistortMaterial
            color={colors.color}
            emissive={colors.emissive}
            emissiveIntensity={task.completed ? 0.1 : colors.intensity}
            roughness={0.1}
            metalness={0.6}
            distort={task.completed ? 0 : 0.3}
            speed={2}
            transparent
            opacity={opacity}
          />
        </mesh>

        {/* Orbit ring for high/critical priority */}
        {!task.completed && (task.priority === 'high' || task.priority === 'critical') && (
          <mesh ref={ringRef}>
            <torusGeometry args={[0.5, 0.015, 8, 64]} />
            <meshStandardMaterial
              color={colors.color}
              emissive={colors.color}
              emissiveIntensity={0.8}
              transparent
              opacity={0.6}
            />
          </mesh>
        )}

        {/* Completion checkmark glow */}
        {task.completed && (
          <mesh>
            <sphereGeometry args={[0.38, 16, 16]} />
            <meshStandardMaterial
              color="#10b981"
              transparent
              opacity={0.15}
              wireframe
            />
          </mesh>
        )}
      </group>
    </Float>
  )
}

function ParticleField() {
  const pointsRef = useRef()
  const count = 200

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 20
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    return arr
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#7c3aed" transparent opacity={0.5} sizeAttenuation />
    </points>
  )
}

function CentralCore({ totalPoints }) {
  const meshRef = useRef()
  const scale = Math.min(0.3 + totalPoints / 10000, 0.8)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.2
    }
  })

  return (
    <Float speed={0.5} floatIntensity={0.2}>
      <mesh ref={meshRef} scale={scale}>
        <icosahedronGeometry args={[1, 1]} />
        <MeshDistortMaterial
          color="#7c3aed"
          emissive="#4c1d95"
          emissiveIntensity={0.8}
          roughness={0.0}
          metalness={0.9}
          distort={0.2}
          speed={1}
          wireframe={false}
        />
      </mesh>
    </Float>
  )
}

export default function Scene3D({ tasks, totalPoints, onCompleteTask }) {
  const pendingTasks = tasks.filter(t => !t.completed).slice(0, 12)
  const completedTasks = tasks.filter(t => t.completed).slice(0, 6)
  const displayTasks = [...pendingTasks, ...completedTasks]

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
      <Canvas
        camera={{ position: [0, 1, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#7c3aed" />
        <pointLight position={[-5, -5, 5]} intensity={1.0} color="#06b6d4" />
        <pointLight position={[0, 5, -5]} intensity={0.8} color="#f59e0b" />

        <Stars radius={30} depth={30} count={800} factor={2} fade speed={0.5} />
        <ParticleField />
        <CentralCore totalPoints={totalPoints} />

        {displayTasks.map((task, i) => (
          <TaskOrb
            key={task.id}
            task={task}
            index={i}
            total={displayTasks.length}
            onComplete={onCompleteTask}
          />
        ))}

        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={4}
          maxDistance={14}
          autoRotate
          autoRotateSpeed={0.5}
          makeDefault
        />
      </Canvas>
    </div>
  )
}