import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float, RoundedBox } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { Group, CatmullRomCurve3, Vector3 } from "three";
const gold = "#c5985d";
function Bar({
  x,
  y,
  w,
  h,
  c = gold,
  r = 0,
  z = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  c?: string;
  r?: number;
  z?: number;
}) {
  return (
    <RoundedBox
      args={[w, h, 0.12]}
      rotation-z={r}
      radius={0.03}
      position={[x, y, z]}
    >
      <meshStandardMaterial color={c} metalness={0.76} roughness={0.24} />
    </RoundedBox>
  );
}
function Set() {
  const g = useRef<Group>(null),
    reduce = useReducedMotion();
  useFrame(({ pointer }) => {
    if (!reduce && g.current) {
      g.current.rotation.y += (pointer.x * 0.18 - g.current.rotation.y) * 0.06;
      g.current.rotation.x += (-pointer.y * 0.28 - g.current.rotation.x) * 0.06;
    }
  });
  return (
    <group ref={g}>
      <Float
        speed={reduce ? 0 : 2}
        rotationIntensity={0.45}
        floatIntensity={0.45}
      >
        <group position={[-3.6, 0, 0]} rotation-z={-0.42}>
          {[-1, 1].map((i) => (
            <group key={i} rotation-z={i * 0.24} position-z={i * 0.064}>
              <mesh position={[0, -0.87, 0]}>
                <torusGeometry args={[0.22, 0.053, 10, 36]} />
                <meshStandardMaterial
                  color="#ded7cc"
                  metalness={0.86}
                  roughness={0.2}
                />
              </mesh>
              <Bar x={0} y={-0.3} w={0.096} h={0.76} c="#aaa" />
              <mesh position={[0, 0.64, 0]}>
                <coneGeometry args={[0.105, 1.34, 12]} />
                <meshStandardMaterial
                  color="#ddd"
                  metalness={0.88}
                  roughness={0.17}
                />
              </mesh>
            </group>
          ))}
          <mesh position-z={0.13}>
            <sphereGeometry args={[0.105]} />
            <meshStandardMaterial color={gold} />
          </mesh>
        </group>
        <group position={[-1.36, 0, 0]} rotation-z={0.34}>
          <Bar x={-0.37} y={0} h={2.25} w={0.15} />
          {Array.from({ length: 19 }, (_, i) => (
            <Bar key={i} x={0} y={i * 0.12 - 1.08} w={0.81} h={0.052} />
          ))}
        </group>
        <group position={[1.1, 0.25, 0]} rotation-z={-0.34}>
          <Bar x={0.11} y={-0.65} h={1.32} w={0.34} c="#2b1812" r={0.13} />
          <Bar x={0.13} y={-0.65} h={0.18} w={0.35} z={0.02} />
          {[0, 0.63, -0.87].map((x, i) => (
            <mesh key={x} rotation-z={Math.PI / 2} position={[x, 0.28, 0]}>
              <cylinderGeometry
                args={[
                  [0.38, 0.49, 0.19][i],
                  [0.48, 0.49, 0.38][i],
                  [1.15, 0.14, 0.62][i],
                  32,
                ]}
              />
              <meshStandardMaterial
                color={i === 1 ? gold : "#2b1812"}
                metalness={0.55}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
        <group position={[3.55, -0.22, 0]} rotation-z={0.16}>
          {[0, 0.72, 0.91, 1.11].map((y, i) => (
            <mesh key={i} position-y={y}>
              <cylinderGeometry
                args={[
                  [0.44, 0.21, 0.088, 0.26][i],
                  [0.44, 0.38, 0.088, 0.26][i],
                  [1.25, 0.22, 0.25, 0.16][i],
                  40,
                ]}
              />
              <meshStandardMaterial
                color={i === 0 ? "#833f19" : gold}
                metalness={0.6}
                roughness={0.26}
              />
            </mesh>
          ))}
          <Bar x={0.24} y={1.11} h={0.083} w={0.5} />
          <Bar x={0} y={0} h={0.5} w={0.63} z={0.42} c="#efd9b8" />
        </group>
      </Float>
      {[0, 1, 2].map((i) => (
        <mesh key={i}>
          <tubeGeometry
            args={[
              new CatmullRomCurve3(
                [-5, -3, -1, 1, 3, 5].map(
                  (x) =>
                    new Vector3(
                      x,
                      0.35 * Math.sin(x + i * 0.3) - 0.76 + i * 0.12,
                      -1,
                    ),
                ),
              ),
              64,
              0.009,
              6,
              false,
            ]}
          />
          <meshStandardMaterial color={gold} />
        </mesh>
      ))}
    </group>
  );
}
export default function Tools() {
  return (
    <Canvas
      dpr={[1, 1.4]}
      orthographic
      camera={{ zoom: 39, position: [0, 0, 10] }}
      onCreated={({ camera, size }) => {
        camera.zoom = size.width / 10.6;
        camera.updateProjectionMatrix();
      }}
      fallback={<span>Hair design & beauty</span>}
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[4, 6, 3]} intensity={3} />
      <Environment resolution={64}>
        <Lightformer position={[0, 4, 1]} scale={8} intensity={3} />
        <Lightformer position={[-4, -2, 1]} scale={5} intensity={2} />
      </Environment>
      <Set />
    </Canvas>
  );
}
