


import { useSpring, animated } from "@react-spring/web";


import React, { Suspense, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Html,
  useGLTF,
  MeshReflectorMaterial,
} from '@react-three/drei';
import * as THREE from 'three';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import TheoryPage from './components/TheoryPage';

const REMOTE_CUP = 'https://files.catbox.moe/3jfbyp.glb';

/* ------------------ Plastic Cup ------------------ */
function PlasticCup({ heat }) {
  const { scene } = useGLTF(REMOTE_CUP, true);
  const ref = useRef();

  if (scene) {
    scene.scale.set(0.004, 0.004, 0.004);
    scene.position.set(0, -0.45, 0);
    scene.rotation.set(0, Math.PI, 0);
    scene.traverse((child) => {
      if (child.isMesh) {
        if (!child.material) child.material = new THREE.MeshStandardMaterial();
        child.material.metalness = 0.05;
        child.material.roughness = 0.55;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.0025;

    const meltRatio = Math.min(heat / 300, 1);
    const baseScale = 0.004;
    const verticalSquash = 1 - meltRatio * 0.92;
    const lateralExpand = 1 + meltRatio * 0.65;

    ref.current.rotation.x = 0;
    ref.current.rotation.z = 0;

    ref.current.position.y = -0.45 - meltRatio * 0.22;
    ref.current.scale.set(
      baseScale * lateralExpand,
      baseScale * verticalSquash,
      baseScale * lateralExpand
    );

    const color = new THREE.Color();
    if (heat < 100) {
      color.setRGB(1, 1, 1);
    } else if (heat < 180) {
      const t = (heat - 100) / 80;
      color.setRGB(1, 0.9 - 0.4 * t, 0.6 - 0.3 * t);
    } else if (heat < 250) {
      const t = (heat - 180) / 70;
      color.setRGB(0.8 - 0.4 * t, 0.5 - 0.3 * t, 0.2 - 0.15 * t);
    } else {
      const t = (heat - 250) / 50;
      color.setRGB(0.2 - 0.2 * t, 0.2 - 0.2 * t, 0.2 - 0.2 * t);
    }

    scene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.color.copy(color);
        child.material.emissive.copy(
          color.clone().multiplyScalar(meltRatio * 0.2)
        );
        child.material.emissiveIntensity = 0.3 + meltRatio * 1.8;
        child.material.roughness = 0.4 + meltRatio * 0.35;
        child.material.metalness = 0.08 + meltRatio * 0.15;
        child.material.transparent = true;
        child.material.opacity = 1 - meltRatio * 0.22;
      }
    });
  });

  return <primitive ref={ref} object={scene} />;
}

