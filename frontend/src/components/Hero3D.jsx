import React, { useRef, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Image } from '@react-three/drei';

function ParallaxImage() {
  const { viewport } = useThree();
  const ref = useRef();

  useFrame((state) => {
    // Calculate mouse offset
    const mouseX = state.pointer.x;
    const mouseY = state.pointer.y;
    
    if (ref.current) {
      // Parallax movement based on mouse
      // Move image slightly to follow mouse
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, mouseX * 0.2, 0.05);
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, mouseY * 0.2, 0.05);
      
      // Subtle 3D rotation
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -mouseY * 0.02, 0.05);
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, mouseX * 0.02, 0.05);
    }
  });

  return (
    <Image 
      ref={ref} 
      url="/images/bouncing_veggies_bowl.png" 
      // Scale slightly larger than viewport so panning doesn't reveal edges
      scale={[viewport.width * 1.1, viewport.height * 1.1]} 
      // Image component handles object-fit logic natively in WebGL so no stretching occurs!
    />
  );
}

export default function Hero3D() {
  return (
    <div id="hero3d-container" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '110vh', zIndex: -1, pointerEvents: 'none' }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5], fov: 45 }}>
        <color attach="background" args={['#F8F6F2']} />
        <Suspense fallback={null}>
          <ParallaxImage />
        </Suspense>
      </Canvas>
    </div>
  );
}
