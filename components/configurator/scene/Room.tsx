"use client";

import { useMemo } from "react";
import type { BadkamerConfig, ConfigOnderdeelKey } from "@/lib/configurator/types";
import { roomSize } from "@/lib/configurator/camera";
import {
  getFloorTexture,
  getWallTileTexture,
  wallPaint,
} from "./materials";
import { Selectable } from "./Selectable";

interface RoomProps {
  config: BadkamerConfig;
  active: ConfigOnderdeelKey | null;
  interactive: boolean;
  onSelect: (id: ConfigOnderdeelKey) => void;
}

export function Room({ config, active, interactive, onSelect }: RoomProps) {
  const { width, depth, height } = roomSize[config.badkamerGrootte];
  const wallH = config.onderdelen.wandTegels.hoogte === "plafond" ? height : 1.2;

  const floorMap = useMemo(
    () =>
      getFloorTexture(
        config.onderdelen.vloerTegels.type,
        Math.max(2, width * 1.4),
        Math.max(2, depth * 1.4),
      ),
    [config.onderdelen.vloerTegels.type, width, depth],
  );

  const tileMap = useMemo(
    () => getWallTileTexture(Math.max(2, width * 1.5), Math.max(2, wallH * 1.6)),
    [width, wallH],
  );

  const tileMapSide = useMemo(
    () => getWallTileTexture(Math.max(2, depth * 1.5), Math.max(2, wallH * 1.6)),
    [depth, wallH],
  );

  return (
    <group>
      {/* Floor */}
      <Selectable
        id="vloerTegels"
        active={active === "vloerTegels"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[width, depth]} />
          <meshStandardMaterial map={floorMap} roughness={0.85} metalness={0.05} />
        </mesh>
      </Selectable>

      {/* Walls (paint + tile band) as one selectable */}
      <Selectable
        id="wandTegels"
        active={active === "wandTegels"}
        interactive={interactive}
        onSelect={onSelect}
      >
        {/* Back wall paint */}
        <mesh position={[0, height / 2, -depth / 2]} receiveShadow>
          <boxGeometry args={[width, height, 0.06]} />
          <meshStandardMaterial color={wallPaint} roughness={0.9} />
        </mesh>
        {/* Left wall paint */}
        <mesh position={[-width / 2, height / 2, 0]} receiveShadow>
          <boxGeometry args={[0.06, height, depth]} />
          <meshStandardMaterial color={wallPaint} roughness={0.9} />
        </mesh>
        {/* Right wall paint */}
        <mesh position={[width / 2, height / 2, 0]} receiveShadow>
          <boxGeometry args={[0.06, height, depth]} />
          <meshStandardMaterial color={wallPaint} roughness={0.9} />
        </mesh>

        {/* Tile bands */}
        <mesh position={[0, wallH / 2, -depth / 2 + 0.035]}>
          <boxGeometry args={[width - 0.02, wallH, 0.02]} />
          <meshStandardMaterial map={tileMap} roughness={0.55} />
        </mesh>
        <mesh position={[-width / 2 + 0.035, wallH / 2, 0]}>
          <boxGeometry args={[0.02, wallH, depth - 0.02]} />
          <meshStandardMaterial map={tileMapSide} roughness={0.55} />
        </mesh>
        <mesh position={[width / 2 - 0.035, wallH / 2, 0]}>
          <boxGeometry args={[0.02, wallH, depth - 0.02]} />
          <meshStandardMaterial map={tileMapSide} roughness={0.55} />
        </mesh>
      </Selectable>

      {/* Ceiling edge strip for depth */}
      <mesh position={[0, height, -depth / 2 + 0.2]} receiveShadow>
        <boxGeometry args={[width, 0.04, 0.4]} />
        <meshStandardMaterial color="#eef2f5" roughness={1} />
      </mesh>
    </group>
  );
}
