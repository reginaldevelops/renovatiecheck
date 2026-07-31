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
  const { camera } = useThree();
  const target = useMemo(
    () => toTarget(active, overview, grootte, interactive),
    [active, overview, grootte, interactive],
  );

  const look = useRef(new THREE.Vector3(target.lookAt.x, target.lookAt.y, target.lookAt.z));
  const desiredPos = useRef(
    new THREE.Vector3(target.position.x, target.position.y, target.position.z),
  );
  const desiredLook = useRef(
    new THREE.Vector3(target.lookAt.x, target.lookAt.y, target.lookAt.z),
  );

  useEffect(() => {
    desiredPos.current.set(target.position.x, target.position.y, target.position.z);
    desiredLook.current.set(target.lookAt.x, target.lookAt.y, target.lookAt.z);
  }, [target]);

  const prevGrootte = useRef(grootte);
  useEffect(() => {
    if (prevGrootte.current === grootte) return;
    prevGrootte.current = grootte;
    camera.position.set(target.position.x, target.position.y, target.position.z);
    look.current.set(target.lookAt.x, target.lookAt.y, target.lookAt.z);
    camera.lookAt(look.current);
  }, [grootte, camera, target]);

  useFrame((_, dt) => {
    const t = 1 - Math.exp(-3.2 * dt);
    camera.position.lerp(desiredPos.current, t);
    look.current.lerp(desiredLook.current, t);
    camera.lookAt(look.current);
  });

  return null;
}
