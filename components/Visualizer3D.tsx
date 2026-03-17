import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, MeshDistortMaterial, Environment, Float, Stars, Sparkles, Instance, Instances, Line, Sphere, Trail, TorusKnot } from '@react-three/drei';
import * as THREE from 'three';
import { VisualStyle3D } from '../types';
import { audioAnalyzer } from '../services/audioService';

// Helper to safely get data
const getSafeData = (data: Uint8Array, index: number) => {
    return data[index] || 0;
};

// --- Base Sculpture Components ---

const CrystalSculpture = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!meshRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const volume = audioAnalyzer.getAverageVolume();
    const normVol = volume / 255;
    const scale = 1 + normVol * 1.5;
    meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
    const bass = getSafeData(data, 5);
    meshRef.current.rotation.y += 0.005 + (bass / 10000);
    meshRef.current.rotation.z += 0.002;
    const material = meshRef.current.material as THREE.MeshPhysicalMaterial;
    if (material) {
        const mid = getSafeData(data, 30);
        const hue = (state.clock.elapsedTime * 0.1) % 1;
        material.color.setHSL(hue, 0.6, 0.5 + (mid/512));
        material.emissiveIntensity = normVol * 2;
    }
  });
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshPhysicalMaterial thickness={2.0} roughness={0.1} clearcoat={1} transmission={0.9} ior={1.5} color="#a5f3fc" emissive="#22d3ee" emissiveIntensity={0.2} />
      </mesh>
    </Float>
  );
};

const LiquidMetalSculpture = () => {
  const materialRef = useRef<any>(null);
  useFrame(() => {
    if (!materialRef.current) return;
    const volume = audioAnalyzer.getAverageVolume();
    const normVol = volume / 255;
    materialRef.current.distort = 0.3 + normVol * 0.8;
    materialRef.current.speed = 2 + normVol * 5;
  });
  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh>
        <sphereGeometry args={[1.8, 64, 64]} />
        <MeshDistortMaterial ref={materialRef} color="#a855f7" envMapIntensity={1} clearcoat={1} metalness={0.9} roughness={0.2} />
      </mesh>
    </Float>
  );
};

const HelixSculpture = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!meshRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const low = getSafeData(data, 10);
    meshRef.current.rotation.x += 0.01 + (low / 5000);
    meshRef.current.rotation.y += 0.015;
    const scale = 1 + (low / 255) * 0.5;
    meshRef.current.scale.setScalar(scale);
  });
  return (
    <Float speed={3}>
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1.2, 0.4, 150, 20]} />
        <meshStandardMaterial color="#f472b6" wireframe={true} emissive="#be185d" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
    </Float>
  );
};

const ParticleCloudSculpture = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 2000;
  const [positions, originalPositions] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const orig = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 8;
      const y = (Math.random() - 0.5) * 8;
      const z = (Math.random() - 0.5) * 8;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      orig[i * 3] = x; orig[i * 3 + 1] = y; orig[i * 3 + 2] = z;
    }
    return [pos, orig];
  }, []);
  useFrame(() => {
    if (!pointsRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const volume = audioAnalyzer.getAverageVolume() / 255;
    const positionsAttribute = pointsRef.current.geometry.attributes.position;
    const len = data.length || 1;
    for (let i = 0; i < count; i++) {
        const binIndex = i % len;
        const freqVal = (data[binIndex] || 0) / 255;
        const ix = i * 3;
        const expansion = 1 + (freqVal * 2 * volume);
        positionsAttribute.setXYZ(i, originalPositions[ix] * expansion, originalPositions[ix + 1] * expansion, originalPositions[ix + 2] * expansion);
    }
    positionsAttribute.needsUpdate = true;
    pointsRef.current.rotation.y += 0.002;
  });
  return (
    <points ref={pointsRef}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} /></bufferGeometry>
      <pointsMaterial size={0.08} color="#34d399" transparent opacity={0.8} sizeAttenuation blending={THREE.AdditiveBlending} />
    </points>
  );
};

const WavePlaneSculpture = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => new THREE.PlaneGeometry(10, 10, 64, 64), []);
  useFrame((state) => {
    if (!meshRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const time = state.clock.getElapsedTime();
    const positions = meshRef.current.geometry.attributes.position;
    const len = data.length || 1;
    for (let i = 0; i < positions.count; i++) {
       const x = positions.getX(i);
       const y = positions.getY(i);
       const dist = Math.sqrt(x*x + y*y);
       const bin = Math.floor((dist / 7) * len) % len;
       const freq = (data[bin] || 0) / 255;
       const z = Math.sin(dist * 2 - time * 2) * (1 + freq * 2);
       positions.setZ(i, z * 0.5);
    }
    positions.needsUpdate = true;
    meshRef.current.rotation.x = -Math.PI / 3;
    meshRef.current.rotation.z = time * 0.1;
  });
  return (
    <Float speed={1} rotationIntensity={0.1}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial color="#0ea5e9" wireframe={true} emissive="#0284c7" emissiveIntensity={1} side={THREE.DoubleSide} />
      </mesh>
    </Float>
  );
}

const NeonBlocks = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 100;
  useFrame(() => {
    if (!meshRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    let idx = 0;
    const len = data.length || 1;
    for (let x = -5; x < 5; x++) {
      for (let z = -5; z < 5; z++) {
        const freqIdx = Math.abs(x * z) % len;
        const val = (data[freqIdx] || 0) / 255;
        dummy.position.set(x * 0.6, (val * 4) / 2 - 2, z * 0.6);
        dummy.scale.set(0.5, val * 4 + 0.1, 0.5);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.rotation.y += 0.005;
  });
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry />
      <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.5} roughness={0.1} metalness={0.8} />
    </instancedMesh>
  );
};

