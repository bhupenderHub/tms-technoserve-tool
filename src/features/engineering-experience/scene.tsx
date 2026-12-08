"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { Group, OrthographicCamera, type Object3D } from "three";
import type { OrbitControls as OrbitControlsInstance } from "three-stdlib";
import { animate } from "motion";
import { motionTiming } from "@/lib/home-motion";
import { blendPose, type AssemblyPose } from "./assembly";
import { cameras, type CameraView, type Finish, type PartId, type ViewMode } from "./config";
import type { LoadedMould } from "./model";
import { makeShadow, StudioLighting } from "./studio";

export type CameraRequest = { view: CameraView; revision: number; zoom: number };

type SceneProps = {
  model: LoadedMould;
  target: AssemblyPose;
  mode: ViewMode;
  finish: Finish;
  selection: PartId | null;
  camera: CameraRequest;
  visible: boolean;
  immediate: boolean;
  onSelect: (part: PartId) => void;
  onOrbit: () => void;
  onContextLoss: () => void;
};

function setZoom(camera: OrthographicCamera, zoom: number) {
  if (Math.abs(camera.zoom - zoom) <= .01) return;
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
}

function SceneContents({ model, target, mode, finish, selection, camera: request, visible, immediate, onSelect, onOrbit, onContextLoss }: SceneProps) {
  const { camera, gl, invalidate, size } = useThree();
  const controls = useRef<OrbitControlsInstance>(null);
  const pose = useRef(target);
  const floor = useRef<Group>(null);
  const pin = useRef<Group>(null);
  const shadow = useMemo(() => makeShadow(), []);
  const config = cameras[request.view];
  const selectedPart = model.groups.find(group => group.part.id === selection);

  useEffect(() => () => shadow.dispose(), [shadow]);

  useEffect(() => {
    const canvas = gl.domElement;
    function lost(event: Event) {
      event.preventDefault();
      onContextLoss();
    }
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onContextLoss]);

  useEffect(() => {
    model.setAppearance(mode, finish, selection);
    invalidate();
  }, [model, mode, finish, selection, invalidate]);

  const { revision } = request;
  useEffect(() => {
    if (!controls.current) return;
    camera.position.set(...config.position);
    controls.current.target.set(...config.target);
    controls.current.update();
    invalidate();
  }, [camera, config, revision, invalidate]);

  useEffect(() => {
    if (!visible || immediate) {
      pose.current = target;
      invalidate();
      return;
    }
    const start = pose.current;
    const tween = animate(0, 1, {
      duration: motionTiming.scene / 1000,
      ease: motionTiming.ease,
      onUpdate: progress => {
        pose.current = blendPose(start, target, progress);
        invalidate();
      },
    });
    return () => tween.stop();
  }, [target, visible, immediate, invalidate]);

  useFrame(() => {
    const current = pose.current;
    model.applyPose(current);

    if (selectedPart && pin.current) {
      const { node, centre, base, part } = selectedPart;
      pin.current.position.set(centre.x + node.position.x - base.x, centre.y + node.position.y - base.y, centre.z + .18);
      pin.current.visible = !part.product || node.visible;
    }

    if (floor.current) floor.current.position.y = -1.46 - current.separation * 3.32;

    const height = config.span + current.separation * config.spread + current.open * 1.9;
    const width = 5.05 + current.reveal * 4.5;
    setZoom(camera as OrthographicCamera, Math.min(size.height / height, size.width / width) * request.zoom);
  });

  function pick(event: ThreeEvent<MouseEvent>) {
    if (event.delta > 4) return;
    let current: Object3D | null = event.object;
    while (current && !current.userData.partId) current = current.parent;
    if (current?.userData.partId) {
      event.stopPropagation();
      onSelect(current.userData.partId as PartId);
    }
  }

  return (
    <>
      <StudioLighting />
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping={false}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={.025}
        maxPolarAngle={2.51}
        rotateSpeed={.6}
        onStart={onOrbit}
      />
      <group ref={floor}>
        <gridHelper args={[16, 28, "#416174", "#263d50"]} />
        <mesh position={[0, .021, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.1, 5.7]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={mode === "blueprint" ? .3 : .9} />
        </mesh>
      </group>
      <primitive object={model.scene} onClick={pick} dispose={null} />
      {selectedPart && (
        <group ref={pin}>
          <Html center style={{ pointerEvents: "none" }} zIndexRange={[1, 0]}>
            <span className="engineering-annotation" aria-hidden="true">{selectedPart.part.name}</span>
          </Html>
        </group>
      )}
    </>
  );
}

export function EngineeringScene(props: SceneProps) {
  return (
    <Canvas
      aria-hidden="true"
      orthographic
      camera={{ position: cameras.iso.position, near: .1, far: 75 }}
      dpr={[1, 1.4]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      frameloop={props.visible ? "demand" : "never"}
    >
      <SceneContents {...props} />
    </Canvas>
  );
}
