"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useConfigurator } from "../ConfiguratorProvider";
import { CameraRig } from "./CameraRig";
import { Fixtures } from "./Fixtures";
import { Room } from "./Room";

function Scene() {
  const {
    config,
    activeOnderdeel,
    setActiveOnderdeel,
    cameraOverview,
    step,
  } = useConfigurator();

  const interactive = step === "ontwerp";

  return (
    <>
      <color attach="background" args={["#e8eef3"]} />
      <fog attach="fog" args={["#e8eef3", 9, 20]} />

      <ambientLight intensity={0.62} />
      <directionalLight
        position={[4, 7, 3]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[-3, 3, 2]} intensity={0.35} />
      <hemisphereLight intensity={0.4} groundColor="#c9d2da" />

      <CameraRig
        active={activeOnderdeel}
        overview={cameraOverview}
        grootte={config.badkamerGrootte}
        interactive={interactive}
      />

      <group>
        <Room
          config={config}
          active={activeOnderdeel}
          interactive={interactive}
          onSelect={setActiveOnderdeel}
        />
        <Fixtures
          config={config}
          active={activeOnderdeel}
          interactive={interactive}
          onSelect={setActiveOnderdeel}
        />
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.38}
          scale={12}
          blur={2.2}
          far={4}
        />
      </group>
    </>
  );
}

export default function BathroomCanvas() {
  return (
    <Canvas
      className="h-full w-full touch-none"
      shadows
      dpr={[1, 1.75]}
      camera={{ fov: 42, near: 0.1, far: 40, position: [2.2, 2.1, 3.2] }}
      gl={{ antialias: true, toneMappingExposure: 1.05 }}
    >
      <Scene />
    </Canvas>
  );
}
