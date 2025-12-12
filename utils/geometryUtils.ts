import * as THREE from 'three';
import { ShapeType } from '../types';

export const generateParticles = (type: ShapeType, count: number): Float32Array => {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let x = 0, y = 0, z = 0;

    switch (type) {
      case ShapeType.HEART: {
        // Heart shape parametric equation
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;
        // Base sphere distribution then morphed
        const r = 10; 
        // 2D Heart extrusion-ish
        const t = Math.random() * Math.PI * 2;
        // x = 16sin^3(t)
        // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
        // z = depth
        x = 16 * Math.pow(Math.sin(t), 3);
        y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        z = (Math.random() - 0.5) * 10;
        
        // Randomize slightly to fill volume
        x *= 0.5; y *= 0.5; z *= 0.5;
        const noise = 0.5;
        x += (Math.random() - 0.5) * noise;
        y += (Math.random() - 0.5) * noise;
        z += (Math.random() - 0.5) * noise;
        break;
      }

      case ShapeType.SATURN: {
        const isRing = Math.random() > 0.4; // 60% ring, 40% planet
        if (isRing) {
          const innerRadius = 8;
          const outerRadius = 14;
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.sqrt(Math.random()) * (outerRadius - innerRadius) + innerRadius;
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
          y = (Math.random() - 0.5) * 0.5; // Flat ring
          
          // Tilt the ring
          const tilt = Math.PI / 6;
          const yNew = y * Math.cos(tilt) - z * Math.sin(tilt);
          const zNew = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = yNew;
          z = zNew;
        } else {
          // Planet
          const radius = 6;
          const u = Math.random();
          const v = Math.random();
          const theta = 2 * Math.PI * u;
          const phi = Math.acos(2 * v - 1);
          x = radius * Math.sin(phi) * Math.cos(theta);
          y = radius * Math.sin(phi) * Math.sin(theta);
          z = radius * Math.cos(phi);
        }
        break;
      }

      case ShapeType.FLOWER: {
        // Rose curve in 3D
        const k = 4; // petals
        const theta = Math.random() * Math.PI * 2;
        const r = Math.cos(k * theta) * 10;
        const phi = (Math.random() - 0.5) * Math.PI; // curving petals up/down
        
        const dist = Math.abs(r) + Math.random() * 2;
        x = dist * Math.cos(theta);
        z = dist * Math.sin(theta);
        y = (dist * dist) / 20 * (Math.random() > 0.5 ? 1 : 0.2); // Cup shape
        break;
      }

      case ShapeType.BUDDHA: {
        // Approximating a sitting Zen figure using metaballs concept/stacked spheres
        const r = Math.random();
        if (r < 0.3) {
          // Head
          const rad = 2.5;
          const u = Math.random(); const v = Math.random();
          const theta = 2 * Math.PI * u; const phi = Math.acos(2 * v - 1);
          x = rad * Math.sin(phi) * Math.cos(theta);
          y = rad * Math.sin(phi) * Math.sin(theta) + 6; // Lift head
          z = rad * Math.cos(phi);
        } else if (r < 0.7) {
          // Body (Ellipsoid)
          const radX = 4; const radY = 5; const radZ = 3.5;
          const u = Math.random(); const v = Math.random();
          const theta = 2 * Math.PI * u; const phi = Math.acos(2 * v - 1);
          x = radX * Math.sin(phi) * Math.cos(theta);
          y = radY * Math.sin(phi) * Math.sin(theta); // Center body
          z = radZ * Math.cos(phi);
        } else {
           // Legs (Lotus base - Torus-ish)
           const angle = Math.random() * Math.PI * 2;
           const radMajor = 5;
           const radMinor = 2;
           x = (radMajor + radMinor * Math.cos(Math.random() * Math.PI * 2)) * Math.cos(angle);
           z = (radMajor + radMinor * Math.cos(Math.random() * Math.PI * 2)) * Math.sin(angle);
           y = radMinor * Math.sin(Math.random() * Math.PI * 2) - 4;
        }
        break;
      }

      case ShapeType.FIREWORKS: {
        // Explosion from center
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const radius = Math.random() * 15; // Volume
        x = radius * Math.sin(phi) * Math.cos(theta);
        y = radius * Math.sin(phi) * Math.sin(theta);
        z = radius * Math.cos(phi);
        break;
      }

      default: { // Sphere
        const radius = 10;
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        x = radius * Math.sin(phi) * Math.cos(theta);
        y = radius * Math.sin(phi) * Math.sin(theta);
        z = radius * Math.cos(phi);
      }
    }

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }

  return positions;
};