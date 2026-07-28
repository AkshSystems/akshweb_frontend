import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox, useCursor, Text } from '@react-three/drei';
import * as THREE from 'three';

function TestimonialCard({ item, index, total, rotationRef, onSelect }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  // Static calculations
  const angle = (index / total) * Math.PI * 2;
  const radius = 5;

  useFrame(() => {
    if (!meshRef.current) return;
    
    const currentAngle = angle + rotationRef.current;
    const x = Math.cos(currentAngle) * radius;
    const z = Math.sin(currentAngle) * radius;
    
    meshRef.current.position.set(x, 0, z);
    meshRef.current.lookAt(0, 0, 0);

    const distanceFactor = Math.abs(z - radius) / (radius * 2); 
    const targetScale = hovered ? 1.15 : (1.1 - distanceFactor * 0.4);
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  return (
    <group>
      <RoundedBox
        ref={meshRef}
        args={[3, 4, 0.1]}
        radius={0.1}
        smoothness={2}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onSelect(item)}
      >
        <meshStandardMaterial 
          color="#111118" 
          metalness={0.7} 
          roughness={0.1}
          transparent={true}
          opacity={0.85}
        />
        
        {/* Rating Stars - Performant Text */}
        <Text
          position={[0, 1.4, 0.06]}
          fontSize={0.3}
          color="#fbbf24"
          textAlign="center"
        >
          {"★".repeat(item.rating || 5)}
        </Text>
 
        {/* Testimonial Text */}
        <Text
          position={[0, 0, 0.06]}
          fontSize={0.16}
          maxWidth={2.4}
          lineHeight={1.4}
          textAlign="center"
          color="#ffffff"
        >
          {`"${item.content?.length > 100 ? item.content.slice(0, 100) + '...' : item.content}"`}
        </Text>
 
        {/* User Info */}
        <Text
          position={[0, -1.2, 0.06]}
          fontSize={0.2}
          maxWidth={2.4}
          textAlign="center"
          fontWeight="bold"
          color="#FF2D2D"
        >
          {item.name}
        </Text>
        <Text
          position={[0, -1.5, 0.06]}
          fontSize={0.13}
          maxWidth={2.4}
          textAlign="center"
          color="#8B8BA0"
        >
          {item.role} {item.company && `· ${item.company}`}
        </Text>
      </RoundedBox>
    </group>
  );
}
 
export default function TestimonialsScene({ items = [] }) {
  const rotationRef = useRef(0);
  const isManualRef = useRef(false);
 
  useFrame((_, delta) => {
    if (!isManualRef.current) {
      rotationRef.current += delta * 0.15; 
    }
  });
 
  return (
    <group 
      onPointerDown={() => { isManualRef.current = true; }}
      onPointerUp={() => { isManualRef.current = false; }}
    >
      <ambientLight intensity={0.8} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color="#FF2D2D" />
 
      {items.map((item, i) => (
        <TestimonialCard 
          key={item._id} 
          item={item} 
          index={i} 
          total={items.length} 
          rotationRef={rotationRef}
          onSelect={(it) => console.log('Selected:', it.name)}
        />
      ))}
 
      {/* Simplified Floor */}
      <mesh position={[0, -3.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0A0A0F" opacity={0.2} transparent />
      </mesh>
    </group>
  );
}
