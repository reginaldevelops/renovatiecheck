"use client";

import { useCursor } from "@react-three/drei";
import { useState, type ReactNode } from "react";
import type { ConfigOnderdeelKey } from "@/lib/configurator/types";
import { accent } from "./materials";

interface SelectableProps {
  id: ConfigOnderdeelKey;
  active: boolean;
  interactive: boolean;
  onSelect: (id: ConfigOnderdeelKey) => void;
  children: ReactNode;
}

export function Selectable({
  id,
  active,
  interactive,
  onSelect,
  children,
}: SelectableProps) {
  const [hovered, setHovered] = useState(false);
  useCursor(interactive && hovered, "pointer", "auto");

  return (
    <group
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <group
        userData={{ onderdeel: id }}
        // slight lift on hover for feedback
        position={[0, hovered && interactive ? 0.008 : 0, 0]}
      >
        {children}
      </group>

      {(active || (hovered && interactive)) && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.22, 0.3, 48]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={active ? 0.9 : 0.4}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