const RingsSculpture = () => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if(!groupRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const bass = getSafeData(data, 5) / 255; 
    const mid = getSafeData(data, 50) / 255; 
    const high = getSafeData(data, 100) / 255;
    
    groupRef.current.children[0].rotation.x += 0.01 + bass * 0.05;
    groupRef.current.children[0].rotation.y += 0.02;
    groupRef.current.children[0].scale.setScalar(1 + bass * 0.5);
    groupRef.current.children[1].rotation.z += 0.015 + mid * 0.05;
    groupRef.current.children[1].rotation.x -= 0.01;
    groupRef.current.children[1].scale.setScalar(1 + mid * 0.3);
    groupRef.current.children[2].rotation.y -= 0.02 + high * 0.05;
    groupRef.current.children[2].scale.setScalar(1 + high * 0.2);
  });
  return (
    <group ref={groupRef}>
       <mesh><torusGeometry args={[1.5, 0.05, 16, 100]} /><meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={2} /></mesh>
       <mesh><torusGeometry args={[1.0, 0.05, 16, 100]} /><meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={2} /></mesh>
       <mesh><torusGeometry args={[0.5, 0.05, 16, 100]} /><meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={2} /></mesh>
    </group>
  );
};

const TunnelSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const count = 20;
    useFrame((state) => {
        if(!groupRef.current) return;
        const volume = audioAnalyzer.getAverageVolume() / 255;
        const speed = 0.05 + volume * 0.2;
        groupRef.current.children.forEach((child, i) => {
            child.position.z += speed;
            if (child.position.z > 5) child.position.z = -15;
            const scale = 1 + volume * 0.2;
            child.scale.set(scale, scale, 1);
            child.rotation.z += 0.01 * (i % 2 === 0 ? 1 : -1);
        });
    });
    return (
        <group ref={groupRef}>
            {Array.from({length: count}).map((_, i) => (
                <mesh key={i} position={[0, 0, -i]}>
                    <ringGeometry args={[1.5, 1.6, 4]} />
                    <meshBasicMaterial color={i % 2 === 0 ? "#c084fc" : "#22d3ee"} side={THREE.DoubleSide} />
                </mesh>
            ))}
        </group>
    )
}

const PyramidSculpture = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if(!meshRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const low = getSafeData(data, 10) / 255;
        meshRef.current.rotation.y += 0.01;
        meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.5;
        const s = 1.5 + low;
        meshRef.current.scale.setScalar(s);
    });
    return (
        <Float>
            <mesh ref={meshRef}><octahedronGeometry args={[1.5, 0]} /><meshStandardMaterial color="#fb923c" wireframe emissive="#ea580c" emissiveIntensity={1} /></mesh>
            <mesh><octahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color="white" emissive="white" emissiveIntensity={2} /></mesh>
        </Float>
    )
}

const CubeFieldSculpture = () => {
    const pointsRef = useRef<THREE.Points>(null);
    const dim = 15; const count = dim * dim * dim;
    const [positions, originalPositions] = useMemo(() => {
        const pos = new Float32Array(count * 3); const orig = new Float32Array(count * 3);
        let i = 0; const spacing = 0.5; const offset = (dim * spacing) / 2;
        for(let x=0; x<dim; x++){ for(let y=0; y<dim; y++){ for(let z=0; z<dim; z++){
            const px = x * spacing - offset; const py = y * spacing - offset; const pz = z * spacing - offset;
            pos[i] = px; pos[i+1] = py; pos[i+2] = pz; orig[i] = px; orig[i+1] = py; orig[i+2] = pz; i+=3;
        }}}
        return [pos, orig];
    }, []);
    useFrame((state) => {
        if(!pointsRef.current) return;
        const vol = audioAnalyzer.getAverageVolume() / 255;
        const posAttr = pointsRef.current.geometry.attributes.position;
        const time = state.clock.elapsedTime;
        for(let i=0; i<count; i++) {
            const ix = i * 3;
            const ox = originalPositions[ix]; const oy = originalPositions[ix+1]; const oz = originalPositions[ix+2];
            const dist = Math.sqrt(ox*ox + oy*oy + oz*oz);
            const wave = Math.sin(dist - time * 2) * vol;
            posAttr.setXYZ(i, ox + wave, oy + wave, oz + wave);
        }
        posAttr.needsUpdate = true;
        pointsRef.current.rotation.y = time * 0.2;
    });
    return (
        <points ref={pointsRef}>
            <bufferGeometry><bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} /></bufferGeometry>
            <pointsMaterial size={0.05} color="#ec4899" sizeAttenuation transparent opacity={0.6} />
        </points>
    )
}

