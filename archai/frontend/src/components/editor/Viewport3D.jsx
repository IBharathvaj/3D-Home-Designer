import { Suspense, useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sky, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useDesignStore } from '../../store';
import styles from './Viewport3D.module.css';

// ─────────────────────────────────────────────
// DESIGN PALETTES
// ─────────────────────────────────────────────
const PALETTES = {
  modern:      { wall:'#F2F0EC', wallS:'#E4E0D8', roof:'#222222', trim:'#111111', glass:'#A8C8DC', door:'#1A1A1A', acc:'#B8965A', gnd:'#C8C4BC', roofType:'flat'   },
  minimal:     { wall:'#FAFAF8', wallS:'#F0EEE8', roof:'#DEDAD4', trim:'#C0BDB8', glass:'#D4E8F4', door:'#484846', acc:'#9E9890', gnd:'#D8D4CC', roofType:'flat'   },
  luxury:      { wall:'#EDE8DF', wallS:'#E0D8CC', roof:'#3A2E24', trim:'#B8965A', glass:'#B0CCD8', door:'#5A3A1A', acc:'#B8965A', gnd:'#BEB8AC', roofType:'hip'    },
  wooden:      { wall:'#C8A87A', wallS:'#B89868', roof:'#6A4A2A', trim:'#8A5A2A', glass:'#C0D4C8', door:'#7A4A1A', acc:'#D4AA70', gnd:'#C0B89A', roofType:'gabled' },
  natural:     { wall:'#D8CEB8', wallS:'#C8BEA8', roof:'#5A7A4A', trim:'#6A8A5A', glass:'#B8D4C0', door:'#5A6A3A', acc:'#8AB87A', gnd:'#B8C4A8', roofType:'gabled' },
  industrial:  { wall:'#888886', wallS:'#787876', roof:'#4A4A48', trim:'#C0C0C0', glass:'#90A8B8', door:'#2A2A28', acc:'#D0A040', gnd:'#A0A09C', roofType:'shed'   },
  traditional: { wall:'#E0C8A0', wallS:'#D0B890', roof:'#8A4A2A', trim:'#7A4A1A', glass:'#C0D0C8', door:'#6A3A0A', acc:'#C09050', gnd:'#C8BEA0', roofType:'gabled' },
};

const FLOOR_COLORS = {
  wood:'#C8A870', tile:'#D8D4CC', marble:'#E8E4E0', concrete:'#B8B4AC',
  carpet:'#9898B8', granite:'#888880', terracotta:'#C87850', laminate:'#C0A060',
};
const WALL_MAT_COLORS = {
  plaster:'#F0EDE8', concrete:'#C8C4BC', brick:'#C4A882',
  wood:'#C8B898', marble:'#F0ECEC', paint:'#E8E8E0',
};

// ─────────────────────────────────────────────
// WINDOW — embedded flush in a wall panel
// ─────────────────────────────────────────────
function Window3D({ wallW, wallH, wallT, cx, cy, winW, winH, wallColor, glassColor }) {
  // Renders window cutout + frame + glass centered at cx,cy in a wall
  return (
    <group position={[cx, cy, 0]}>
      {/* Outer frame (slightly proud of wall) */}
      <mesh position={[0, 0, wallT * 0.5 + 0.01]}>
        <boxGeometry args={[winW + 0.14, winH + 0.14, 0.08]} />
        <meshStandardMaterial color="#E8E4DE" roughness={0.5} />
      </mesh>
      {/* Inner frame */}
      <mesh position={[0, 0, wallT * 0.5 + 0.06]}>
        <boxGeometry args={[winW + 0.06, winH + 0.06, 0.06]} />
        <meshStandardMaterial color="#D8D4CE" roughness={0.45} />
      </mesh>
      {/* Glass */}
      <mesh position={[0, 0, wallT * 0.5 + 0.04]}>
        <boxGeometry args={[winW, winH, 0.05]} />
        <meshStandardMaterial color={glassColor} roughness={0.02} metalness={0.1} transparent opacity={0.6} />
      </mesh>
      {/* Cross mullions */}
      <mesh position={[0, 0, wallT * 0.5 + 0.09]}>
        <boxGeometry args={[winW, 0.05, 0.04]} />
        <meshStandardMaterial color="#D0CCC6" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, wallT * 0.5 + 0.09]}>
        <boxGeometry args={[0.05, winH, 0.04]} />
        <meshStandardMaterial color="#D0CCC6" roughness={0.7} />
      </mesh>
      {/* Sill */}
      <mesh position={[0, -(winH * 0.5 + 0.05), wallT * 0.5 + 0.07]}>
        <boxGeometry args={[winW + 0.22, 0.07, 0.16]} />
        <meshStandardMaterial color="#E4E0D8" roughness={0.45} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────