/* ------------------ Smoke ------------------ */
function Smoke({ heat }) {
  const group = useRef();
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 50; i++) {
      arr.push({
        pos: new THREE.Vector3(
          (Math.random() - 0.5) * 0.25,
          Math.random() * 0.6,
          (Math.random() - 0.5) * 0.25
        ),
        size: 0.02 + Math.random() * 0.04,
      });
    }
    return arr;
  }, []);

  useFrame(() => {
    if (!group.current) return;
    const intensity = THREE.MathUtils.clamp((heat - 150) / 150, 0, 1);
    group.current.children.forEach((p) => {
      if (intensity > 0) {
        p.position.y += 0.003 + Math.random() * 0.003 * intensity;
        if (p.position.y > 1.6) p.position.y = 0.2;
      }
      p.material.opacity = 0.06 + intensity * 0.32;
      p.material.color.setRGB(
        0.45 + intensity * 0.25,
        0.45 + intensity * 0.2,
        0.45 + intensity * 0.2
      );
    });
  });

  if (heat < 150) return null;

  return (
    <group ref={group} position={[0, 0.05, 0]}>
      {particles.map((p, i) => (
        <mesh key={i} position={p.pos} renderOrder={50}>
          <sphereGeometry args={[p.size, 8, 8]} />
          <meshStandardMaterial transparent opacity={0} emissive="#222" />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------ Burner ------------------ */
function Burner({ heat }) {
  const flameRef = useRef();
  const lightRef = useRef();
  useFrame(() => {
    if (!flameRef.current || !lightRef.current) return;
    const t = THREE.MathUtils.clamp(heat / 300, 0, 1);
    flameRef.current.children.forEach((c, i) => {
      const iFactor = 1 - i * 0.2;
      c.scale.y =
        0.6 +
        t * (1.6 * iFactor) +
        Math.sin(performance.now() * 0.006 + i) * 0.02;
      c.material.opacity = 0.25 + t * (0.6 - i * 0.15);
    });
    lightRef.current.intensity = 0.6 + t * 3.2;
    lightRef.current.color.setRGB(
      0.6 + t * 0.4,
      0.45 + t * 0.35,
      0.9 - t * 0.6
    );
  });

  return (
    <group>
      <mesh position={[0, -0.9, 0]} receiveShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 24]} />
        <meshStandardMaterial
          color="#3a3a3a"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, -0.78, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.34, 20]} />
        <meshStandardMaterial color="#2f2f2f" metalness={0.9} roughness={0.2} />
      </mesh>
      <group ref={flameRef} position={[0, -0.55, 0]} renderOrder={200}>
        <mesh position={[0, 0.06, 0]}>
          <coneGeometry args={[0.06, 0.6, 20]} />
          <meshBasicMaterial
            color="#2ea6ff"
            transparent
            opacity={0.4}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <coneGeometry args={[0.09, 0.9, 20]} />
          <meshBasicMaterial
            color="#7ed0ff"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <coneGeometry args={[0.12, 0.6, 20]} />
          <meshBasicMaterial
            color="#ff9a33"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      </group>
      <pointLight
        ref={lightRef}
        position={[0, -0.25, 0]}
        distance={3}
        intensity={0.6}
        color={new THREE.Color(0.6, 0.45, 0.9)}
      />
    </group>
  );
}