const MandalaSculpture = () => {
  const groupRef = useRef<THREE.Group>(null);
  const rings = 8;
  
  useFrame((state) => {
    if(!groupRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const time = state.clock.getElapsedTime();

    groupRef.current.children.forEach((ring, i) => {
       const freq = getSafeData(data, i * 10) / 255;
       ring.rotation.z = time * (i % 2 === 0 ? 0.2 : -0.2) + freq;
       ring.scale.setScalar(1 + freq * 0.5);
       (ring.material as THREE.MeshStandardMaterial).emissiveIntensity = freq * 2;
    });
  });

  return (
    <group ref={groupRef} rotation={[Math.PI/2, 0, 0]}>
        {Array.from({length: rings}).map((_, i) => (
            <mesh key={i} position={[0, 0, i * 0.2]}>
                <torusGeometry args={[0.5 + i * 0.4, 0.05, 16, 6 + i*2]} />
                <meshStandardMaterial color={`hsl(${i * 40}, 80%, 60%)`} emissive={`hsl(${i * 40}, 80%, 40%)`} />
            </mesh>
        ))}
    </group>
  );
};

const LotusSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const petals = 12;

    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const bass = getSafeData(data, 5) / 255;
        
        groupRef.current.children.forEach((petal, i) => {
            const freq = getSafeData(data, i * 5) / 255;
            // Unfold
            petal.rotation.x = (Math.PI / 4) + (freq + bass) * 1.5;
            // Color pulse
            (petal.material as THREE.MeshStandardMaterial).color.setHSL(0.9, 1, 0.5 + freq*0.5);
        });
        groupRef.current.rotation.y += 0.005;
    });

    return (
        <group ref={groupRef}>
             {Array.from({length: petals}).map((_, i) => (
                <mesh key={i} rotation={[0, (i/petals) * Math.PI * 2, 0]}>
                     <mesh position={[0, 1.5, 0]}>
                         <coneGeometry args={[0.5, 3, 32]} />
                         <meshStandardMaterial color="#fcd34d" emissive="#d97706" emissiveIntensity={0.5} roughness={0.3} />
                     </mesh>
                </mesh>
             ))}
             <mesh>
                 <sphereGeometry args={[0.8, 32, 32]} />
                 <meshStandardMaterial color="#fff" emissive="#fbbf24" emissiveIntensity={2} />
             </mesh>
        </group>
    )
}

const SacredGeoSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const vol = audioAnalyzer.getAverageVolume() / 255;

        const ico = groupRef.current.children[0];
        ico.rotation.x += 0.01; ico.rotation.y += 0.01; ico.scale.setScalar(2 + vol);

        const dod = groupRef.current.children[1];
        dod.rotation.x -= 0.02; dod.rotation.z -= 0.02; dod.scale.setScalar(1 + getSafeData(data, 20)/255);
        
        const oct = groupRef.current.children[2];
        oct.rotation.y += 0.03; oct.scale.setScalar(0.5 + getSafeData(data, 100)/255);
    });

    return (
        <group ref={groupRef}>
             <mesh><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#8b5cf6" wireframe emissive="#7c3aed" emissiveIntensity={1} /></mesh>
             <mesh><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#ec4899" wireframe emissive="#db2777" emissiveIntensity={1} /></mesh>
             <mesh><octahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#14b8a6" wireframe emissive="#0d9488" emissiveIntensity={2} /></mesh>
        </group>
    )
}

const CyberOrbSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    useFrame((state) => {
        if(!groupRef.current) return;
        const vol = audioAnalyzer.getAverageVolume() / 255;
        groupRef.current.rotation.y += 0.005;
        groupRef.current.rotation.z += 0.005;
        const main = groupRef.current.children[0];
        main.scale.setScalar(1 + vol * 0.5);
    });
    return (
        <group ref={groupRef}>
             <mesh><sphereGeometry args={[1.5, 16, 16]} /><meshBasicMaterial color="#00ff00" wireframe /></mesh>
             {[...Array(6)].map((_, i) => (
                 <mesh key={i} position={[Math.sin(i) * 2.5, Math.cos(i) * 2.5, 0]}>
                     <boxGeometry args={[0.2, 0.2, 0.2]} /><meshBasicMaterial color="#00ff00" />
                 </mesh>
             ))}
        </group>
    )
}

const VortexSculpture = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 3000;
  const [positions] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
       const theta = Math.random() * Math.PI * 2;
       const r = Math.random() * 3 + 0.5;
       const y = (Math.random() - 0.5) * 8;
       pos[i*3] = r * Math.cos(theta); pos[i*3+1] = y; pos[i*3+2] = r * Math.sin(theta);
    }
    return [pos];
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const positionsAttr = pointsRef.current.geometry.attributes.position;
    const bass = getSafeData(data, 5) / 255;
    for(let i=0; i<count; i++) {
        const x = positionsAttr.getX(i); const y = positionsAttr.getY(i); const z = positionsAttr.getZ(i);
        const speed = 0.02 + bass * 0.05;
        const cos = Math.cos(speed); const sin = Math.sin(speed);
        const nx = x * cos - z * sin; const nz = x * sin + z * cos;
        positionsAttr.setXYZ(i, nx, y, nz);
    }
    positionsAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
        <bufferGeometry><bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} /></bufferGeometry>
        <pointsMaterial size={0.03} color="#fff" transparent opacity={0.5} />
    </points>
  )
}

const DNASculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const count = 40;
    
    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const vol = audioAnalyzer.getAverageVolume() / 255;
        const len = data.length || 1;
        
        groupRef.current.rotation.y += 0.01;
        
        groupRef.current.children.forEach((pair, i) => {
             const y = (i - count/2) * 0.2;
             const angle = i * 0.3 + (state.clock.elapsedTime * 0.5) + (vol * 0.5);
             const r = 1 + (getSafeData(data, i % len) / 255);
             const p1 = pair.children[0];
             const p2 = pair.children[1];
             const link = pair.children[2];
             p1.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
             p2.position.set(Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r);
             link.position.y = y; link.rotation.y = -angle; link.scale.x = r * 2;
        });
    });

    return (
        <group ref={groupRef}>
            {Array.from({length: count}).map((_, i) => (
                <group key={i}>
                    <mesh><sphereGeometry args={[0.1]} /><meshStandardMaterial color="#06b6d4" emissive="#06b6d4" /></mesh>
                    <mesh><sphereGeometry args={[0.1]} /><meshStandardMaterial color="#d946ef" emissive="#d946ef" /></mesh>
                    <mesh position={[0,0,0]}><boxGeometry args={[1, 0.05, 0.05]} /><meshStandardMaterial color="#fff" /></mesh>
                </group>
            ))}
        </group>
    )
}

