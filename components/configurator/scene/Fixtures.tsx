"use client";

import type { BadkamerConfig, ConfigOnderdeelKey } from "@/lib/configurator/types";
import { roomSize } from "@/lib/configurator/camera";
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
  const { width, depth } = roomSize[config.badkamerGrootte];
  const o = config.onderdelen;
  const left = -width / 2;
  const back = -depth / 2;
  const right = width / 2;

  const wastafelW =
    o.wastafel.breedte === "60cm" ? 0.6 : o.wastafel.breedte === "90cm" ? 0.9 : 1.2;
  const isLuxe = o.wastafel.design === "luxe";

  return (
    <group>
      {/* —— Douche: back-left corner —— */}
      <Selectable
        id="douche"
        active={active === "douche"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <group position={[left + 0.55, 0, back + 0.55]}>
          {/* tray */}
          <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
            <boxGeometry args={[0.95, 0.04, 0.95]} />
            <meshStandardMaterial color="#d8e1e8" roughness={0.4} />
          </mesh>
          {/* drain */}
          <mesh position={[0, 0.045, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.7, 0.04]} />
            <meshStandardMaterial color="#5f7280" metalness={0.6} roughness={0.35} />
          </mesh>

          {o.douche.type === "cabine" ? (
            <>
              {/* framed glass walls */}
              <mesh position={[0.45, 0.95, 0]} castShadow>
                <boxGeometry args={[0.03, 1.9, 0.9]} />
                <meshStandardMaterial
                  color="#c5e0ea"
                  transparent
                  opacity={0.35}
                  roughness={0.1}
                  metalness={0.1}
                />
              </mesh>
              <mesh position={[0, 0.95, 0.45]} castShadow>
                <boxGeometry args={[0.9, 1.9, 0.03]} />
                <meshStandardMaterial
                  color="#c5e0ea"
                  transparent
                  opacity={0.35}
                  roughness={0.1}
                />
              </mesh>
              {/* chrome frame posts */}
              {[
                [0.45, 0.45],
                [0.45, -0.45],
                [-0.45, 0.45],
              ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.95, z]}>
                  <boxGeometry args={[0.03, 1.9, 0.03]} />
                  <meshStandardMaterial color={chrome} metalness={0.85} roughness={0.25} />
                </mesh>
              ))}
            </>
          ) : (
            // walk-in: single glass panel
            <mesh position={[0.42, 0.95, 0.1]} castShadow>
              <boxGeometry args={[0.02, 1.9, 0.75]} />
              <meshStandardMaterial
                color="#d7eef6"
                transparent
                opacity={0.28}
                roughness={0.05}
                metalness={0.05}
              />
            </mesh>
          )}

          {/* rain head */}
          <mesh position={[-0.15, 2.05, -0.15]}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
            <meshStandardMaterial color={chrome} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[-0.15, 2.15, -0.15]}>
            <cylinderGeometry args={[0.015, 0.015, 0.2, 12]} />
            <meshStandardMaterial color={chrome} metalness={0.9} roughness={0.2} />
          </mesh>

          {o.douche.thermostaatkraan && (
            <mesh position={[-0.42, 1.05, 0.1]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[0.08, 0.12, 0.05]} />
              <meshStandardMaterial color={chrome} metalness={0.85} roughness={0.25} />
            </mesh>
          )}
        </group>
      </Selectable>

      {/* —— Wastafel: left wall —— */}
      <Selectable
        id="wastafel"
        active={active === "wastafel"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <group position={[left + 0.28, 0, 0.15]}>
          {/* cabinet */}
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.45, 0.7, wastafelW]} />
            <meshStandardMaterial
              color={isLuxe ? wood : "#e2e8ee"}
              roughness={isLuxe ? 0.65 : 0.55}
            />
          </mesh>
          {/* top */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <boxGeometry args={[0.5, isLuxe ? 0.06 : 0.04, wastafelW + 0.04]} />
            <meshStandardMaterial
              color={isLuxe ? "#ebe4d8" : porcelain}
              roughness={0.35}
            />
          </mesh>
          {/* basin bowl */}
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

          {/* faucet */}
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

          {/* luxe mirror */}
          {isLuxe && (
            <mesh position={[-0.2, 1.45, 0]}>
              <boxGeometry args={[0.04, 0.7, wastafelW * 0.75]} />
              <meshStandardMaterial color={matteBlack} roughness={0.4} />
            </mesh>
          )}
        </group>
      </Selectable>

      {/* —— WC: back-right —— */}
      <Selectable
        id="wc"
        active={active === "wc"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <group position={[right - 0.45, 0, back + 0.4]}>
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
              {/* floating gap visualized by no pedestal */}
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
          {/* seat */}
          <mesh position={[0, o.wc.type === "hangend" ? 0.58 : 0.52, 0.12]} castShadow>
            <boxGeometry args={[0.34, 0.04, 0.42]} />
            <meshStandardMaterial color="#eef3f6" roughness={0.45} />
          </mesh>
        </group>
      </Selectable>

      {/* —— Radiator: right wall —— */}
      <Selectable
        id="radiator"
        active={active === "radiator"}
        interactive={interactive}
        onSelect={onSelect}
      >
        <group position={[right - 0.08, 0, -0.1]}>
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
              {/* towel */}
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

      {/* —— Bad: center / right —— */}
      {o.bad.aanwezig ? (
        <Selectable
          id="bad"
          active={active === "bad"}
          interactive={interactive}
          onSelect={onSelect}
        >
          <group position={[width * 0.12, 0, depth * 0.05]}>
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
      ) : (
        interactive && (
          <Selectable
            id="bad"
            active={active === "bad"}
            interactive={interactive}
            onSelect={onSelect}
          >
            <group position={[width * 0.12, 0.01, depth * 0.05]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.75, 1.55]} />
                <meshStandardMaterial
                  color={active === "bad" ? "#1f8a70" : "#9aab8a"}
                  transparent
                  opacity={0.2}
                />
              </mesh>
            </group>
          </Selectable>
        )
      )}
    </group>
  );
}