/* ------------------ Lab Room ------------------ */
function LabRoom() {
  return (
    <group>
      <mesh
        position={[0, -1.28, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[14, 14]} />
        <MeshReflectorMaterial
          blur={[300, 80]}
          mixStrength={0.12}
          metalness={0.15}
          roughness={0.6}
          color="#111213"
        />
      </mesh>
      <mesh position={[0, -0.9, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.12, 2]} />
        <meshStandardMaterial
          color="#6b4f3a"
          roughness={0.6}
          metalness={0.05}
        />
      </mesh>
    </group>
  );
}

/* ------------------ Info Panel ------------------ */
function InfoPanel({ heat }) {
  // Determine the current phase
  const phase =
    heat < 80
      ? 'Solid State'
      : heat < 160
      ? 'Softening Phase'
      : heat < 240
      ? 'Melting Phase'
      : heat < 280
      ? 'Decomposition Phase'
      : 'Carbonization Phase';

  // Dynamic description
  const description =
    heat < 80
      ? 'At low temperatures, the polymer chains are tightly packed and immobile. The material remains rigid and opaque.'
      : heat < 160
      ? 'As the heat increases, polymer chains gain vibrational energy. The thermoplastic starts softening, becoming more flexible.'
      : heat < 240
      ? 'Intermolecular forces weaken significantly. The polymer melts — viscosity drops and the material begins to lose shape.'
      : heat < 280
      ? 'Thermal degradation begins. Bonds start breaking, and slight darkening or fume formation may occur.'
      : 'The material fully decomposes into carbon residue (soot), CO₂, and H₂O vapors — a clear sign of over-heating.';

  // Dynamic color coding
  const phaseColor =
    heat < 80
      ? '#6dd5fa'
      : heat < 160
      ? '#f7d774'
      : heat < 240
      ? '#ff9e4a'
      : heat < 280
      ? '#ff6b6b'
      : '#a855f7';

  // Dynamic chain status visualization text
  const chainStatus =
    heat < 80
      ? 'Chains Locked 🔒 — Strong intermolecular bonding.'
      : heat < 160
      ? 'Chains Start Sliding 🔄 — Partial freedom of motion.'
      : heat < 240
      ? 'Chains Fully Mobile 💧 — Melting and flow begin.'
      : heat < 280
      ? 'Chains Breaking ⚡ — Chemical degradation starts.'
      : 'Chains Destroyed 🧬 — Carbon residue forms.';

  // Dynamic reaction equation display
  const reaction =
    heat >= 240
      ? '(C₂H₄)ₙ + O₂ → CO₂ + H₂O + C (Residue)'
      : '(C₂H₄)ₙ — stable polymeric chains';

  return (
    <div
      style={{
        width: 310,
       
        background: 'linear-gradient(135deg, rgba(20,20,30,0.9), rgba(35,35,45,0.9))',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 0 10px rgba(72,219,251,0.4)',
        color: '#e3f6ff',
        padding: 14,
        borderRadius: 12,
        fontFamily: 'Inter, Arial, sans-serif',
        boxShadow: '0 0 12px rgba(0,0,0,0.4)',
        transition: 'all 0.3s ease-in-out',
      }}
    >
      <h3
        style={{
          margin: '0 0 8px 0',
          color: '#ffd07a',
          fontSize: 16,
          borderBottom: '1px solid rgba(255,208,122,0.3)',
          paddingBottom: 6,
        }}
      >
        Thermoplastic Lab — Cup Demo
      </h3>

      {/* Dynamic phase indicator */}
      <div
        style={{
          fontSize: 14,
          marginBottom: 10,
          color: phaseColor,
          fontWeight: 600,
          letterSpacing: '0.3px',
        }}
      >
        🔥 Phase: {phase}
      </div>
      {/* Temperature Progress Bar */}
<div
  style={{
    width: '100%',
    height: 10,
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
    marginTop: 4,
  }}
>
  <div
    style={{
      width: `${(heat / 300) * 100}%`,
      height: '100%',
      background: `linear-gradient(90deg, ${phaseColor}, #ff9e4a, #ff6b6b)`,
      transition: 'width 0.4s ease-in-out',
    }}
  ></div>
</div>


      {/* Description */}
      <div
        style={{
          fontSize: 13,
          marginBottom: 8,
          lineHeight: 1.5,
          opacity: 0.95,
        }}
      >
        {description}
      </div>

      {/* Chain status */}
      <div
        style={{
          background: 'rgba(255,255,255,0.05)',
          padding: '6px 8px',
          borderRadius: 8,
          fontSize: 13,
          marginTop: 6,
          color: '#b5e0ff',
        }}
      >
        {chainStatus}
      </div>

      {/* Reaction equation */}
      <div
        style={{
          marginTop: 10,
          fontFamily: 'monospace',
          fontSize: 13,
          background: 'rgba(255,255,255,0.08)',
          padding: '6px 10px',
          borderRadius: 6,
          color: '#ffd07a',
          letterSpacing: '0.2px',
        }}
      >
        {reaction}
      </div>

      {/* Temperature */}
      <div
        style={{
          marginTop: 12,
          fontSize: 13,
          color: '#ffd07a',
          fontWeight: 500,
        }}
      >
        Heat: {Math.round(heat)}°C
      </div>
    </div>
  );
}


/* ------------------ MAIN APP ------------------ */


function Simulation() {
  const [heat, setHeat] = useState(0);
  const [started, setStarted] = useState(false);

  return (
<div style={{ width: '100vw', height: '100vh', background: '#000' }}>

    <div
  style={{
    position: 'fixed',
    inset: 0,
    background:
      'radial-gradient(circle at 30% 50%, rgba(255,0,150,0.2), transparent 60%), radial-gradient(circle at 70% 80%, rgba(0,200,255,0.2), transparent 60%)',
    zIndex: 0,
    animation: 'pulseGlow 10s ease-in-out infinite alternate',
    pointerEvents: 'none',
  }}
/>

<style>
  {`
    @keyframes pulseGlow {
      0% { opacity: 0.3; filter: hue-rotate(0deg); }
      100% { opacity: 0.6; filter: hue-rotate(45deg); }
    }
  `}
</style>

  
      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          width: '100%',
          padding: '10px 20px',
          background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb)',
          color: '#fff',
          boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(6px)',
          background: 'rgba(0,0,0,0.7)',
          color: '#ffd07a',
          
                    
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 1000,
          fontFamily: 'Inter, Arial, sans-serif',
        }}
      >
       <h3
  style={{
    marginLeft: '14px',
    color: '#FFD166',
    fontFamily: 'Inter, sans-serif',
    fontWeight: 600,
    fontSize: '18px',
    letterSpacing: '0.4px',
  }}