const TerrainSculpture = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    const geometry = useMemo(() => new THREE.PlaneGeometry(10, 10, 29, 29), []);
    useFrame((state) => {
        if(!meshRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const positions = meshRef.current.geometry.attributes.position;
        const time = state.clock.elapsedTime;
        const len = data.length || 1;
        for(let i=0; i<positions.count; i++) {
             const x = positions.getX(i); const y = positions.getY(i);
             const row = Math.floor((y + 5) * 3);
             const val = getSafeData(data, row % len) / 255;
             const z = Math.sin(x * 2 + time) * Math.cos(y * 1 + time) + (val * 2);
             positions.setZ(i, z);
        }
        positions.needsUpdate = true;
        meshRef.current.rotation.x = -Math.PI / 2.5;
    });
    return (
        <mesh ref={meshRef} geometry={geometry}>
            <meshStandardMaterial color="#10b981" wireframe emissive="#059669" side={THREE.DoubleSide} />
        </mesh>
    )
}

const SolarSystemSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const planets = 5;
    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const sun = groupRef.current.children[0];
        const bass = getSafeData(data, 5) / 255;
        sun.scale.setScalar(1.5 + bass);
        for(let i=0; i<planets; i++) {
            const planet = groupRef.current.children[i+1];
            const speed = (i+1) * 0.2;
            const angle = state.clock.elapsedTime * speed;
            const dist = 3 + i * 1.5;
            planet.position.x = Math.cos(angle) * dist;
            planet.position.z = Math.sin(angle) * dist;
            const val = getSafeData(data, (i+1)*20) / 255;
            planet.scale.setScalar(0.5 + val);
        }
    });
    return (
        <group ref={groupRef}>
             <mesh><sphereGeometry args={[1, 32, 32]} /><meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2} /></mesh>
             {Array.from({length: planets}).map((_, i) => (
                 <mesh key={i}>
                     <sphereGeometry args={[0.4, 16, 16]} />
                     <meshStandardMaterial color={['#ef4444', '#3b82f6', '#10b981', '#a855f7', '#ec4899'][i]} />
                 </mesh>
             ))}
        </group>
    )
}

const CitySculpture = () => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const size = 10; const count = size * size;
    useFrame(() => {
        if(!meshRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        let i = 0;
        const len = data.length || 1;
        for(let x=0; x<size; x++) {
            for(let z=0; z<size; z++) {
                const freq = getSafeData(data, (x*z) % len) / 255;
                const h = 0.1 + freq * 5;
                dummy.position.set((x - size/2)*0.8, h/2 - 2, (z - size/2)*0.8);
                dummy.scale.set(0.6, h, 0.6);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
                i++;
            }
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
        meshRef.current.rotation.y += 0.002;
    });
    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
            <boxGeometry />
            <meshStandardMaterial color="#6366f1" emissive="#4338ca" emissiveIntensity={0.5} roughness={0.2} metalness={0.8} />
        </instancedMesh>
    )
}

const BlackHoleSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const vol = audioAnalyzer.getAverageVolume() / 255;
        const disk = groupRef.current.children[0];
        disk.rotation.z += 0.05 + vol * 0.1;
        disk.scale.setScalar(1 + vol * 0.2);
        const hole = groupRef.current.children[1];
        hole.scale.setScalar(0.8 + (getSafeData(data, 10)/255) * 0.2);
    });
    return (
        <group ref={groupRef} rotation={[Math.PI/3, 0, 0]}>
            <mesh><ringGeometry args={[1.2, 3, 64]} /><meshStandardMaterial color="#f97316" side={THREE.DoubleSide} transparent opacity={0.8} emissive="#ea580c" emissiveIntensity={1} /></mesh>
            <mesh><sphereGeometry args={[1, 32, 32]} /><meshBasicMaterial color="#000" /></mesh>
            <Sparkles count={200} scale={6} size={4} speed={0.4} opacity={1} color="#fb923c" />
        </group>
    )
}

// --- ATTRACTIVE MODES (Batch 1) ---

const GalaxySculpture = () => {
    const pointsRef = useRef<THREE.Points>(null);
    const count = 5000;
    
    const [positions, colors] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const color = new THREE.Color();
        
        for(let i=0; i<count; i++) {
            const i3 = i*3;
            const radius = Math.random() * 5 + 0.5;
            const spinAngle = radius * 3;
            const branchAngle = (i % 3) * ((Math.PI * 2) / 3);
            
            const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3;
            const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3;
            const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3;

            pos[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
            pos[i3+1] = randomY;
            pos[i3+2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;
            
            const mixedColor = color.setHSL(Math.random() * 0.2 + 0.5, 0.8, 0.5);
            col[i3] = mixedColor.r;
            col[i3+1] = mixedColor.g;
            col[i3+2] = mixedColor.b;
        }
        return [pos, col];
    }, []);

    useFrame((state) => {
        if(!pointsRef.current) return;
        const bass = audioAnalyzer.getAverageVolume() / 255;
        pointsRef.current.rotation.y += 0.001 + (bass * 0.01);
        pointsRef.current.scale.setScalar(1 + bass * 0.2);
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
                <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.03} vertexColors depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
    )
}