// DOOR — embedded in a wall panel
// ─────────────────────────────────────────────
function Door3D({ cx, cy, doorW, doorH, wallT, doorColor, trimColor }) {
  return (
    <group position={[cx, cy, 0]}>
      {/* Dark void behind door */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[doorW + 0.04, doorH + 0.04, wallT + 0.04]} />
        <meshStandardMaterial color="#0A0A0A" roughness={1} />
      </mesh>
      {/* Door frame */}
      <mesh position={[0, 0, wallT * 0.5 + 0.01]}>
        <boxGeometry args={[doorW + 0.12, doorH + 0.06, 0.07]} />
        <meshStandardMaterial color={trimColor} roughness={0.45} />
      </mesh>
      {/* Door slab */}
      <mesh position={[0, 0, wallT * 0.5 + 0.06]}>
        <boxGeometry args={[doorW, doorH, 0.06]} />
        <meshStandardMaterial color={doorColor} roughness={0.42} />
      </mesh>
      {/* Upper panel */}
      <mesh position={[0, doorH * 0.27, wallT * 0.5 + 0.1]}>
        <boxGeometry args={[doorW * 0.75, doorH * 0.28, 0.03]} />
        <meshStandardMaterial color={doorColor} roughness={0.35} />
      </mesh>
      {/* Lower panel */}
      <mesh position={[0, -doorH * 0.22, wallT * 0.5 + 0.1]}>
        <boxGeometry args={[doorW * 0.75, doorH * 0.32, 0.03]} />
        <meshStandardMaterial color={doorColor} roughness={0.35} />
      </mesh>
      {/* Handle */}
      <mesh position={[doorW * 0.35, -0.05, wallT * 0.5 + 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.12, 8]} />
        <meshStandardMaterial color={trimColor} metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[doorW * 0.35, -0.05, wallT * 0.5 + 0.12]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color={trimColor} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Threshold */}
      <mesh position={[0, -doorH * 0.5 - 0.02, wallT * 0.5 + 0.05]}>
        <boxGeometry args={[doorW + 0.12, 0.04, 0.1]} />
        <meshStandardMaterial color={trimColor} metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────
// WALL PANEL — wall with openings cut out via segmentation
// ─────────────────────────────────────────────
function WallWithOpenings({ length, height, wallT, wallColor, openings, castShadow: cs }) {
  // openings: [{type:'window'|'door', cx, cy, w, h, doorColor, trimColor, glassColor}]
  // We draw the wall as solid segments around each opening
  // Simple approach: draw solid wall, then overlay openings (Three.js has no CSG, so we segment)

  const segments = useMemo(() => {
    if (!openings || openings.length === 0) {
      return [{ x: 0, y: height / 2, w: length, h: height }];
    }
    // Sort openings by cx
    const sorted = [...openings].sort((a, b) => a.cx - b.cx);
    const segs = [];
    let curX = -length / 2;

    for (const op of sorted) {
      const opLeft = op.cx - op.w / 2;
      const opRight = op.cx + op.w / 2;
      const opBottom = op.cy - op.h / 2;
      const opTop = op.cy + op.h / 2;

      // Left fill
      if (opLeft > curX + 0.01) {
        segs.push({ x: (curX + opLeft) / 2, y: height / 2, w: opLeft - curX, h: height });
      }
      // Below opening
      if (opBottom > 0.01) {
        segs.push({ x: op.cx, y: opBottom / 2, w: op.w, h: opBottom });
      }
      // Above opening
      if (opTop < height - 0.01) {
        segs.push({ x: op.cx, y: (opTop + height) / 2, w: op.w, h: height - opTop });
      }
      curX = opRight;
    }
    // Right fill
    if (curX < length / 2 - 0.01) {
      segs.push({ x: (curX + length / 2) / 2, y: height / 2, w: length / 2 - curX, h: height });
    }
    return segs;
  }, [length, height, openings]);

  return (
    <group>
      {/* Wall segments */}
      {segments.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, 0]} castShadow={cs} receiveShadow>
          <boxGeometry args={[s.w, s.h, wallT]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>
      ))}

      {/* Openings (door/window 3D elements) */}
      {openings && openings.map((op, i) => (
        op.type === 'window'
          ? <Window3D key={i}
              wallT={wallT}
              cx={op.cx} cy={op.cy}
              winW={op.w} winH={op.h}
              wallColor={wallColor} glassColor={op.glassColor || '#A8C8DC'}
            />
          : <Door3D key={i}
              wallT={wallT}
              cx={op.cx} cy={op.cy - op.h / 2} // door cy is bottom-based
              doorW={op.w} doorH={op.h}
              doorColor={op.doorColor || '#5A3A1A'}
              trimColor={op.trimColor || '#B8965A'}
            />
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────
// FURNITURE
// ─────────────────────────────────────────────
function Sofa({ p, r = 0, c = '#8A7A6A' }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow><boxGeometry args={[2.2, 0.44, 0.85]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
      <mesh position={[0, 0.66, -0.33]} castShadow><boxGeometry args={[2.2, 0.68, 0.2]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
      {[-1.0, 1.0].map((x, i) => <mesh key={i} position={[x, 0.48, 0]} castShadow><boxGeometry args={[0.2, 0.56, 0.85]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>)}
      {[-0.68, 0, 0.68].map((x, i) => <mesh key={i} position={[x, 0.5, 0.08]} castShadow><boxGeometry args={[0.62, 0.15, 0.58]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>)}
    </group>
  );
}

function CoffeeTable({ p }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow><boxGeometry args={[1.1, 0.05, 0.58]} /><meshStandardMaterial color="#9A7A50" roughness={0.35} /></mesh>
      {[[-0.44, 0.2, -0.22], [0.44, 0.2, -0.22], [-0.44, 0.2, 0.22], [0.44, 0.2, 0.22]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow><boxGeometry args={[0.05, 0.4, 0.05]} /><meshStandardMaterial color="#7A6040" roughness={0.6} /></mesh>
      ))}
    </group>
  );
}

function TVUnit({ p, r = 0 }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.27, 0]} castShadow receiveShadow><boxGeometry args={[1.7, 0.52, 0.4]} /><meshStandardMaterial color="#2E2B28" roughness={0.5} /></mesh>
      <mesh position={[0, 0.88, 0.02]} castShadow><boxGeometry args={[1.35, 0.78, 0.06]} /><meshStandardMaterial color="#111111" roughness={0.3} /></mesh>
      <mesh position={[0, 0.88, 0.04]}><boxGeometry args={[1.25, 0.7, 0.02]} /><meshStandardMaterial color="#0A1020" roughness={0.05} metalness={0.2} /></mesh>
    </group>
  );
}

function Bed({ p, r = 0, W = 1.6, c = '#A8B8C8' }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow><boxGeometry args={[W + 0.1, 0.2, 2.0]} /><meshStandardMaterial color="#8A7050" roughness={0.6} /></mesh>
      <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[W, 0.2, 1.85]} /><meshStandardMaterial color="#F0ECE8" roughness={0.95} /></mesh>
      <mesh position={[0, 0.72, -0.88]} castShadow><boxGeometry args={[W + 0.1, 0.85, 0.12]} /><meshStandardMaterial color="#8A7050" roughness={0.5} /></mesh>
      {[-W * 0.24, W * 0.24].map((x, i) => <mesh key={i} position={[x, 0.58, -0.58]} castShadow><boxGeometry args={[W * 0.44, 0.12, 0.48]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>)}
      <mesh position={[0, 0.52, 0.28]} castShadow><boxGeometry args={[W - 0.06, 0.07, 1.05]} /><meshStandardMaterial color={c} roughness={0.92} /></mesh>
    </group>
  );
}