>
  Thermoplastic Simulation
</h3>

<div
  style={{
    display: 'flex',
    gap: '24px',
    marginRight: '28px',
    fontFamily: 'Inter, sans-serif',
    alignItems: 'center',
  }}
>
  <Link
    to="/"
    style={{
      color: '#e8e8e8',
      textDecoration: 'none',
      fontSize: '15px',
      fontWeight: 700,
      position: 'relative',
      transition: 'color 0.25s ease',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.color = '#FFD166';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.color = '#e8e8e8';
    }}
  >
    Home
  </Link>

  <Link
    to="/theory"
    style={{
      color: '#e8e8e8',
      textDecoration: 'none',
      fontSize: '15px',
      fontWeight: 700,
      position: 'relative',
      transition: 'color 0.25s ease',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.color = '#46E6B3';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.color = '#e8e8e8';
    }}
  >
    Theory
  </Link>
</div>

      </div>

    {/* Landing Page */}
{!started ? (
  <div
    style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: 'white',
      background: 'linear-gradient(135deg, #111 0%, #222 50%, #111 100%)',
      fontFamily: 'Inter, Arial, sans-serif',
      textAlign: 'center',
      paddingTop: '150px', // ✅ pushes title below the top bar
      boxSizing: 'border-box',
    }}
  >
             <h1 style={{ fontSize: 42, marginBottom: 10, color: '#ffd07a' }}>
            🔬 Thermoplastic Simulation Lab
          </h1>
          <p style={{ fontSize: 16, maxWidth: 620, opacity: 0.9, lineHeight: 1.7 }}>
            Welcome to the <b>Thermoplastic Simulation Lab</b> — an interactive 3D experience 
            that visually demonstrates the <b>thermal behavior of polymer-based materials</b>. 
            As you adjust the heat, observe in real-time how a thermoplastic transitions from 
            a rigid solid to a softened, melted, and eventually decomposed state.  
            <br /><br />
            💡 <b>Key Learning Points:</b><br />
            • Understand the <b>softening and melting stages</b> of thermoplastics.<br />
            • Observe molecular mobility — <i>chains begin to slide and rearrange</i>.<br />
            • Compare <b>thermoplastics vs thermosets</b> through their heat response.<br />
            • Visualize the link between <b>macroscopic deformation</b> and <b>microscopic chemistry</b>.
            <br /><br />
            ⚗️ <b>Chemical Process (At Higher Temperatures):</b><br />
            <code style={{ background:'#1a1a1a', padding:'4px 10px', borderRadius:'6px', display:'inline-block', marginTop:'6px' }}>
              (C₂H₄)ₙ + O₂ → CO₂ + H₂O + Carbon Residue (soot)
            </code>
            <br /><br />
            🌡️ As temperature rises, the polymer <b>softens</b>, <b>melts</b>, and finally 
            <b> darkens</b> as oxidation and breakdown begin — helping you visualize how 
            material science principles apply in real-world manufacturing and recycling.
            <br /><br />
            Explore, interact, and learn how <b>heat reshapes polymer behavior</b> — from 
            classroom concepts to industrial applications.
          </p>
          <button
            onClick={() => setStarted(true)}
            style={{
              marginTop: 30,
              background: '#ffd07a',
              color: '#111',
              padding: '12px 26px',
              borderRadius: 12,
              fontWeight: 600,
              border: 'none',
              fontSize: 16,
              cursor: 'pointer',
              transition: '0.3s',
            }}
          >
            Start Simulation
          </button>
        </div>
      ) : (
        <>
          <Canvas
            shadows
            camera={{ position: [1.4, 1.2, 3.6], fov: 40 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
            }}
          >
            <color attach="background" args={['#080808']} />
            <ambientLight intensity={0.6} color={'#fff8f0'} />
            <directionalLight position={[5, 8, 6]} intensity={1.2} castShadow />
            <Suspense fallback={<Html center>Loading...</Html>}>
              <LabRoom />
              <group position={[0, 0, 0]}>
                <Burner heat={heat} />
                <PlasticCup heat={heat} />
                <Smoke heat={heat} />
              </group>
              <Environment preset="warehouse" />
              <ContactShadows
                position={[0, -1.06, 0]}
                opacity={0.55}
                scale={5}
                blur={3}
              />
            </Suspense>
            <OrbitControls
              target={[0, -0.5, 0]}
              maxPolarAngle={Math.PI / 2.2}
            />
          </Canvas>

          {/* Heat Control + Info Panel */}
          <div
            style={{
              position: 'absolute',
              right: 18,
              top: 60,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              zIndex: 1000,
            }}
          >
            <div
              style={{
                width: 300,
              
                background: 'linear-gradient(135deg, rgba(20,20,30,0.9), rgba(35,35,45,0.9))',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 0 10px rgba(72,219,251,0.4)',
                color: '#e3f6ff',
                
                padding: 10,
                borderRadius: 10,
                fontFamily: 'Inter, Arial, sans-serif',
              }}
            >
              <div style={{ color: '#ffd07a', marginBottom: 6 }}>
                Heat Control
              </div>
              <input
                type="range"
                min="0"
                max="300"
                step="1"
                value={heat}
                onChange={(e) => setHeat(Number(e.target.value))}
                style={{ width: '100%' }}
              />
              <div style={{ marginTop: 8, fontSize: 13 }}>
                Current: {Math.round(heat)}°C
              </div>
            </div>
  


            <InfoPanel heat={heat} />
          </div>
          

        

   



          {/* Team Members Box */}
          <div
            style={{
              position: 'absolute',
              bottom: 20,
              left: 20,

              background: 'linear-gradient(135deg, rgba(20,20,30,0.9), rgba(35,35,45,0.9))',
border: '1px solid rgba(255,255,255,0.1)',
boxShadow: '0 0 10px rgba(72,219,251,0.4)',
color: '#e3f6ff',

              padding: '12px 18px',
              borderRadius: 10,
              fontFamily: 'Inter, Arial, sans-serif',
              width: 220,
              textAlign: 'left',
              zIndex: 1000,
            }}
          >
            <h3
              style={{
                margin: '0 0 8px 0',
                color: '#ffd07a',
                fontSize: 16,
                borderBottom: '1px solid rgba(255,208,122,0.4)',
                paddingBottom: 4,
              }}
            >
              Team Members
            </h3>
            <ul
  style={{
    listStyle: 'none',
    padding: 0,
    margin: 0,
    fontSize: 13,
    lineHeight: 1.6,
  }}
>
  <li>• Abhijeet Satyarthy</li>
  <li>• S. Sanjeeshwar</li>
  <li>• Jaya Ram</li>
  <li>• Gilvert Calvin</li>
  <li>• Devansh Khanna</li>
  <li>• Chandra Sekhar Reddy</li>
  <li>• Shaan Katoch</li>
  <li>• Gokul R</li>
</ul>

          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Simulation />} />
        <Route path="/theory" element={<TheoryPage />} />
      </Routes>
    </Router>
  );
}

