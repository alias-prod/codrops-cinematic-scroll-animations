import { Suspense, useLayoutEffect, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Color, InstancedMesh, Matrix4, PerspectiveCamera, SRGBColorSpace, TextureLoader } from 'three';
import { SceneGuard, Tower } from './building-explorer';
import { project } from '../lib/residences';

export type TourCamera = { progress: number; invalidate?: () => void };
type Props = { rig: RefObject<TourCamera> };
const noSelection = () => {};
const shots = [
  { bearing: 32, radius: 1.79, eye: .31, target: .50 },
  { bearing: -39, radius: .95, eye: .18, target: .40 },
  { bearing: -105, radius: .94, eye: .84, target: .71 },
  { bearing: -155, radius: 1.29, eye: 1.23, target: .73 },
];

function Camera({ rig }: Props) {
  const { invalidate } = useThree();
  useLayoutEffect(() => {
    rig.current.invalidate = invalidate;
    invalidate();
    const current = rig.current;
    return () => { delete current.invalidate; };
  }, [rig, invalidate]);
  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const s = rig.current.progress * (shots.length - 1);
    const i = Math.min(Math.floor(s), shots.length - 2);
    const a = shots[i], b = shots[i + 1];
    const t = s - i, f = t * t * (3 - 2 * t);
    const mix = (key: keyof typeof a) => a[key] + (b[key] - a[key]) * f;
    const angle = mix('bearing') * Math.PI / 180;
    const height = project.levels * 1.02 + 2.4;
    const portrait = size.width / size.height < .85;
    const distance = Math.max(height, 16) * mix('radius') * (portrait ? 1.23 : 1);
    camera.position.set(Math.sin(angle) * distance, height * mix('eye'), Math.cos(angle) * distance);
    camera.lookAt(0, height * mix('target'), 0);
    camera.setViewOffset(size.width, size.height, portrait ? 0 : -size.width * .18, portrait ? size.height * .08 : 0, size.width, size.height);
  });
  return null;
}

function WindowBands() {
  const texture = useLoader(TextureLoader, '/img/solaya-bays.webp');
  const ref = useRef<InstancedMesh>(null!);
  const invalidate = useThree(s => s.invalidate);
  useLayoutEffect(() => {
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    const matrix = new Matrix4(), tint = new Color();
    for (let i = 0; i < project.levels; i++) {
      const penthouse = i >= project.levels - 2;
      matrix.makeScale(penthouse ? 7.02 : 8.02, .93, penthouse ? 4.32 : 5.12);
      matrix.setPosition(0, 2.27 + i * 1.02, 0);
      ref.current.setMatrixAt(i, matrix);
      const brightness = penthouse ? 3.4 : .98 + .57 * (.5 + .5 * Math.sin(i * 2.41));
      ref.current.setColorAt(i, tint.setScalar(brightness));
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
    invalidate();
  }, [texture, invalidate]);
  return <instancedMesh ref={ref} args={[undefined, undefined, project.levels]}>
    <boxGeometry /><meshBasicMaterial map={texture} color="#ffdaab" />
  </instancedMesh>;
}

export default function TourCanvas({ rig }: Props) {
  return <SceneGuard fallback={null}>
    <Canvas frameloop="demand" dpr={[1, 1.5]} gl={{ antialias: true, alpha: false }} camera={{ fov: 40, near: .3, far: 400 }} fallback={null}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => { gl.domElement.style.visibility = 'hidden'; }, { once: true })}>
      <color attach="background" args={['#0a0a0a']} />
      <fog attach="fog" args={['#0a0a0a', 40, 103]} />
      <hemisphereLight args={['#dce5e4', '#6b6055', 1.45]} />
      <directionalLight position={[-18, 28, 18]} color="#ffe5bf" intensity={3.4} />
      <directionalLight position={[12, 13, -8]} color="#c5e1ed" intensity={2} />
      <Camera rig={rig} />
      <Tower floor={0} choose={noSelection} />
      <Suspense fallback={null}><WindowBands /></Suspense>
    </Canvas>
  </SceneGuard>;
}