function Wardrobe({ p, r = 0 }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 2.2, 0.56]} /><meshStandardMaterial color="#C0A870" roughness={0.5} /></mesh>
      {[-0.44, 0.44].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 1.1, 0.26]} castShadow><boxGeometry args={[0.8, 2.1, 0.04]} /><meshStandardMaterial color="#D0B880" roughness={0.38} /></mesh>
          <mesh position={[x, 1.1, 0.3]}><sphereGeometry args={[0.038, 8, 8]} /><meshStandardMaterial color="#B8965A" metalness={0.88} roughness={0.1} /></mesh>
        </group>
      ))}
    </group>
  );
}

function KitchenCounter({ p, r = 0, L = 2.8 }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow><boxGeometry args={[L, 0.92, 0.62]} /><meshStandardMaterial color="#E8E4DC" roughness={0.58} /></mesh>
      <mesh position={[0, 0.94, 0.02]} castShadow><boxGeometry args={[L + 0.04, 0.06, 0.66]} /><meshStandardMaterial color="#D0C8C0" roughness={0.22} metalness={0.06} /></mesh>
      <mesh position={[0, 1.68, -0.1]} castShadow><boxGeometry args={[L, 0.64, 0.4]} /><meshStandardMaterial color="#E8E4DC" roughness={0.58} /></mesh>
      {Array.from({ length: Math.max(1, Math.floor(L / 0.66)) }).map((_, i, arr) => (
        <mesh key={i} position={[-L / 2 + 0.33 + i * (L / arr.length), 0.46, 0.33]} castShadow>
          <boxGeometry args={[L / arr.length - 0.06, 0.86, 0.04]} />
          <meshStandardMaterial color="#F0ECE4" roughness={0.48} />
        </mesh>
      ))}
      {/* Sink */}
      <mesh position={[L * 0.25, 0.96, 0]} castShadow><boxGeometry args={[0.56, 0.06, 0.4]} /><meshStandardMaterial color="#C0C8C0" metalness={0.7} roughness={0.18} /></mesh>
    </group>
  );
}

function Toilet({ p }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.24, 0]} castShadow><boxGeometry args={[0.38, 0.1, 0.55]} /><meshStandardMaterial color="#F0EEEA" roughness={0.25} /></mesh>
      <mesh position={[0, 0.38, 0.09]} castShadow><boxGeometry args={[0.36, 0.12, 0.37]} /><meshStandardMaterial color="#F0EEEA" roughness={0.25} /></mesh>
      <mesh position={[0, 0.5, -0.15]} castShadow><boxGeometry args={[0.38, 0.1, 0.2]} /><meshStandardMaterial color="#F0EEEA" roughness={0.25} /></mesh>
    </group>
  );
}

function Bathtub({ p, r = 0 }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.24, 0]} castShadow><boxGeometry args={[1.5, 0.48, 0.74]} /><meshStandardMaterial color="#F0EEEA" roughness={0.2} /></mesh>
      <mesh position={[0, 0.37, 0]}><boxGeometry args={[1.3, 0.25, 0.56]} /><meshStandardMaterial color="#D8E8F0" roughness={0.04} transparent opacity={0.35} /></mesh>
    </group>
  );
}

function Desk({ p, r = 0 }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.74, 0]} castShadow><boxGeometry args={[1.4, 0.05, 0.68]} /><meshStandardMaterial color="#A08060" roughness={0.38} /></mesh>
      {[[-0.58, 0.38, 0.26], [0.58, 0.38, 0.26], [-0.58, 0.38, -0.26], [0.58, 0.38, -0.26]].map(([x, y, z], i) =>
        <mesh key={i} position={[x, y, z]} castShadow><boxGeometry args={[0.05, 0.74, 0.05]} /><meshStandardMaterial color="#8A6840" roughness={0.6} /></mesh>
      )}
      <mesh position={[0, 1.1, -0.22]} castShadow><boxGeometry args={[0.68, 0.4, 0.04]} /><meshStandardMaterial color="#1A1A1A" roughness={0.3} /></mesh>
    </group>
  );
}

