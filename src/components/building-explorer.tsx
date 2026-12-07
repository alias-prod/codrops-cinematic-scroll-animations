import {
  Component,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  BoxGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ArrowRight, Move, Minus, Plus } from "lucide-react";
import { project } from "../lib/residences";
import { LightweightTower } from "./lightweight-tower";

type Piece = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  level: number;
};
export function Tower({
  floor,
  choose,
}: {
  floor: number;
  choose: (n: number) => void;
}) {
  const ref = useRef<InstancedMesh>(null!);
  const invalidate = useThree((s) => s.invalidate);
  const geo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.055), []);
  const material = useMemo(
    () => new MeshStandardMaterial({ roughness: 0.55, metalness: 0.12 }),
    [],
  );
  const pieces = useMemo(() => {
    const p: Piece[] = [];
    const add = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: string,
      level = 0,
    ) => p.push({ x, y, z, w, h, d, color, level });
    add(0, 0.23, 0, 12, 0.46, 8.8, "#d5c7b1");
    add(0, 1, 0, 9.7, 1.1, 6.3, "#a7bcb8");
    add(0, 1.63, 0, 11, 0.23, 7.1, "#f4ebdb");
    for (let i = 1; i <= project.levels; i++) {
      const y = 1.75 + (i - 1) * 1.02;
      const w = i > project.levels - 2 ? 7.5 : 8.5;
      const d = i > project.levels - 2 ? 4.8 : 5.6;
      add(0, y, 0, w + 0.85, 0.17, d + 0.85, "#f5eee0", i);
      add(0, y + 0.52, 0, w - 0.5, 0.95, d - 0.5, "#77a6aa", i);
      for (let j = 0; j < 7; j++) {
        const x = (j / 6 - 0.5) * (w - 0.75);
        for (const side of [-1, 1])
          add(
            x,
            y + 0.52,
            (side * (d - 0.48)) / 2,
            0.078,
            0.94,
            0.12,
            "#b9a380",
            i,
          );
      }
      for (const side of [-1, 1]) {
        add(
          0,
          y + 0.29,
          (side * (d + 0.58)) / 2,
          w + 0.5,
          0.22,
          0.07,
          "#b4d0cd",
          i,
        );
        add(
          0,
          y + 0.41,
          (side * (d + 0.58)) / 2,
          w + 0.5,
          0.045,
          0.08,
          "#e1dac8",
          i,
        );
        add(
          (side * (w + 0.56)) / 2,
          y + 0.29,
          0,
          0.07,
          0.22,
          d + 0.5,
          "#b4d0cd",
          i,
        );
        for (let j = 0; j < 4; j++)
          add(
            (side * (w - 0.48)) / 2,
            y + 0.52,
            (j / 3 - 0.5) * (d - 0.8),
            0.12,
            0.95,
            0.09,
            "#b9a380",
            i,
          );
      }
      if (i % 3 === 0)
        add(w * 0.29, y + 0.23, d * 0.48, 0.98, 0.22, 0.38, "#688465", i);
    }
    const roof = 1.75 + project.levels * 1.02;
    add(0, roof, 0, 8.2, 0.25, 5.55, "#f4ebdb");
    add(-0.5, roof + 0.38, -0.3, 5.9, 0.55, 3.1, "#d7c8b4");
    add(-2, 0.51, 3.55, 4.3, 0.07, 1, "#6dbdbb");
    return p;
  }, []);
  useLayoutEffect(() => {
    const m = new Matrix4(),
      c = new Color();
    pieces.forEach((p, i) => {
      m.makeScale(p.w, p.h, p.d).setPosition(p.x, p.y, p.z);
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, c.set(floor > 0 && p.level === floor ? "#c89848" : p.color));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
    invalidate();
  }, [pieces, floor, invalidate]);
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5 || e.instanceId === undefined) return;
    const n = pieces[e.instanceId]?.level;
    if (n) choose(n);
  };
  return (
    <instancedMesh
      ref={ref}
      args={[geo, material, pieces.length]}
      onClick={click}
    />
  );
}
function Waterfront() {
  const platform = useMemo(() => new BoxGeometry(1, 1, 1), []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 0]}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#99cbc9" />
      </mesh>
      <mesh position={[0, -0.1, -3]} scale={[32, 0.3, 21]} geometry={platform}>
        <meshStandardMaterial color="#dad3bc" />
      </mesh>
      {[-12, -9, 10, 13].map((x, i) => (
        <group key={x} position={[x, 0, i % 2 ? 4 : -7]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 1.6, 8]} />
            <meshStandardMaterial color="#9b8465" />
          </mesh>
          <mesh position={[0, 1.9, 0]} scale={[1, 0.8, 1]}>
            <icosahedronGeometry args={[0.92, 1]} />
            <meshStandardMaterial color="#799474" />
          </mesh>
        </group>
      ))}
    </>
  );
}
export class SceneGuard extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function supportsGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
export default function BuildingExplorer({
  floor,
  setFloor,
  onChoose,
}: {
  floor: number;
  setFloor: (n: number) => void;
  onChoose: () => void;
}) {
  const [webgl, setWebgl] = useState(supportsGL);
  const fallback = <LightweightTower floor={floor} choose={setFloor} />;
  const mid = project.levels * 0.51 + 1.5,
    dist = Math.max(project.levels, 14);
  return (
    <div className="explorer">
      <div className="model-window">
        {webgl ? (
          <SceneGuard fallback={fallback}>
            <Canvas
              frameloop="demand"
              dpr={[1, 1.5]}
              camera={{
                position: [dist * 1.25, mid + dist * 0.48, dist * 1.75],
                fov: 39,
                near: 0.1,
                far: 400,
              }}
              onCreated={({ gl }) =>
                gl.domElement.addEventListener(
                  "webglcontextlost",
                  () => setWebgl(false),
                  { once: true },
                )
              }
            >
              <color attach="background" args={["#dcebea"]} />
              <fog attach="fog" args={["#dcebea", 60, 140]} />
              <hemisphereLight args={["#fff9ec", "#a3b4b0", 2.2]} />
              <directionalLight position={[-18, 32, 16]} intensity={2.5} />
              <Tower floor={floor} choose={setFloor} />
              <Waterfront />
              <OrbitControls
                makeDefault
                target={[0, mid, 0]}
                enablePan={false}
                minDistance={dist * 0.8}
                maxDistance={dist * 3.5}
                minPolarAngle={0.35}
                maxPolarAngle={Math.PI * 0.51}
              />
            </Canvas>
          </SceneGuard>
        ) : (
          fallback
        )}
        <span className="model-tag">
          Level {String(floor).padStart(2, "0")}
        </span>
      </div>
      <div className="model-toolbar">
        <div>
          <p>
            <Move size={15} /> Drag to orbit · Click a floor
          </p>
          <small>Concept massing model, not a survey plan.</small>
        </div>
        <div className="stepper">
          <button
            aria-label="Lower floor"
            disabled={floor === 1}
            onClick={() => setFloor(floor - 1)}
          >
            <Minus size={15} />
          </button>
          <label>
            Level{" "}
            <select
              aria-label="Building level"
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
            >
              {Array.from({ length: project.levels }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <button
            aria-label="Higher floor"
            disabled={floor === project.levels}
            onClick={() => setFloor(floor + 1)}
          >
            <Plus size={15} />
          </button>
        </div>
        <button className="primary-button" onClick={onChoose}>
          Design this level <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
