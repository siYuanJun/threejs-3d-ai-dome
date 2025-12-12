import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleState, HandInteraction, ShapeType } from '../types';
import { generateParticles } from '../utils/geometryUtils';

interface ParticleSystemProps {
  config: ParticleState;
  interaction: HandInteraction;
}

// Vertex Shader: handles position interpolation and coloring
const vertexShader = `
  uniform float uTime;
  uniform float uScale;
  uniform float uSpread;
  uniform float uPointSize;
  
  attribute vec3 targetPosition;
  attribute float randomOffset;
  
  varying vec3 vPosition;
  varying float vDistance;

  void main() {
    // Basic interpolation is done in JS for 'targetPosition' updates, 
    // but we add noise/spread here based on interaction
    
    vec3 pos = position; // This is the interpolated position passed from CPU
    
    // Breathing effect
    float breath = sin(uTime * 2.0 + randomOffset * 10.0) * 0.1;
    
    // Spread effect (explode/diffuse)
    vec3 spreadDir = normalize(pos);
    pos += spreadDir * uSpread * 5.0 * randomOffset;
    
    // Scale effect
    pos *= uScale + breath;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = uPointSize * (300.0 / -mvPosition.z);
    
    vPosition = pos;
    vDistance = length(pos);
  }
`;

// Fragment Shader: handles glowing dots
const fragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  
  varying float vDistance;

  void main() {
    // Circular particle
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;

    // Soft edge
    float alpha = (1.0 - r) * uOpacity;
    
    // Slight gradient based on distance from center for depth perception
    vec3 finalColor = uColor + (vDistance * 0.02);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const ParticleSystem: React.FC<ParticleSystemProps> = ({ config, interaction }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Current positions (buffer)
  const currentPositions = useRef<Float32Array>(new Float32Array(config.count * 3));
  
  // Target positions based on shape
  const targetData = useMemo(() => {
    return generateParticles(config.shape, config.count);
  }, [config.shape, config.count]);

  // Random offsets for noise
  const randomOffsets = useMemo(() => {
    const arr = new Float32Array(config.count);
    for(let i=0; i<config.count; i++) arr[i] = Math.random();
    return arr;
  }, [config.count]);

  useFrame((state) => {
    if (!pointsRef.current || !materialRef.current) return;

    const time = state.clock.getElapsedTime();
    
    // Update Uniforms
    materialRef.current.uniforms.uTime.value = time;
    
    // Smoothly interpolate scale and spread
    // If interaction is active (hands), use it. If not, use idle animation or default.
    const targetScale = interaction.active ? interaction.scale : 1.0 + Math.sin(time * 0.5) * 0.1;
    const targetSpread = interaction.active ? interaction.spread : 0.0; // Math.max(0, Math.sin(time) * 0.2);

    // Lerp values for smoothness
    materialRef.current.uniforms.uScale.value = THREE.MathUtils.lerp(
      materialRef.current.uniforms.uScale.value, 
      targetScale, 
      0.1
    );
    materialRef.current.uniforms.uSpread.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uSpread.value, 
        targetSpread, 
        0.1
    );
    materialRef.current.uniforms.uColor.value = new THREE.Color(config.color);
    materialRef.current.uniforms.uOpacity.value = 0.8;

    // CPU-side Shape Morphing
    // We linearly interpolate the 'position' attribute towards 'targetData'
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    
    // Speed of morphing
    const morphSpeed = 0.05; 

    for (let i = 0; i < config.count * 3; i++) {
        const diff = targetData[i] - positions[i];
        if (Math.abs(diff) > 0.001) {
            positions[i] += diff * morphSpeed;
        }
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Slowly rotate the whole system
    pointsRef.current.rotation.y = time * 0.1;
    if (config.shape === ShapeType.SATURN) {
        pointsRef.current.rotation.z = 0.3;
    } else {
        pointsRef.current.rotation.z = THREE.MathUtils.lerp(pointsRef.current.rotation.z, 0, 0.05);
    }
  });

  // Initial geometry setup
  useMemo(() => {
    // Fill current with random starting point (sphere) to explode from
    if (currentPositions.current.length !== config.count * 3) {
        currentPositions.current = new Float32Array(config.count * 3);
    }
    const temp = generateParticles(ShapeType.SPHERE, config.count);
    currentPositions.current.set(temp);
  }, [config.count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScale: { value: 1.0 },
    uSpread: { value: 0.0 },
    uColor: { value: new THREE.Color(config.color) },
    uPointSize: { value: 4.0 },
    uOpacity: { value: 0.8 }
  }), [config.color]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={config.count}
          array={currentPositions.current}
          itemSize={3}
          usage={THREE.DynamicDrawUsage}
        />
        <bufferAttribute
            attach="attributes-targetPosition" // Passed to shader if we did GPU morphing, kept for structure
            count={config.count}
            array={targetData}
            itemSize={3}
        />
        <bufferAttribute 
            attach="attributes-randomOffset"
            count={config.count}
            array={randomOffsets}
            itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
      />
    </points>
  );
};

export default ParticleSystem;