"use client";

import { useMemo } from "react";
import type { BadkamerConfig, ConfigOnderdeelKey } from "@/lib/configurator/types";
import { getRoomLayout } from "@/lib/configurator/layout";
import {
  chrome,
  matteBlack,
  porcelain,
  wood,
} from "./materials";
import { Selectable } from "./Selectable";

interface FixturesProps {
  config: BadkamerConfig;
  active: ConfigOnderdeelKey | null;
  interactive: boolean;
  onSelect: (id: ConfigOnderdeelKey) => void;
}

export function Fixtures({
  config,
  active,
  interactive,
  onSelect,
}: FixturesProps) {
  const o = config.onderdelen;
  const layout = useMemo(() => getRoomLayout(config), [config]);
  const isLuxe = o.wastafel.design === "luxe";
  const wastafelW = layout.wastafelWidthM;
  const doucheSize = layout.doucheSize;

  return (
    <group>
      {/* —— Douche —— */}
      {layout.douche && (
        <Selectable
          id="douche"
          active={active === "douche"}
          interactive={interactive}
          onSelect={onSelect}
        >
          <group position={[layout.douche.x, 0, layout.douche.z]}>
            <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
              <boxGeometry args={[doucheSize, 0.04, doucheSize]} />
              <meshStandardMaterial color="#d8e1e8" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.045, doucheSize * 0.28]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[doucheSize * 0.7, 0.04]} />
              <meshStandardMaterial color="#5f7280" metalness={0.6} roughness={0.35} />
            </mesh>

            {o.douche.type === "cabine" ? (
              <>
                <mesh position={[doucheSize * 0.45, 0.95, 0]} castShadow>
                  <boxGeometry args={[0.03, 1.9, doucheSize * 0.9]} />
                  <meshStandardMaterial
                    color="#c5e0ea"
                    transparent
                    opacity={0.35}
                    roughness={0.1}
                  />
                </mesh>
                <mesh position={[0, 0.95, doucheSize * 0.45]} castShadow>
                  <boxGeometry args={[doucheSize * 0.9, 1.9, 0.03]} />
                  <meshStandardMaterial
                    color="#c5e0ea"
                    transparent
                    opacity={0.35}
                    roughness={0.1}
                  />
                </mesh>
                {[
                  [doucheSize * 0.45, doucheSize * 0.45],
                  [doucheSize * 0.45, -doucheSize * 0.45],
                  [-doucheSize * 0.45, doucheSize * 0.45],
                ].map(([x, z], i) => (
                  <mesh key={i} position={[x, 0.95, z]}>
                    <boxGeometry args={[0.03, 1.9, 0.03]} />
                    <meshStandardMaterial color={chrome} metalness={0.85} roughness={0.25} />
                  </mesh>
                ))}
              </>
            ) : (
              <mesh position={[doucheSize * 0.42, 0.95, doucheSize * 0.08]} castShadow>
                <boxGeometry args={[0.02, 1.9, doucheSize * 0.75]} />
                <meshStandardMaterial
                  color="#d7eef6"
                  transparent
                  opacity={0.28}
                  roughness={0.05}
                />
              </mesh>
            )}

            <mesh position={[-doucheSize * 0.12, 2.05, -doucheSize * 0.12]}>
              <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
              <meshStandardMaterial color={chrome} metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[-doucheSize * 0.12, 2.15, -doucheSize * 0.12]}>
              <cylinderGeometry args={[0.015, 0.015, 0.2, 12]} />
              <meshStandardMaterial color={chrome} metalness={0.9} roughness={0.2} />
            </mesh>

            {o.douche.thermostaatkraan && (
              <mesh
                position={[-doucheSize * 0.42, 1.05, doucheSize * 0.05]}
                rotation={[0, Math.PI / 2, 0]}
              >
                <boxGeometry args={[0.08, 0.12, 0.05]} />
                <meshStandardMaterial color={chrome} metalness={0.85} roughness={0.25} />
              </mesh>
            )}
          </group>
        </Selectable>
      )}

      {/* —— Wastafel —— */}
      <Selectable
        id="wastafel"
        active={active === "wastafel"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <group position={[layout.wastafel.x, 0, layout.wastafel.z]}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.45, 0.7, wastafelW]} />
            <meshStandardMaterial
              color={isLuxe ? wood : "#e2e8ee"}
              roughness={isLuxe ? 0.65 : 0.55}
            />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow>
            <boxGeometry args={[0.5, isLuxe ? 0.06 : 0.04, wastafelW + 0.04]} />
            <meshStandardMaterial
              color={isLuxe ? "#ebe4d8" : porcelain}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0.05, 0.82, 0]} castShadow>
            <cylinderGeometry
              args={[
                isLuxe ? 0.16 : 0.14,
                isLuxe ? 0.13 : 0.12,
                isLuxe ? 0.1 : 0.06,
                24,
              ]}
            />
            <meshStandardMaterial color={porcelain} roughness={0.25} />
          </mesh>

          {o.wastafel.inbouwKraan ? (
            <group position={[-0.18, 1.15, 0]}>
              <mesh>
                <boxGeometry args={[0.04, 0.08, isLuxe ? 0.22 : 0.16]} />
                <meshStandardMaterial
                  color={isLuxe ? matteBlack : chrome}
                  metalness={0.8}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0.12, -0.12, 0]} rotation={[0, 0, -0.6]}>
                <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
                <meshStandardMaterial
                  color={isLuxe ? matteBlack : chrome}
                  metalness={0.8}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ) : (
            <group position={[0, 0.9, 0]}>
              <mesh>
                <cylinderGeometry args={[0.015, 0.015, 0.18, 12]} />
                <meshStandardMaterial
                  color={isLuxe ? matteBlack : chrome}
                  metalness={0.85}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0.08, 0.05, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <cylinderGeometry args={[0.012, 0.012, 0.14, 12]} />
                <meshStandardMaterial
                  color={isLuxe ? matteBlack : chrome}
                  metalness={0.85}
                  roughness={0.2}
                />
              </mesh>
            </group>
          )}

          {isLuxe && (
            <mesh position={[-0.2, 1.45, 0]}>
              <boxGeometry args={[0.04, 0.7, wastafelW * 0.75]} />
              <meshStandardMaterial color={matteBlack} roughness={0.4} />
            </mesh>
          )}
        </group>
      </Selectable>

      {/* —— WC —— */}
      {layout.wc && (
        <Selectable
          id="wc"
          active={active === "wc"}
          interactive={interactive}
          onSelect={onSelect}
        >
          <group position={[layout.wc.x, 0, layout.wc.z]}>
            {o.wc.type === "hangend" ? (
              <>
                <mesh position={[0, 1.05, -0.12]}>
                  <boxGeometry args={[0.35, 0.45, 0.08]} />
                  <meshStandardMaterial color="#e8eef2" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.42, 0.05]} castShadow>
                  <boxGeometry args={[0.36, 0.28, 0.5]} />
                  <meshStandardMaterial color={porcelain} roughness={0.3} />
                </mesh>
              </>
            ) : (
              <>
                <mesh position={[0, 0.85, -0.05]} castShadow>
                  <boxGeometry args={[0.36, 0.45, 0.18]} />
                  <meshStandardMaterial color={porcelain} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.35, 0.12]} castShadow>
                  <boxGeometry args={[0.36, 0.32, 0.48]} />
                  <meshStandardMaterial color={porcelain} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.12, 0.08]} castShadow>
                  <boxGeometry args={[0.22, 0.24, 0.28]} />
                  <meshStandardMaterial color={porcelain} roughness={0.35} />
                </mesh>
              </>
            )}
            <mesh
              position={[0, o.wc.type === "hangend" ? 0.58 : 0.52, 0.12]}
              castShadow
            >
              <boxGeometry args={[0.34, 0.04, 0.42]} />
              <meshStandardMaterial color="#eef3f6" roughness={0.45} />
            </mesh>
          </group>
        </Selectable>
      )}

      {/* —— Radiator —— */}
      <Selectable
        id="radiator"
        active={active === "radiator"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <group position={[layout.radiator.x, 0, layout.radiator.z]}>
          {o.radiator.type === "design" ? (
            <group position={[0, 1.15, 0]}>
              {Array.from({ length: 8 }).map((_, i) => (
                <mesh key={i} position={[0, 0, -0.28 + i * 0.08]} castShadow>
                  <boxGeometry args={[0.05, 1.35, 0.04]} />
                  <meshStandardMaterial
                    color={matteBlack}
                    metalness={0.55}
                    roughness={0.4}
                  />
                </mesh>
              ))}
              <mesh position={[-0.04, 0.1, 0]} castShadow>
                <boxGeometry args={[0.03, 0.08, 0.35]} />
                <meshStandardMaterial color="#eef3f6" roughness={0.9} />
              </mesh>
            </group>
          ) : (
            <mesh position={[0, 0.85, 0]} castShadow>
              <boxGeometry args={[0.08, 0.7, 0.85]} />
              <meshStandardMaterial color="#b7c3cc" metalness={0.35} roughness={0.45} />
            </mesh>
          )}
        </group>
      </Selectable>

      {/* —— Bad —— */}
      {layout.bad && (
        <Selectable
          id="bad"
          active={active === "bad"}
          interactive={interactive}
          onSelect={onSelect}
        >
          <group
            position={[layout.bad.x, 0, layout.bad.z]}
            rotation={[0, layout.bad.rotY ?? 0, 0]}
          >
            {o.bad.type === "vrijstaand" ? (
              <>
                <mesh position={[0, 0.3, 0]} scale={[1, 1, 1.9]} castShadow>
                  <cylinderGeometry args={[0.36, 0.4, 0.5, 32]} />
                  <meshStandardMaterial color={porcelain} roughness={0.25} />
                </mesh>
                <mesh
                  position={[0, 0.48, 0]}
                  scale={[0.85, 1, 1.55]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <circleGeometry args={[0.3, 32]} />
                  <meshStandardMaterial color="#9fc4d4" transparent opacity={0.65} />
                </mesh>
                <mesh position={[0, 0.06, -0.58]}>
                  <boxGeometry args={[0.14, 0.12, 0.14]} />
                  <meshStandardMaterial color={chrome} metalness={0.7} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.06, 0.58]}>
                  <boxGeometry args={[0.14, 0.12, 0.14]} />
                  <meshStandardMaterial color={chrome} metalness={0.7} roughness={0.3} />
                </mesh>
              </>
            ) : (
              <>
                <mesh position={[0, 0.28, 0]} castShadow>
                  <boxGeometry args={[0.75, 0.55, 1.55]} />
                  <meshStandardMaterial color="#dfe6eb" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.45, 0]}>
                  <boxGeometry args={[0.58, 0.2, 1.35]} />
                  <meshStandardMaterial color="#9fc4d4" roughness={0.2} />
                </mesh>
              </>
            )}
          </group>
        </Selectable>
      )}
    </group>
  );
}
