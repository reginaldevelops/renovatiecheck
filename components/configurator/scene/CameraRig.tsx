"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  focusCamera,
  overviewCamera,
  type CameraTarget,
} from "@/lib/configurator/camera";
import type { BadkamerGrootte, ConfigOnderdeelKey } from "@/lib/configurator/types";

interface CameraRigProps {
  active: ConfigOnderdeelKey | null;
  overview: boolean;
  grootte: BadkamerGrootte;
  interactive: boolean;
}

function toTarget(
  active: ConfigOnderdeelKey | null,
  overview: boolean,
  grootte: BadkamerGrootte,
  interactive: boolean,
): CameraTarget {
  if (!interactive || overview || !active) {
    return overviewCamera(grootte);
  }
  return focusCamera(active, grootte);
}

export function CameraRig({
  active,
  overview,
  grootte,
  interactive,
}: CameraRigProps) {
  const { camera, gl } = useThree();
  const target = useMemo(
    () => toTarget(active, overview, grootte, interactive),
    [active, overview, grootte, interactive],
  );

  const look = useRef(new THREE.Vector3(target.lookAt.x, target.lookAt.y, target.lookAt.z));
  const basePos = useRef(
    new THREE.Vector3(target.position.x, target.position.y, target.position.z),
  );
  const baseLook = useRef(
    new THREE.Vector3(target.lookAt.x, target.lookAt.y, target.lookAt.z),
  );
  /** 1 = default framing; lower = closer; higher = further out. */
  const zoomMul = useRef(1);
  const desiredPos = useRef(new THREE.Vector3());
  const offset = useRef(new THREE.Vector3());

  useEffect(() => {
    basePos.current.set(target.position.x, target.position.y, target.position.z);
    baseLook.current.set(target.lookAt.x, target.lookAt.y, target.lookAt.z);
    zoomMul.current = 1;
  }, [target]);

  useEffect(() => {
    const el = gl.domElement;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const next = zoomMul.current + event.deltaY * 0.0012;
      zoomMul.current = THREE.MathUtils.clamp(next, 0.72, 1.75);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [gl]);

  const prevGrootte = useRef(grootte);
  useEffect(() => {
    if (prevGrootte.current === grootte) return;
    prevGrootte.current = grootte;
    camera.position.set(target.position.x, target.position.y, target.position.z);
    look.current.set(target.lookAt.x, target.lookAt.y, target.lookAt.z);
    camera.lookAt(look.current);
    zoomMul.current = 1;
  }, [grootte, camera, target]);

  useFrame((_, dt) => {
    const t = 1 - Math.exp(-3.2 * dt);
    offset.current
      .subVectors(basePos.current, baseLook.current)
      .multiplyScalar(zoomMul.current);
    desiredPos.current.copy(baseLook.current).add(offset.current);
    camera.position.lerp(desiredPos.current, t);
    look.current.lerp(baseLook.current, t);
    camera.lookAt(look.current);
  });

  return null;
}