function DiningSet({ p, seats = 4 }) {
  const dirs = seats >= 4 ? [[-1.08, 0, 0], [1.08, 0, 0], [0, 0, -0.6], [0, 0, 0.6]] : [[-1.08, 0, 0], [1.08, 0, 0]];
  return (
    <group position={p}>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.75, 0.06, 0.88]} /><meshStandardMaterial color="#A08060" roughness={0.38} /></mesh>
      {[[-0.78, 0.38, 0], [0.78, 0.38, 0]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} castShadow><boxGeometry args={[0.07, 0.74, 0.07]} /><meshStandardMaterial color="#8A6840" roughness={0.6} /></mesh>)}
      {dirs.map(([x, y, z], i) => {
        const ry = x < 0 ? Math.PI / 2 : x > 0 ? -Math.PI / 2 : z > 0 ? Math.PI : 0;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow><boxGeometry args={[0.42, 0.05, 0.42]} /><meshStandardMaterial color="#C0A878" roughness={0.7} /></mesh>
            <mesh position={[0, 0.72, -0.18]} castShadow><boxGeometry args={[0.42, 0.5, 0.05]} /><meshStandardMaterial color="#C0A878" roughness={0.7} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

function PlantPot({ p }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.22, 0]} castShadow><cylinderGeometry args={[0.13, 0.09, 0.44, 10]} /><meshStandardMaterial color="#C87840" roughness={0.9} /></mesh>
      <mesh position={[0, 0.56, 0]} castShadow><sphereGeometry args={[0.22, 8, 8]} /><meshStandardMaterial color="#5A8840" roughness={1} /></mesh>
    </group>
  );
}

// ─────────────────────────────────────────────
// PER-ROOM FURNITURE
// ─────────────────────────────────────────────
function RoomFurniture({ room }) {
  const t = room.type || 'living';
  const W = room.width || 4, L = room.length || 4;
  const acc = { living: '#7A6A5A', bedroom: '#7888A0', kitchen: '#E8E4DC', bathroom: '#D0E8E8', study: '#9A8898', dining: '#A09060' }[t] || '#888888';

  if (t === 'living') return <group>
    <Sofa p={[W / 2, 0, L * 0.7]} r={Math.PI} c={acc} />
    <CoffeeTable p={[W / 2, 0, L * 0.52]} />
    <TVUnit p={[W / 2, 0, L * 0.1]} r={Math.PI} />
    <PlantPot p={[W * 0.08, 0, L * 0.9]} /><PlantPot p={[W * 0.92, 0, L * 0.9]} />
  </group>;

  if (t === 'bedroom') return <group>
    <Bed p={[W / 2, 0, L * 0.64]} r={0} W={Math.min(W * 0.52, 1.7)} c={acc} />
    <Wardrobe p={[W * 0.12, 0, L * 0.12]} />
    <Desk p={[W * 0.8, 0, L * 0.14]} r={Math.PI} />
    <PlantPot p={[W * 0.92, 0, L * 0.9]} />
  </group>;

  if (t === 'kitchen') return <group>
    <KitchenCounter p={[W / 2, 0, L * 0.09]} r={0} L={Math.min(W * 0.72, 3)} />
    <KitchenCounter p={[W * 0.09, 0, L / 2]} r={Math.PI / 2} L={Math.min(L * 0.42, 2)} />
    <DiningSet p={[W * 0.64, 0, L * 0.72]} seats={4} />
  </group>;

  if (t === 'bathroom') return <group>
    <Toilet p={[W * 0.22, 0, L * 0.22]} />
    <Bathtub p={[W * 0.65, 0, L * 0.28]} />
  </group>;

  if (t === 'study') return <group>
    <Desk p={[W * 0.5, 0, L * 0.18]} r={Math.PI} />
    <Wardrobe p={[W * 0.14, 0, L * 0.72]} />
    <PlantPot p={[W * 0.86, 0, L * 0.85]} />
  </group>;

  if (t === 'dining') return <group>
    <DiningSet p={[W / 2, 0, L / 2]} seats={6} />
    <PlantPot p={[W * 0.1, 0, L * 0.1]} /><PlantPot p={[W * 0.9, 0, L * 0.9]} />
  </group>;

  return null;
}

