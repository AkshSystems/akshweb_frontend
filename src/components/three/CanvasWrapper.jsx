import { Canvas } from '@react-three/fiber';
import { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { Loader, PerformanceMonitor, AdaptiveDpr, AdaptiveEvents } from '@react-three/drei';

export function CanvasWrapper({ 
  children, 
  className = '', 
  cameraProps = { position: [0, 0, 5], fov: 75 },
  frameloop = "always",
  ...props 
}) {
  const [dpr, setDpr] = useState(1.5);
  const [inView, setInView] = useState(true);
  const containerRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1, rootMargin: '200px' }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`canvas-container relative w-full h-full ${className}`}>
      {inView && (
        <Canvas
          shadows
          dpr={dpr}
          camera={cameraProps}
          performance={{ min: 0.5 }}
          frameloop={frameloop}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
            preserveDrawingBuffer: false,
          }}
          {...props}
        >
          <PerformanceMonitor onIncline={() => setDpr(2)} onDecline={() => setDpr(1)} />
          <AdaptiveDpr pixelated />
          <AdaptiveEvents />
          <Suspense fallback={null}>
            {children}
          </Suspense>
        </Canvas>
      )}
      {!inView && <div className="canvas-placeholder w-full h-full bg-transparent" />}
      <Loader />
    </div>
  );
}

// Helper to lazy load scenes correctly for R3F
export const lazyScene = (importFn) => {
  return lazy(async () => {
    try {
      const module = await importFn();
      return module;
    } catch (error) {
      console.error('Error lazy loading 3D scene:', error);
      return { default: () => null };
    }
  });
};
