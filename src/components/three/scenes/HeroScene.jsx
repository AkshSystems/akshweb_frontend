import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

export default function HeroScene({ scrollProgress = 0 }) {
  const meshRef = useRef();
  const particlesRef = useRef();
  const groupRef = useRef();

  // Generate particles for a premium look - reduced for performance
  const particles = useMemo(() => {
    const count = 1000;
    const temp = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const distance = 2 + Math.random() * 2;
      
      temp[i * 3 + 0] = distance * Math.sin(phi) * Math.cos(theta);
      temp[i * 3 + 1] = distance * Math.sin(phi) * Math.sin(theta);
      temp[i * 3 + 2] = distance * Math.cos(phi);
    }
    return temp;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const { mouse } = state;

    if (groupRef.current) {
      // Mouse Parallax
      const targetRotationX = mouse.y * 0.15;
      const targetRotationY = mouse.x * 0.15;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotationY, 0.05);

      // Scroll Zoom-out Effect
      const targetZ = -(scrollProgress * 4); 
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }

    if (meshRef.current) {
      meshRef.current.rotation.y = time * 0.2;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = time * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} />
      <pointLight position={[-10, -10, -10]} color="#818cf8" intensity={1} />
      
      <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.2}>
        <Sphere ref={meshRef} args={[1, 32, 32]} scale={1.2}>
          <MeshDistortMaterial
            color="#4f46e5"
            speed={1.5}
            distort={0.4}
            radius={1}
            roughness={0.2}
            metalness={0.7}
          />
        </Sphere>
      </Float>

      <Points positions={particles} ref={particlesRef} stride={3} frustumCulled={true}>
        <PointMaterial
          transparent
          color="#818cf8"
          size={0.04}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>
    </group>
  );
}