const CyberGridSculpture = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    useFrame((state) => {
        if(!meshRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const time = state.clock.elapsedTime;
        
        const positions = meshRef.current.geometry.attributes.position;
        const len = data.length || 1;
        for(let i=0; i<positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            const dist = Math.sqrt(x*x + y*y);
            const idx = Math.floor(dist * 5) % len;
            const val = getSafeData(data, idx) / 255;
            
            if (val > 0.5 && Math.random() > 0.95) {
                 positions.setZ(i, val * 3); 
            } else {
                 positions.setZ(i, Math.sin(x + time) * 0.2);
            }
        }
        positions.needsUpdate = true;
    });

    return (
        <group>
             <mesh ref={meshRef} rotation={[-Math.PI/2, 0, 0]} position={[0, -2, 0]}>
                 <planeGeometry args={[20, 20, 40, 40]} />
                 <meshStandardMaterial color="#ff00ff" wireframe emissive="#701a75" />
             </mesh>
             <mesh position={[0, 2, -10]}>
                 <circleGeometry args={[4, 32]} />
                 <meshBasicMaterial color="#fbbf24" />
             </mesh>
             <mesh position={[0, 2, -9.9]}>
                  <planeGeometry args={[10, 2]} />
                  <meshBasicMaterial color="black" transparent opacity={0.3} />
             </mesh>
        </group>
    )
}

const FloatingIslandsSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const count = 8;
    
    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        
        groupRef.current.children.forEach((island, i) => {
             const time = state.clock.elapsedTime;
             const freq = getSafeData(data, i * 15) / 255;
             island.position.y = Math.sin(time + i) * 0.5 + (freq * 2);
             island.rotation.y += 0.002 + (freq * 0.01);
             island.rotation.z = Math.sin(time * 0.5) * 0.1;
             island.scale.setScalar(0.5 + freq * 0.5);
        });
    });

    return (
        <group ref={groupRef}>
            {Array.from({length: count}).map((_, i) => (
                <mesh key={i} position={[Math.sin(i)*3, 0, Math.cos(i)*3]}>
                    <dodecahedronGeometry args={[0.8, 0]} />
                    <meshStandardMaterial color={['#4ade80', '#22d3ee', '#f472b6'][i % 3]} flatShading />
                </mesh>
            ))}
        </group>
    )
}

const NeuralNetSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const nodes = 20;
    
    const connections = useMemo(() => {
        const lines = [];
        for(let i=0; i<nodes; i++) {
            for(let j=i+1; j<nodes; j++) {
                if(Math.random() > 0.7) {
                    lines.push([i, j]);
                }
            }
        }
        return lines;
    }, []);

    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const len = data.length || 1;
        
        groupRef.current.children.forEach((child, i) => {
            if (child.type === 'Mesh') {
                const val = getSafeData(data, i % len) / 255;
                child.scale.setScalar(0.5 + val);
                (child as THREE.Mesh).position.y += Math.sin(state.clock.elapsedTime + i) * 0.005;
                ((child as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = val * 2;
            }
        });
        
        groupRef.current.rotation.y += 0.002;
    });

    const getPos = (i: number) => {
        const phi = Math.acos(-1 + (2 * i) / nodes);
        const theta = Math.sqrt(nodes * Math.PI) * phi;
        return [3 * Math.cos(theta) * Math.sin(phi), 3 * Math.sin(theta) * Math.sin(phi), 3 * Math.cos(phi)];
    }

    return (
        <group ref={groupRef}>
             {Array.from({length: nodes}).map((_, i) => {
                 const [x,y,z] = getPos(i);
                 return (
                     <mesh key={i} position={[x,y,z]}>
                         <sphereGeometry args={[0.2, 16, 16]} />
                         <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" />
                     </mesh>
                 )
             })}
             {connections.map(([a, b], i) => {
                 const [ax, ay, az] = getPos(a);
                 const [bx, by, bz] = getPos(b);
                 const cx = (ax+bx)/2; const cy = (ay+by)/2; const cz = (az+bz)/2;
                 const dist = Math.sqrt((ax-bx)**2 + (ay-by)**2 + (az-bz)**2);
                 return (
                     <mesh key={`line-${i}`} position={[cx,cy,cz]} lookAt={() => new THREE.Vector3(bx,by,bz)}>
                         <boxGeometry args={[0.02, 0.02, dist]} />
                         <meshBasicMaterial color="#1e3a8a" transparent opacity={0.3} />
                     </mesh>
                 )
             })}
        </group>
    )
}

const PrismSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const shards = 30;
    
    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const vol = audioAnalyzer.getAverageVolume() / 255;
        const len = data.length || 1;
        
        groupRef.current.children.forEach((shard, i) => {
            const originalPos = shard.userData.originalPos as THREE.Vector3;
            if (!originalPos) return;

            const freq = getSafeData(data, i * 5 % len) / 255;
            const expansion = 1 + (freq * 2) + vol;
            shard.position.copy(originalPos).multiplyScalar(expansion);
            shard.rotation.x += 0.01;
            shard.rotation.z += 0.01;
            (shard.material as THREE.MeshPhysicalMaterial).color.setHSL(0.5 + freq * 0.5, 0.8, 0.5);
        });
        
        groupRef.current.rotation.y += 0.005;
    });

    const shardsData = useMemo(() => {
        return Array.from({length: shards}).map(() => {
             const vec = new THREE.Vector3(Math.random()-0.5, Math.random()-0.5, Math.random()-0.5).normalize().multiplyScalar(1.5);
             return vec;
        });
    }, []);

    return (
        <group ref={groupRef}>
            {shardsData.map((pos, i) => (
                <mesh key={i} position={pos} userData={{originalPos: pos}}>
                    <coneGeometry args={[0.2, 1, 4]} />
                    <meshPhysicalMaterial color="#fff" transmission={0.6} opacity={1} metalness={0.1} roughness={0} ior={1.5} thickness={0.5} />
                </mesh>
            ))}
            <mesh>
                <octahedronGeometry args={[1]} />
                <meshBasicMaterial color="white" wireframe />
            </mesh>
        </group>
    )
}

// --- NEW ATTRACTIVE MODES (Batch 2 - The New 10) ---

const SwarmSculpture = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 1000;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Store initial random velocities
  const velocities = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 0.05,
      y: (Math.random() - 0.5) * 0.05,
      z: (Math.random() - 0.5) * 0.05,
    }));
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const data = audioAnalyzer.getFrequencyData();
    const vol = audioAnalyzer.getAverageVolume() / 255;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
       const v = velocities[i];
       // Simplex-like movement based on time and volume
       const factor = 1 + vol * 2;
       const x = Math.sin(time * 0.5 + i * 0.1) * 3 * Math.cos(time * 0.3 + i * 0.05);
       const y = Math.cos(time * 0.5 + i * 0.1) * 3 * Math.sin(time * 0.2 + i);
       const z = Math.sin(time * 0.8 + i) * 3;
       
       dummy.position.set(x * factor, y * factor, z * factor);
       dummy.lookAt(0,0,0);
       dummy.scale.setScalar(0.5 + vol);
       dummy.updateMatrix();
       meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <coneGeometry args={[0.05, 0.2, 8]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" />
    </instancedMesh>
  );
};

const GlobeSculpture = () => {
    const pointsRef = useRef<THREE.Points>(null);
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if(!meshRef.current || !pointsRef.current) return;
        const vol = audioAnalyzer.getAverageVolume() / 255;
        
        meshRef.current.rotation.y += 0.002;
        pointsRef.current.rotation.y += 0.002;
        
        meshRef.current.scale.setScalar(2 + vol * 0.2);
        pointsRef.current.scale.setScalar(2.1 + vol * 0.4);
    });

    return (
        <group>
            <mesh ref={meshRef}>
                <sphereGeometry args={[2, 32, 32]} />
                <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.3} />
            </mesh>
            <points ref={pointsRef}>
                <sphereGeometry args={[2.1, 64, 64]} />
                <pointsMaterial color="#60a5fa" size={0.02} sizeAttenuation transparent opacity={0.6} />
            </points>
        </group>
    )
}

const InfinitySculpture = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    useFrame((state) => {
        if(!meshRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const bass = getSafeData(data, 5) / 255;
        
        meshRef.current.rotation.x = state.clock.elapsedTime * 0.5;
        meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
        
        // Deform tube
        meshRef.current.scale.setScalar(1 + bass * 0.5);
        (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = bass * 3;
    });

    return (
        <mesh ref={meshRef}>
            <torusKnotGeometry args={[1.5, 0.4, 200, 32, 2, 3]} />
            <meshStandardMaterial color="#d946ef" emissive="#86198f" wireframe={false} roughness={0.1} metalness={0.8} />
        </mesh>
    )
}

const JellyfishSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const tentacles = 8;
    const segments = 20;

    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const bass = getSafeData(data, 5) / 255;
        const time = state.clock.elapsedTime;
        
        // Head pulse
        const head = groupRef.current.children[0];
        head.scale.setScalar(1 + bass * 0.3);
        
        // Tentacles motion
        for(let i=1; i<=tentacles; i++) {
            const line = groupRef.current.children[i] as THREE.Line;
            const positions = line.geometry.attributes.position;
            const angle = (i / tentacles) * Math.PI * 2;
            const r = 0.5;
            
            for(let j=0; j<segments; j++) {
                const y = -j * 0.3;
                // Wave motion
                const offset = Math.sin(time * 3 + j * 0.5) * (0.2 + bass);
                positions.setXYZ(j, Math.cos(angle) * r + offset, y, Math.sin(angle) * r + offset);
            }
            positions.needsUpdate = true;
        }
    });

    return (
        <group ref={groupRef} position={[0, 2, 0]}>
            <mesh>
                <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI/2]} />
                <meshStandardMaterial color="#a78bfa" transparent opacity={0.6} side={THREE.DoubleSide} />
            </mesh>
            {Array.from({length: tentacles}).map((_, i) => (
                <line key={i}>
                    <bufferGeometry>
                         <bufferAttribute attach="attributes-position" count={segments} array={new Float32Array(segments*3)} itemSize={3} />
                    </bufferGeometry>
                    <lineBasicMaterial color="#c4b5fd" transparent opacity={0.5} />
                </line>
            ))}
        </group>
    )
}

