import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox, useCursor, Text } from '@react-three/drei';
import * as THREE from 'three';

const SERVICES = [
  { title: "Custom Software", desc: "Tailored solutions for your business needs.", color: "#6366f1" },
  { title: "App Development", desc: "Native and cross-platform mobile apps.", color: "#10b981" },
  { title: "Cloud Services", desc: "Scalable infrastructure and migrations.", color: "#3b82f6" },
  { title: "AI & ML", desc: "Smart automation and data insights.", color: "#8b5cf6" },
  { title: "Cyber Security", desc: "Protecting your digital assets.", color: "#f43f5e" },
];

function ServiceCard({ service, index, total, scrollProgress, onSelect }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  // Calculate position in orbit
  const angle = (index / total) * Math.PI * 2;
  const radius = 4;

  useFrame(() => {
    // Rotation logic based on global scroll
    const currentAngle = angle + (scrollProgress * Math.PI * 3);
    const x = Math.cos(currentAngle) * radius;
    const z = Math.sin(currentAngle) * radius;
    
    meshRef.current.position.set(x, 0, z);
    meshRef.current.lookAt(0, 0, 0);

    // Hover effect scale
    const targetScale = hovered ? 1.15 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  return (
    <group>
      <RoundedBox
        ref={meshRef}
        args={[2, 2.8, 0.1]}
        radius={0.05}
        smoothness={2}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onSelect(service)}
      >
        <meshStandardMaterial 
          color={service.color} 
          metalness={0.4} 
          roughness={0.3}
          emissive={service.color}
          emissiveIntensity={hovered ? 0.4 : 0.05}
        />
        
        {/* Performant Text using Drei Text (MSDF) */}
        <Text
          position={[0, 0.6, 0.06]}
          fontSize={0.2}
          maxWidth={1.6}
          textAlign="center"
          fontWeight="bold"
        >
          {service.title}
        </Text>
        <Text
          position={[0, -0.2, 0.06]}
          fontSize={0.12}
          maxWidth={1.6}
          textAlign="center"
          opacity={0.8}
        >
          {service.desc}
        </Text>
      </RoundedBox>
    </group>
  );
}

export default function ServicesScene({ scrollProgress = 0 }) {
  const [selected, setSelected] = useState(null);

  return (
    <group>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={1} />
      
      {SERVICES.map((service, i) => (
        <ServiceCard 
          key={service.title} 
          index={i} 
          total={SERVICES.length} 
          service={service} 
          scrollProgress={scrollProgress}
          onSelect={setSelected}
        />
      ))}

      {/* Simplified Floor Shadow */}
      <mesh position={[0, -2.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6, 32]} />
        <meshStandardMaterial color="#0f172a" opacity={0.15} transparent />
      </mesh>
    </group>
  );
}