// ─────────────────────────────────────────────
// ROOM — floor + 4 walls with real openings
// ─────────────────────────────────────────────
function RoomBox({ room, isSelected, onClick, pal }) {
  const wc = room.wallColor || WALL_MAT_COLORS[room.wallMaterial] || '#F0EDE8';
  const fc = FLOOR_COLORS[room.floorMaterial] || '#C8A870';
  const W = room.width || 4, L = room.length || 4, H = room.height || 3;
  const px = room.positionX || 0, pz = room.positionZ || 0;
  const WT = 0.18;

  // Door on front wall (z=0 face) centered
  const doorW = 1.0, doorH = 2.3;
  // Windows on front, back, right walls
  const winW = Math.min(W * 0.3, 1.4), winH = H * 0.36, winY = H * 0.56;
  const sideWinW = Math.min(L * 0.28, 1.3);

  return (
    <group position={[px, 0, pz]}>
      {/* FLOOR */}
      <mesh position={[W / 2, 0.06, L / 2]} receiveShadow onClick={onClick}>
        <boxGeometry args={[W, 0.12, L]} />
        <meshStandardMaterial color={fc} roughness={0.7} />
      </mesh>

      {/* CEILING */}
      <mesh position={[W / 2, H - 0.04, L / 2]}>
        <boxGeometry args={[W, 0.08, L]} />
        <meshStandardMaterial color="#F8F6F2" roughness={0.9} />
      </mesh>

      {/* FRONT WALL (z=0) — has door center + window right */}
      <group position={[W / 2, 0, WT / 2]}>
        <WallWithOpenings
          length={W} height={H} wallT={WT} wallColor={wc} castShadow
          openings={[
            { type: 'door', cx: 0, cy: doorH / 2, w: doorW, h: doorH, doorColor: pal.door, trimColor: pal.trim },
            ...(W > 3 ? [{ type: 'window', cx: W * 0.3, cy: winY, w: winW, h: winH, glassColor: pal.glass }] : []),
          ]}
        />
      </group>

      {/* BACK WALL (z=L) — window center */}
      <group position={[W / 2, 0, L - WT / 2]} rotation={[0, Math.PI, 0]}>
        <WallWithOpenings
          length={W} height={H} wallT={WT} wallColor={wc} castShadow
          openings={[
            { type: 'window', cx: 0, cy: winY, w: winW, h: winH, glassColor: pal.glass },
          ]}
        />
      </group>

      {/* LEFT WALL (x=0) */}
      <group position={[WT / 2, 0, L / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <WallWithOpenings
          length={L} height={H} wallT={WT} wallColor={wc} castShadow
          openings={L > 3.5 ? [{ type: 'window', cx: L * 0.2, cy: winY, w: sideWinW, h: winH, glassColor: pal.glass }] : []}
        />
      </group>

      {/* RIGHT WALL (x=W) */}
      <group position={[W - WT / 2, 0, L / 2]} rotation={[0, Math.PI / 2, 0]}>
        <WallWithOpenings
          length={L} height={H} wallT={WT} wallColor={wc} castShadow
          openings={L > 3.5 ? [{ type: 'window', cx: -L * 0.2, cy: winY, w: sideWinW, h: winH, glassColor: pal.glass }] : []}
        />
      </group>

      {/* SKIRTING BOARDS */}
      {[[W / 2, 0.07, WT + 0.01, W, 0.12, 0.03],
        [W / 2, 0.07, L - WT - 0.01, W, 0.12, 0.03],
        [WT + 0.01, 0.07, L / 2, 0.03, 0.12, L - WT * 2],
        [W - WT - 0.01, 0.07, L / 2, 0.03, 0.12, L - WT * 2]].map(([x, y, z, bw, bh, bl], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[bw, bh, bl]} /><meshStandardMaterial color="#E8E4DE" roughness={0.48} />
        </mesh>
      ))}

      {/* CEILING LIGHT */}
      <mesh position={[W / 2, H - 0.1, L / 2]}>
        <cylinderGeometry args={[0.18, 0.22, 0.1, 12]} />
        <meshStandardMaterial color="#F8F0E0" emissive="#FFF8E0" emissiveIntensity={0.8} />
      </mesh>
      <pointLight position={[W / 2, H - 0.2, L / 2]} intensity={0.55} color="#FFF5E0" distance={Math.max(W, L) * 2.2} />

      {/* SELECTION GLOW */}
      {isSelected && (
        <mesh position={[W / 2, 0.008, L / 2]}>
          <boxGeometry args={[W + 0.1, 0.016, L + 0.1]} />
          <meshStandardMaterial color="#B8965A" transparent opacity={0.8} />
        </mesh>
      )}

      {/* ROOM LABEL */}
      <Text position={[W / 2, 0.16, L / 2]} fontSize={0.2} color={isSelected ? '#B8965A' : '#888080'}
        anchorX="center" anchorY="middle" rotation={[-Math.PI / 2, 0, 0]} renderOrder={10}>
        {room.name}
      </Text>

      {/* FURNITURE */}
      <RoomFurniture room={room} />
    </group>
  );
}

// ─────────────────────────────────────────────
// EXTERIOR SHELL — wraps exactly around rooms
// ─────────────────────────────────────────────
function ExteriorShell({ x0, x1, z0, z1, H, pal }) {
  const W = x1 - x0, L = z1 - z0;
  const ET = 0.16; // exterior wall thickness
  const cx = x0 + W / 2, cz = z0 + L / 2;

  return (
    <group position={[cx, H / 2, cz]}>
      {/* 4 exterior walls — thin shell */}
      <mesh position={[0, 0, -L / 2 - ET / 2]} castShadow receiveShadow>
        <boxGeometry args={[W + ET * 2, H, ET]} /><meshStandardMaterial color={pal.wall} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0, L / 2 + ET / 2]} castShadow receiveShadow>
        <boxGeometry args={[W + ET * 2, H, ET]} /><meshStandardMaterial color={pal.wallS} roughness={0.82} />
      </mesh>
      <mesh position={[-W / 2 - ET / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[ET, H, L]} /><meshStandardMaterial color={pal.wallS} roughness={0.82} />
      </mesh>
      <mesh position={[W / 2 + ET / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[ET, H, L]} /><meshStandardMaterial color={pal.wallS} roughness={0.82} />
      </mesh>

      {/* Foundation plinth */}
      <mesh position={[0, -H / 2 - 0.16, 0]} receiveShadow castShadow>
        <boxGeometry args={[W + 0.7, 0.32, L + 0.7]} /><meshStandardMaterial color="#B4ACA0" roughness={0.9} />
      </mesh>

      {/* Top trim band */}
      <mesh position={[0, H / 2 - 0.13, -L / 2 - 0.01]} castShadow>
        <boxGeometry args={[W + 0.3, 0.22, 0.16]} /><meshStandardMaterial color={pal.trim} roughness={0.5} />
      </mesh>

      {/* Corner pilasters */}
      {[[-W / 2, 0], [W / 2, 0]].map(([x, _], i) => (
        <mesh key={i} position={[x, 0, 0]} castShadow>
          <boxGeometry args={[0.18, H + 0.1, 0.18]} /><meshStandardMaterial color={pal.trim} roughness={0.48} />
        </mesh>
      ))}

      {/* Front door opening in exterior */}
      {/* (visual cutout — dark box) */}
      <mesh position={[0, -H / 2 + 1.2, -L / 2 - ET / 2]}>
        <boxGeometry args={[1.1, 2.4, ET + 0.04]} /><meshStandardMaterial color="#0A0A0A" roughness={1} />
      </mesh>

      {/* Front door frame exterior */}
      <mesh position={[0, -H / 2 + 1.2, -L / 2 - ET - 0.02]} castShadow>
        <boxGeometry args={[1.24, 2.54, 0.07]} /><meshStandardMaterial color={pal.trim} roughness={0.45} />
      </mesh>
      <mesh position={[0, -H / 2 + 1.2, -L / 2 - ET - 0.06]}>
        <boxGeometry args={[1.05, 2.38, 0.06]} /><meshStandardMaterial color={pal.door} roughness={0.4} />
      </mesh>

      {/* Steps */}
      {[0, 1, 2].map(i => (
        <mesh key={i} position={[0, -H / 2 + 0.08 + i * 0.15, -L / 2 - ET - 0.38 - i * 0.36]} receiveShadow>
          <boxGeometry args={[1.7 - i * 0.1, 0.15, 0.36]} /><meshStandardMaterial color="#C8C0B0" roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────
// ROOF — computed from exact room bounding box
// ─────────────────────────────────────────────
function Roof({ x0, x1, z0, z1, H, pal }) {
  // Roof sits EXACTLY at Y=H, spanning from x0 to x1, z0 to z1
  const W = x1 - x0;
  const L = z1 - z0;
  // Center of roof footprint
  const cx = x0 + W / 2;
  const cz = z0 + L / 2;
  const OH = 0.55; // overhang

  if (pal.roofType === 'flat') {
    return (
      <group position={[cx, H, cz]}>
        {/* Main slab */}
        <mesh position={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[W + OH * 2, 0.4, L + OH * 2]} />
          <meshStandardMaterial color={pal.roof} roughness={0.82} />
        </mesh>
        {/* Parapet walls */}
        {[
          [0, 0.7, -(L / 2 + OH * 0.5), W + OH * 2, 1.4, 0.28],
          [0, 0.7, L / 2 + OH * 0.5, W + OH * 2, 1.4, 0.28],
          [-(W / 2 + OH * 0.5), 0.7, 0, 0.28, 1.4, L + OH * 2],
          [W / 2 + OH * 0.5, 0.7, 0, 0.28, 1.4, L + OH * 2],
        ].map(([x, y, z, bw, bh, bl], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <boxGeometry args={[bw, bh, bl]} /><meshStandardMaterial color={pal.roof} roughness={0.78} />
          </mesh>
        ))}
      </group>
    );
  }

  if (pal.roofType === 'gabled') {
    const pH = Math.min(W * 0.38, 4.5);
    // Angle of each slope = atan2(pH, W/2)
    const ang = Math.atan2(pH, W / 2);
    // Slope length (hypotenuse)
    const sLen = Math.sqrt((W / 2) * (W / 2) + pH * pH);
    return (
      <group position={[cx, H, cz]}>
        {/* Left slope — pivot at ridge, tilt outward */}
        <mesh position={[-W / 4, pH / 2, 0]} rotation={[0, 0, ang]} castShadow>
          <boxGeometry args={[sLen + OH * 1.4, 0.22, L + OH * 2]} />
          <meshStandardMaterial color={pal.roof} roughness={0.76} />
        </mesh>
        {/* Right slope */}
        <mesh position={[W / 4, pH / 2, 0]} rotation={[0, 0, -ang]} castShadow>
          <boxGeometry args={[sLen + OH * 1.4, 0.22, L + OH * 2]} />
          <meshStandardMaterial color={pal.roof} roughness={0.76} />
        </mesh>
        {/* Ridge cap */}
        <mesh position={[0, pH + 0.05, 0]} castShadow>
          <boxGeometry args={[0.24, 0.18, L + OH * 2 + 0.1]} />
          <meshStandardMaterial color={pal.trim} roughness={0.6} />
        </mesh>
        {/* Gable end walls (triangular fill) */}
        {[-(L / 2 + OH * 0.5), L / 2 + OH * 0.5].map((z, i) => (
          <mesh key={i} position={[0, pH * 0.46, z]} castShadow>
            <boxGeometry args={[W + OH * 2 + 0.1, pH * 0.92, 0.24]} />
            <meshStandardMaterial color={pal.wallS} roughness={0.82} />
          </mesh>
        ))}
        {/* Eave / fascia boards */}
        {[-(L / 2 + OH * 0.5 + 0.06), L / 2 + OH * 0.5 + 0.06].map((z, i) => (
          <mesh key={i} position={[0, -0.14, z]} castShadow>
            <boxGeometry args={[W + OH * 2 + 0.2, 0.3, 0.2]} />
            <meshStandardMaterial color={pal.trim} roughness={0.62} />
          </mesh>
        ))}
      </group>
    );
  }

  if (pal.roofType === 'hip') {
    const pH = Math.min(Math.min(W, L) * 0.3, 3.5);
    const ridgeL = Math.max(L - W * 0.6, 0.6);
    const fAng = Math.atan2(pH, L / 2);
    const sAng = Math.atan2(pH, W / 2);
    const fLen = Math.sqrt((L / 2) ** 2 + pH ** 2);
    const sLen = Math.sqrt((W / 2) ** 2 + pH ** 2);
    return (
      <group position={[cx, H, cz]}>
        {/* Front / back slopes */}
        {[-1, 1].map((d, i) => (
          <mesh key={i} position={[0, pH / 2, d * L / 4]} rotation={[-d * fAng, 0, 0]} castShadow>
            <boxGeometry args={[W + OH * 2, 0.22, fLen + OH * 1.2]} />
            <meshStandardMaterial color={pal.roof} roughness={0.76} />
          </mesh>
        ))}
        {/* Side slopes */}
        {[-1, 1].map((d, i) => (
          <mesh key={i} position={[d * W / 4, pH / 2, 0]} rotation={[0, 0, d * sAng]} castShadow>
            <boxGeometry args={[sLen + OH * 1.2, 0.22, ridgeL]} />
            <meshStandardMaterial color={pal.roof} roughness={0.76} />
          </mesh>
        ))}
        {/* Ridge */}
        <mesh position={[0, pH + 0.05, 0]} castShadow>
          <boxGeometry args={[0.24, 0.16, ridgeL]} />
          <meshStandardMaterial color={pal.trim} roughness={0.58} />
        </mesh>
      </group>
    );
  }

  if (pal.roofType === 'shed') {
    const rise = 1.5;
    return (
      <group position={[cx, H, cz]}>
        <mesh position={[0, rise / 2, 0]} rotation={[Math.atan2(rise, L + OH * 2), 0, 0]} castShadow>
          <boxGeometry args={[W + OH * 2, 0.24, Math.sqrt(L ** 2 + rise ** 2) + OH * 2]} />
          <meshStandardMaterial color={pal.roof} roughness={0.48} metalness={0.4} />
        </mesh>
        {/* Fascia front */}
        <mesh position={[0, -0.1, -(L / 2 + OH * 0.6)]} castShadow>
          <boxGeometry args={[W + OH * 2, 0.28, 0.18]} />
          <meshStandardMaterial color={pal.trim} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    );
  }

  return null;
}

// ─────────────────────────────────────────────
// TREES
// ─────────────────────────────────────────────
function Tree({ p, s = 1, v = 0 }) {
  const tc = ['#7A6040', '#8A6838', '#6A5030'][v % 3];
  const lc = [['#5A8840', '#4A7030'], ['#3A7848', '#2A6838'], ['#6A7840', '#5A6830']][v % 3];
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 1.3, 0]} castShadow><cylinderGeometry args={[0.12, 0.18, 2.6, 8]} /><meshStandardMaterial color={tc} roughness={1} /></mesh>
      <mesh position={[0, 3.6, 0]} castShadow><sphereGeometry args={[1.6, 10, 10]} /><meshStandardMaterial color={lc[0]} roughness={1} /></mesh>
      <mesh position={[0.4, 4.5, 0.3]} castShadow><sphereGeometry args={[1.05, 10, 10]} /><meshStandardMaterial color={lc[1]} roughness={1} /></mesh>
    </group>
  );
}

// ─────────────────────────────────────────────
// FIRST-PERSON CONTROLLER
// ─────────────────────────────────────────────
function FPController({ active }) {
  const { camera, gl } = useThree();
  const keys = useRef({});
  const yaw = useRef(0);
  const pitch = useRef(0);
  const locked = useRef(false);

  useEffect(() => {
    if (!active) return;
    const onKey = (e, v) => { keys.current[e.code] = v; };
    const onMove = (e) => {
      if (!locked.current) return;
      yaw.current -= e.movementX * 0.0022;
      pitch.current = Math.max(-1.2, Math.min(1.2, pitch.current - e.movementY * 0.0022));
    };
    const onLock = () => { locked.current = !!document.pointerLockElement; };
    window.addEventListener('keydown', e => onKey(e, true));
    window.addEventListener('keyup', e => onKey(e, false));
    window.addEventListener('mousemove', onMove);
    document.addEventListener('pointerlockchange', onLock);
    return () => {
      window.removeEventListener('keydown', e => onKey(e, true));
      window.removeEventListener('keyup', e => onKey(e, false));
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('pointerlockchange', onLock);
    };
  }, [active]);

  useFrame((_, dt) => {
    if (!active) return;
    const spd = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 7 : 3.5;
    const dir = new THREE.Vector3();
    if (keys.current['KeyW'] || keys.current['ArrowUp'])    dir.z -= 1;
    if (keys.current['KeyS'] || keys.current['ArrowDown'])  dir.z += 1;
    if (keys.current['KeyA'] || keys.current['ArrowLeft'])  dir.x -= 1;
    if (keys.current['KeyD'] || keys.current['ArrowRight']) dir.x += 1;
    dir.normalize().multiplyScalar(spd * dt);
    dir.applyEuler(new THREE.Euler(0, yaw.current, 0));
    camera.position.addScaledVector(dir, 1);
    camera.position.y = 1.65;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
  });
  return null;
}

// ─────────────────────────────────────────────
// SCENE
// ─────────────────────────────────────────────
function Scene({ fpMode }) {
  const { currentDesign, selectedRoomId, setSelectedRoom } = useDesignStore();
  const rooms = currentDesign?.rooms || [];
  const style = currentDesign?.style || 'modern';
  const pal = PALETTES[style] || PALETTES.modern;

  // Compute bounding box once
  const bb = useMemo(() => {
    if (!rooms.length) return { x0: 0, x1: 12, z0: 0, z1: 10, H: 3 };
    const xs = rooms.flatMap(r => [r.positionX || 0, (r.positionX || 0) + (r.width || 4)]);
    const zs = rooms.flatMap(r => [r.positionZ || 0, (r.positionZ || 0) + (r.length || 4)]);
    return {
      x0: Math.min(...xs), x1: Math.max(...xs),
      z0: Math.min(...zs), z1: Math.max(...zs),
      H: Math.max(...rooms.map(r => r.height || 3)),
    };
  }, [rooms]);

  // Camera target = center of building
  const target = [(bb.x0 + bb.x1) / 2, bb.H / 2, (bb.z0 + bb.z1) / 2];

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.65} color="#FFF8F0" />
      <directionalLight
        position={[25, 40, 18]} intensity={1.55} color="#FFF5E8"
        castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-near={1} shadow-camera-far={150}
        shadow-camera-left={-55} shadow-camera-right={55}
        shadow-camera-top={55} shadow-camera-bottom={-55}
      />
      <directionalLight position={[-14, 20, -12]} intensity={0.3} color="#C8D8F0" />

      <Sky sunPosition={[100, 65, 20]} turbidity={3} rayleigh={0.6} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} /><meshStandardMaterial color={pal.gnd} roughness={1} />
      </mesh>

      {/* Grid (only in overhead mode) */}
      {!fpMode && <gridHelper args={[100, 100, '#C0BCB4', '#B4B0A8']} position={[0, 0.003, 0]} />}

      <ContactShadows position={[0, 0.01, 0]} opacity={0.38} scale={80} blur={2.5} far={20} />

      {/* INTERIOR ROOMS */}
      {rooms.map(room => (
        <RoomBox
          key={room.id} room={room}
          isSelected={selectedRoomId === room.id}
          onClick={() => setSelectedRoom(room.id)}
          pal={pal}
        />
      ))}

      {/* EXTERIOR SHELL */}
      {rooms.length > 0 && (
        <ExteriorShell x0={bb.x0} x1={bb.x1} z0={bb.z0} z1={bb.z1} H={bb.H} pal={pal} />
      )}

      {/* ROOF — aligned to exact bounding box */}
      {rooms.length > 0 && (
        <Roof x0={bb.x0} x1={bb.x1} z0={bb.z0} z1={bb.z1} H={bb.H} pal={pal} />
      )}

      {/* LANDSCAPE */}
      <Tree p={[bb.x0 - 5, 0, bb.z0 + 2]} s={0.9} v={0} />
      <Tree p={[bb.x1 + 4.5, 0, bb.z0 + 3]} s={1.1} v={1} />
      <Tree p={[bb.x0 - 4.5, 0, bb.z1 - 2]} s={0.78} v={2} />
      <Tree p={[bb.x1 + 3.5, 0, bb.z1 - 3]} s={0.88} v={0} />
      {[1, 2, 3].map(i => (
        <mesh key={i} position={[bb.x0 - 2, 0.42, bb.z0 + i * (bb.z1 - bb.z0) / 4]} castShadow>
          <sphereGeometry args={[0.48 + i * 0.06, 8, 8]} /><meshStandardMaterial color={i % 2 ? '#6A9050' : '#5A8040'} roughness={1} />
        </mesh>
      ))}

      {/* DRIVEWAY */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(bb.x0 + bb.x1) / 2, 0.014, bb.z0 - 3.5]} receiveShadow>
        <planeGeometry args={[2.6, 6]} /><meshStandardMaterial color="#C8C0B0" roughness={0.94} />
      </mesh>

      {/* FP controller */}
      {fpMode && <FPController active />}

      <fog attach="fog" args={['#EAE6DE', 65, 140]} />
    </>
  );
}