const DigitalRainSculpture = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 500;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const drops = useMemo(() => Array.from({length: count}).map(() => ({
      x: (Math.random() - 0.5) * 10,
      y: Math.random() * 20 - 10,
      z: (Math.random() - 0.5) * 10,
      speed: Math.random() * 0.1 + 0.05
  })), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const vol = audioAnalyzer.getAverageVolume() / 255;

    drops.forEach((drop, i) => {
        drop.y -= drop.speed + vol * 0.5;
        if(drop.y < -10) drop.y = 10;
        
        dummy.position.set(drop.x, drop.y, drop.z);
        dummy.scale.set(0.1, 1 + vol * 3, 0.1);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
          <boxGeometry />
          <meshBasicMaterial color="#22c55e" transparent opacity={0.8} />
      </instancedMesh>
  )
}

const NexusSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    
    useFrame((state) => {
        if(!groupRef.current) return;
        const vol = audioAnalyzer.getAverageVolume() / 255;
        
        // Core
        groupRef.current.children[0].scale.setScalar(1 + vol);
        // Rings
        groupRef.current.children[1].rotation.x += 0.02;
        groupRef.current.children[1].rotation.y += 0.02;
        groupRef.current.children[1].scale.setScalar(1.5 + vol * 0.5);
    });

    return (
        <group ref={groupRef}>
             <mesh>
                 <sphereGeometry args={[1, 32, 32]} />
                 <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={2} />
             </mesh>
             <mesh>
                 <icosahedronGeometry args={[2, 1]} />
                 <meshBasicMaterial color="#fca5a5" wireframe transparent opacity={0.3} />
             </mesh>
             <Sparkles count={50} scale={4} size={3} speed={1} color="#fee2e2" />
        </group>
    )
}

const RippleTankSculpture = () => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const size = 20;
    const count = size * size;
    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state) => {
        if(!meshRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const time = state.clock.elapsedTime;
        
        let i = 0;
        for(let x=0; x<size; x++) {
            for(let z=0; z<size; z++) {
                const dist = Math.sqrt((x-size/2)**2 + (z-size/2)**2);
                const freq = getSafeData(data, Math.floor(dist) * 5 % data.length) / 255;
                
                const y = Math.sin(dist * 0.5 - time * 2) * (0.5 + freq * 2);
                
                dummy.position.set((x - size/2)*0.5, y, (z - size/2)*0.5);
                dummy.scale.setScalar(0.2 + freq * 0.3);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i++, dummy.matrix);
            }
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
        meshRef.current.rotation.x = 0.5;
        meshRef.current.rotation.y = time * 0.1;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color="#06b6d4" metalness={0.8} roughness={0.2} />
        </instancedMesh>
    )
}

const FractalTreeSculpture = () => {
    // Simple recursive visual logic represented as lines for performance
    const ref = useRef<THREE.Group>(null);
    
    useFrame((state) => {
        if(!ref.current) return;
        const vol = audioAnalyzer.getAverageVolume() / 255;
        ref.current.rotation.y = state.clock.elapsedTime * 0.1;
        // Pulse effect
        ref.current.scale.setScalar(1 + vol * 0.2);
    });

    // Generate static fractal geometry points for lines
    const points = useMemo(() => {
        const pts: THREE.Vector3[] = [];
        const grow = (pos: THREE.Vector3, dir: THREE.Vector3, depth: number, len: number) => {
            if(depth === 0) return;
            const end = pos.clone().add(dir.clone().multiplyScalar(len));
            pts.push(pos.clone(), end.clone());
            
            const axisX = new THREE.Vector3(1,0,0);
            const axisZ = new THREE.Vector3(0,0,1);
            
            const dir1 = dir.clone().applyAxisAngle(axisX, 0.5).applyAxisAngle(axisZ, 0.5);
            const dir2 = dir.clone().applyAxisAngle(axisX, -0.5).applyAxisAngle(axisZ, -0.5);
            
            grow(end, dir1, depth-1, len*0.7);
            grow(end, dir2, depth-1, len*0.7);
        };
        grow(new THREE.Vector3(0,-2,0), new THREE.Vector3(0,1,0), 6, 2);
        return pts;
    }, []);

    return (
        <group ref={ref}>
            <Line points={points} color="#10b981" lineWidth={2} transparent opacity={0.6} />
        </group>
    )
}

const SupernovaSculpture = () => {
    const pointsRef = useRef<THREE.Points>(null);
    const count = 4000;
    const [positions, speeds] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const spd = new Float32Array(count);
        for(let i=0; i<count; i++) {
             // Start at center
             pos[i*3] = 0; pos[i*3+1] = 0; pos[i*3+2] = 0;
             spd[i] = Math.random() * 0.05 + 0.01;
        }
        return [pos, spd];
    }, []);
    
    // Directions
    const directions = useMemo(() => {
        const dirs = new Float32Array(count * 3);
        for(let i=0; i<count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            dirs[i*3] = Math.sin(phi) * Math.cos(theta);
            dirs[i*3+1] = Math.sin(phi) * Math.sin(theta);
            dirs[i*3+2] = Math.cos(phi);
        }
        return dirs;
    }, []);

    useFrame((state) => {
        if(!pointsRef.current) return;
        const vol = audioAnalyzer.getAverageVolume() / 255;
        const positionsAttr = pointsRef.current.geometry.attributes.position;
        
        for(let i=0; i<count; i++) {
            let x = positionsAttr.getX(i);
            let y = positionsAttr.getY(i);
            let z = positionsAttr.getZ(i);
            
            const boost = 1 + vol * 5;
            
            x += directions[i*3] * speeds[i] * boost;
            y += directions[i*3+1] * speeds[i] * boost;
            z += directions[i*3+2] * speeds[i] * boost;
            
            // Reset if too far
            if(Math.sqrt(x*x + y*y + z*z) > 10) {
                x=0; y=0; z=0;
            }
            
            positionsAttr.setXYZ(i, x, y, z);
        }
        positionsAttr.needsUpdate = true;
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry><bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} /></bufferGeometry>
            <pointsMaterial size={0.05} color="#fcd34d" blending={THREE.AdditiveBlending} transparent opacity={0.8} />
        </points>
    )
}

const NeonShapesSculpture = () => {
    const groupRef = useRef<THREE.Group>(null);
    const count = 15;
    
    useFrame((state) => {
        if(!groupRef.current) return;
        const data = audioAnalyzer.getFrequencyData();
        const len = data.length || 1;
        
        groupRef.current.children.forEach((child, i) => {
             const freq = getSafeData(data, i * 10 % len) / 255;
             child.rotation.x += 0.01 + freq * 0.1;
             child.rotation.y += 0.01 + freq * 0.1;
             child.scale.setScalar(0.5 + freq);
             const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
             mat.emissiveIntensity = freq * 3;
        });
    });

    return (
        <group ref={groupRef}>
             {Array.from({length: count}).map((_, i) => (
                 <mesh key={i} position={[(Math.random()-0.5)*8, (Math.random()-0.5)*8, (Math.random()-0.5)*8]}>
                     {i % 3 === 0 ? <boxGeometry args={[0.5, 0.5, 0.5]} /> : i % 3 === 1 ? <octahedronGeometry args={[0.5]} /> : <coneGeometry args={[0.3, 0.8]} />}
                     <meshStandardMaterial 
                         color={['#f472b6', '#22d3ee', '#a78bfa'][i%3]} 
                         emissive={['#db2777', '#0891b2', '#7c3aed'][i%3]} 
                     />
                 </mesh>
             ))}
        </group>
    )
}

// --- Main Scene ---

interface Visualizer3DProps {
  style: VisualStyle3D;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

export const Visualizer3D: React.FC<Visualizer3DProps> = ({ style, canvasRef }) => {
  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-2xl shadow-cyan-900/20 border border-white/10">
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#050505']} />
        
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#06b6d4" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#d946ef" />
        <spotLight position={[0, 10, 0]} angle={0.5} penumbra={1} intensity={1} />
        
        <Environment preset="city" />
        <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
        <Sparkles count={50} scale={10} size={2} speed={0.4} opacity={0.5} />

        <group>
            {style === VisualStyle3D.CRYSTAL && <CrystalSculpture />}
            {style === VisualStyle3D.LIQUID_METAL && <LiquidMetalSculpture />}
            {style === VisualStyle3D.HELIX && <HelixSculpture />}
            {style === VisualStyle3D.PARTICLE_CLOUD && <ParticleCloudSculpture />}
            {style === VisualStyle3D.WAVE_PLANE && <WavePlaneSculpture />}
            {style === VisualStyle3D.NEON_BLOCKS && <NeonBlocks />}
            {style === VisualStyle3D.RINGS && <RingsSculpture />}
            {style === VisualStyle3D.TUNNEL && <TunnelSculpture />}
            {style === VisualStyle3D.PYRAMID && <PyramidSculpture />}
            {style === VisualStyle3D.CUBE_FIELD && <CubeFieldSculpture />}
            {style === VisualStyle3D.MANDALA && <MandalaSculpture />}
            {style === VisualStyle3D.LOTUS && <LotusSculpture />}
            {style === VisualStyle3D.SACRED_GEO && <SacredGeoSculpture />}
            {style === VisualStyle3D.CYBER_ORB && <CyberOrbSculpture />}
            {style === VisualStyle3D.VORTEX && <VortexSculpture />}
            {style === VisualStyle3D.DNA && <DNASculpture />}
            {style === VisualStyle3D.TERRAIN && <TerrainSculpture />}
            {style === VisualStyle3D.SOLAR_SYSTEM && <SolarSystemSculpture />}
            {style === VisualStyle3D.CITY && <CitySculpture />}
            {style === VisualStyle3D.BLACK_HOLE && <BlackHoleSculpture />}
            {/* Attractive Batch 1 */}
            {style === VisualStyle3D.GALAXY && <GalaxySculpture />}
            {style === VisualStyle3D.CYBER_GRID && <CyberGridSculpture />}
            {style === VisualStyle3D.FLOATING_ISLANDS && <FloatingIslandsSculpture />}
            {style === VisualStyle3D.NEURAL_NET && <NeuralNetSculpture />}
            {style === VisualStyle3D.PRISM && <PrismSculpture />}
            {/* Attractive Batch 2 */}
            {style === VisualStyle3D.SWARM && <SwarmSculpture />}
            {style === VisualStyle3D.GLOBE && <GlobeSculpture />}
            {style === VisualStyle3D.INFINITY && <InfinitySculpture />}
            {style === VisualStyle3D.JELLYFISH && <JellyfishSculpture />}
            {style === VisualStyle3D.DIGITAL_RAIN && <DigitalRainSculpture />}
            {style === VisualStyle3D.NEXUS && <NexusSculpture />}
            {style === VisualStyle3D.RIPPLE_TANK && <RippleTankSculpture />}
            {style === VisualStyle3D.FRACTAL_TREE && <FractalTreeSculpture />}
            {style === VisualStyle3D.SUPERNOVA && <SupernovaSculpture />}
            {style === VisualStyle3D.NEON_SHAPES && <NeonShapesSculpture />}
        </group>

        <OrbitControls makeDefault autoRotate autoRotateSpeed={0.5} enablePan={false} />
      </Canvas>
    </div>
  );
};