// ─────────────────────────────────────────────
// VIEWPORT — main export
// ─────────────────────────────────────────────
export default function Viewport3D() {
  const { viewMode, setViewMode } = useDesignStore();
  const [fpMode, setFpMode] = useState(false);
  const canvasRef = useRef();

  const MODES = [
    { id: '3d', label: '3D View' },
    { id: 'floorplan', label: 'Floor Plan' },
    { id: 'sunlight', label: 'Sunlight' },
    { id: 'thermal', label: 'Thermal' },
  ];

  const camProps = useMemo(() => {
    if (fpMode)                    return { position: [4, 1.65, 2], fov: 75 };
    if (viewMode === 'floorplan')  return { position: [6, 55, 6.01], fov: 32 };
    return { position: [26, 20, 26], fov: 44 };
  }, [viewMode, fpMode]);

  const enterFP = () => {
    setFpMode(true);
    setTimeout(() => canvasRef.current?.requestPointerLock(), 100);
  };
  const exitFP = () => {
    setFpMode(false);
    document.exitPointerLock?.();
  };

  useEffect(() => {
    const h = e => { if (e.key === 'Escape' && fpMode) exitFP(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [fpMode]);

  return (
    <div className={styles.viewport}>
      {/* Mode bar */}
      <div className={styles.modeBar}>
        {!fpMode && MODES.map(m => (
          <button key={m.id}
            className={styles.modeBtn + (viewMode === m.id ? ' ' + styles.modeBtnActive : '')}
            onClick={() => setViewMode(m.id)}
          >{m.label}</button>
        ))}
        {!fpMode && <div className={styles.modeSep} />}
        {fpMode
          ? <button className={styles.fpExit} onClick={exitFP}>✕ Exit Walk Mode</button>
          : <button className={styles.fpEnter} onClick={enterFP}>👁 Walk Inside</button>
        }
      </div>

      {/* FP instructions overlay */}
      {fpMode && (
        <div className={styles.fpOverlay}>
          <div className={styles.crosshair}>+</div>
          <div className={styles.fpTip}>Click to look · WASD Move · Shift Sprint · Esc Exit</div>
        </div>
      )}

      <Canvas
        ref={canvasRef}
        shadows
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        className={styles.canvas}
        onClick={() => { if (fpMode && !document.pointerLockElement) canvasRef.current?.requestPointerLock(); }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault {...camProps} near={0.1} far={500} />
          {!fpMode && (
            <OrbitControls
              enablePan enableZoom enableRotate
              minDistance={3} maxDistance={130}
              maxPolarAngle={viewMode === 'floorplan' ? 0.001 : Math.PI / 2.04}
              target={[6, 3, 6]}
              dampingFactor={0.07} enableDamping
            />
          )}
          <Scene fpMode={fpMode} />
        </Suspense>
      </Canvas>

      {!fpMode && (
        <>
          <div className={styles.controls}>
            <span className={styles.controlTip}>🖱 Drag: Rotate · Scroll: Zoom · Right-drag: Pan · Click room to select</span>
          </div>
          <div className={styles.compass}>
            <span className={styles.compassN}>N</span>
            <span className={styles.compassS}>S</span>
          </div>
        </>
      )}
    </div>
  );
}
