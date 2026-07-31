"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useConfigurator } from "./ConfiguratorProvider";
import type { ConfigOnderdeelKey, VloerTegelType } from "@/lib/configurator/types";
import { grootteMeta } from "@/lib/configurator/defaults";

const roomScale = {
  klein: 0.86,
  middel: 1,
  groot: 1.12,
} as const;

function floorFill(type: VloerTegelType): string {
  if (type === "betonlook") return "url(#floorBeton)";
  if (type === "visgraat") return "url(#floorVisgraat)";
  return "url(#floorStandaard)";
}

function PartButton({
  id,
  active,
  onSelect,
  children,
  label,
}: {
  id: ConfigOnderdeelKey;
  active: boolean;
  onSelect: (key: ConfigOnderdeelKey) => void;
  children: ReactNode;
  label: string;
}) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={active}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(id);
        }
      }}
      className="bathroom-part cursor-pointer outline-none"
      style={{ outline: "none" }}
    >
      {children}
      {active && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {/* selection glow handled via stroke on children classes */}
        </motion.g>
      )}
    </g>
  );
}

export function BathroomScene() {
  const { config, activeOnderdeel, setActiveOnderdeel, step } =
    useConfigurator();
  const { onderdelen, badkamerGrootte } = config;
  const scale = roomScale[badkamerGrootte];
  const wallHeight = onderdelen.wandTegels.hoogte === "plafond" ? 1 : 0.55;
  const wastafelWidth =
    onderdelen.wastafel.breedte === "60cm"
      ? 70
      : onderdelen.wastafel.breedte === "90cm"
        ? 95
        : 120;
  const isLuxe = onderdelen.wastafel.design === "luxe";
  const meta = grootteMeta[badkamerGrootte];

  const isActive = (key: ConfigOnderdeelKey) => activeOnderdeel === key;

  const strokeFor = (key: ConfigOnderdeelKey) =>
    isActive(key) ? "#1f8a70" : "transparent";
  const glowOpacity = (key: ConfigOnderdeelKey) => (isActive(key) ? 0.35 : 0);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(165deg,#e8eef3_0%,#f5f8fa_42%,#dde6ee_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(circle_at_30%_20%,rgba(31,138,112,0.14),transparent_42%),radial-gradient(circle_at_75%_15%,rgba(70,110,140,0.12),transparent_38%),radial-gradient(circle_at_50%_100%,rgba(26,35,50,0.06),transparent_45%)]" />

      {/* Subtle design-grid like a studio canvas */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(26,35,50,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,35,50,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="absolute left-5 top-5 z-10 flex flex-col gap-1 rounded-xl border border-white/60 bg-white/70 px-3.5 py-2.5 shadow-sm backdrop-blur-md">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
          Live ontwerp
        </span>
        <span className="text-sm font-medium text-[var(--rc-ink)]">
          {meta.label} · {meta.range}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${badkamerGrootte}-${step}`}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-[1] flex h-full w-full max-w-[980px] items-center justify-center px-4 py-6 sm:px-8 lg:px-10"
        >
          <svg
            viewBox="0 0 640 480"
            className="mx-auto h-full max-h-[min(72vh,720px)] w-full drop-shadow-[0_40px_60px_rgba(26,35,50,0.16)]"
            role="img"
            aria-label="Interactieve isometrische badkamer"
          >
            <defs>
              <linearGradient id="wallLeft" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f4f7f8" />
                <stop offset="100%" stopColor="#d9e2e8" />
              </linearGradient>
              <linearGradient id="wallRight" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eef3f6" />
                <stop offset="100%" stopColor="#cfd9e1" />
              </linearGradient>
              <linearGradient id="tileWall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#dfe9ed" />
                <stop offset="100%" stopColor="#b9c9d3" />
              </linearGradient>
              <pattern
                id="floorStandaard"
                width="28"
                height="16"
                patternUnits="userSpaceOnUse"
                patternTransform="skewX(-30)"
              >
                <rect width="28" height="16" fill="#c5d0d8" />
                <path
                  d="M0 16 H28 M14 0 V16"
                  stroke="#aebbc5"
                  strokeWidth="1"
                />
              </pattern>
              <pattern
                id="floorBeton"
                width="40"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <rect width="40" height="24" fill="#9aa7b0" />
                <circle cx="8" cy="10" r="1" fill="#8a97a0" opacity="0.5" />
                <circle cx="22" cy="16" r="1.2" fill="#8a97a0" opacity="0.4" />
                <circle cx="30" cy="6" r="0.8" fill="#8a97a0" opacity="0.45" />
              </pattern>
              <pattern
                id="floorVisgraat"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(30)"
              >
                <rect width="24" height="24" fill="#b7c2b4" />
                <path
                  d="M0 0 L12 6 L0 12 Z M24 0 L12 6 L24 12 Z M0 12 L12 18 L0 24 Z M24 12 L12 18 L24 24 Z"
                  fill="#a4b1a1"
                  opacity="0.85"
                />
              </pattern>
              <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow
                  dx="0"
                  dy="8"
                  stdDeviation="6"
                  floodColor="#1a2332"
                  floodOpacity="0.18"
                />
              </filter>
            </defs>

            <g
              transform={`translate(320 250) scale(${scale}) translate(-320 -250)`}
              style={{ transition: "transform 0.5s cubic-bezier(0.22,1,0.36,1)" }}
            >
              {/* Ground shadow */}
              <ellipse
                cx="320"
                cy="375"
                rx="175"
                ry="28"
                fill="rgba(26,35,50,0.12)"
              />

              {/* Floor */}
              <PartButton
                id="vloerTegels"
                active={isActive("vloerTegels")}
                onSelect={setActiveOnderdeel}
                label="Vloertegels"
              >
                <polygon
                  points="320,360 480,280 320,200 160,280"
                  fill={floorFill(onderdelen.vloerTegels.type)}
                  stroke={strokeFor("vloerTegels")}
                  strokeWidth="3"
                  filter="url(#softShadow)"
                />
                <motion.polygon
                  points="320,360 480,280 320,200 160,280"
                  fill="#1f8a70"
                  animate={{ opacity: glowOpacity("vloerTegels") }}
                  style={{ pointerEvents: "none" }}
                />
              </PartButton>

              {/* Left wall */}
              <PartButton
                id="wandTegels"
                active={isActive("wandTegels")}
                onSelect={setActiveOnderdeel}
                label="Wandtegels"
              >
                <polygon
                  points="160,280 320,200 320,60 160,140"
                  fill="url(#wallLeft)"
                  stroke={strokeFor("wandTegels")}
                  strokeWidth="3"
                />
                {/* Tile band */}
                <polygon
                  points={`160,280 320,200 320,${200 - 140 * wallHeight} 160,${280 - 140 * wallHeight}`}
                  fill="url(#tileWall)"
                  opacity={0.9}
                />
                {/* tile grid lines */}
                <g opacity="0.35" stroke="#8ea0ad" strokeWidth="1">
                  <line x1="200" y1="260" x2="200" y2={260 - 120 * wallHeight} />
                  <line x1="240" y1="240" x2="240" y2={240 - 120 * wallHeight} />
                  <line x1="280" y1="220" x2="280" y2={220 - 120 * wallHeight} />
                </g>
              </PartButton>

              {/* Right wall */}
              <PartButton
                id="wandTegels"
                active={isActive("wandTegels")}
                onSelect={setActiveOnderdeel}
                label="Wandtegels rechts"
              >
                <polygon
                  points="320,200 480,280 480,140 320,60"
                  fill="url(#wallRight)"
                  stroke={strokeFor("wandTegels")}
                  strokeWidth="3"
                />
                <polygon
                  points={`320,200 480,280 480,${280 - 140 * wallHeight} 320,${200 - 140 * wallHeight}`}
                  fill="url(#tileWall)"
                  opacity={0.75}
                />
              </PartButton>

              {/* Ceiling edge */}
              <polygon
                points="320,60 480,140 320,100 160,140"
                fill="#f7fafb"
                opacity="0.85"
                stroke="#d5dee5"
                strokeWidth="1"
              />

              {/* Shower - back left corner */}
              <PartButton
                id="douche"
                active={isActive("douche")}
                onSelect={setActiveOnderdeel}
                label="Douche"
              >
                <g>
                  <polygon
                    points="210,245 270,215 270,120 210,150"
                    fill={
                      onderdelen.douche.type === "inloopdouche"
                        ? "rgba(160,200,210,0.35)"
                        : "rgba(190,205,215,0.55)"
                    }
                    stroke={strokeFor("douche")}
                    strokeWidth="3"
                  />
                  <polygon
                    points="270,215 320,190 320,100 270,120"
                    fill={
                      onderdelen.douche.type === "inloopdouche"
                        ? "rgba(170,210,220,0.28)"
                        : "rgba(180,195,205,0.5)"
                    }
                    stroke={strokeFor("douche")}
                    strokeWidth="2"
                  />
                  {/* rain head */}
                  <ellipse cx="248" cy="128" rx="14" ry="7" fill="#7a8f9c" />
                  <line
                    x1="248"
                    y1="128"
                    x2="248"
                    y2="155"
                    stroke="#9eb0bb"
                    strokeWidth="2"
                  />
                  {onderdelen.douche.thermostaatkraan && (
                    <rect
                      x="230"
                      y="175"
                      width="18"
                      height="10"
                      rx="2"
                      fill="#6d818d"
                      transform="skewY(-26)"
                    />
                  )}
                  {/* glass edge for walk-in */}
                  {onderdelen.douche.type === "inloopdouche" && (
                    <line
                      x1="270"
                      y1="215"
                      x2="270"
                      y2="120"
                      stroke="rgba(255,255,255,0.7)"
                      strokeWidth="3"
                    />
                  )}
                </g>
              </PartButton>

              {/* Bath - optional, right side */}
              <AnimatePresence>
                {onderdelen.bad.aanwezig && (
                  <motion.g
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.35 }}
                  >
                    <PartButton
                      id="bad"
                      active={isActive("bad")}
                      onSelect={setActiveOnderdeel}
                      label="Bad"
                    >
                      {onderdelen.bad.type === "vrijstaand" ? (
                        <g>
                          <ellipse
                            cx="400"
                            cy="290"
                            rx="58"
                            ry="28"
                            fill="#e8eef2"
                            stroke={strokeFor("bad")}
                            strokeWidth="3"
                          />
                          <ellipse
                            cx="400"
                            cy="286"
                            rx="46"
                            ry="18"
                            fill="#c5dce6"
                          />
                        </g>
                      ) : (
                        <g>
                          <polygon
                            points="350,300 430,260 470,280 390,320"
                            fill="#e4ebf0"
                            stroke={strokeFor("bad")}
                            strokeWidth="3"
                          />
                          <polygon
                            points="365,295 425,265 450,278 390,308"
                            fill="#bfd7e2"
                          />
                        </g>
                      )}
                    </PartButton>
                  </motion.g>
                )}
              </AnimatePresence>

              {/* Invisible hit area for bad when absent */}
              {!onderdelen.bad.aanwezig && (
                <PartButton
                  id="bad"
                  active={isActive("bad")}
                  onSelect={setActiveOnderdeel}
                  label="Bad toevoegen"
                >
                  <polygon
                    points="350,300 430,260 470,280 390,320"
                    fill={isActive("bad") ? "rgba(31,138,112,0.12)" : "transparent"}
                    stroke={
                      isActive("bad") ? "#1f8a70" : "rgba(120,140,155,0.35)"
                    }
                    strokeWidth="2"
                    strokeDasharray="6 5"
                  />
                  <text
                    x="400"
                    y="292"
                    textAnchor="middle"
                    fill="#7a8c99"
                    fontSize="11"
                    fontFamily="inherit"
                  >
                    + Bad
                  </text>
                </PartButton>
              )}

              {/* Washbasin - front left-ish */}
              <PartButton
                id="wastafel"
                active={isActive("wastafel")}
                onSelect={setActiveOnderdeel}
                label="Wastafel"
              >
                <g>
                  {/* cabinet */}
                  <polygon
                    points={`${230 - wastafelWidth * 0.15},${310} ${230 + wastafelWidth * 0.35},${310 - wastafelWidth * 0.2} ${230 + wastafelWidth * 0.35},${340 - wastafelWidth * 0.15} ${230 - wastafelWidth * 0.15},${355}`}
                    fill={isLuxe ? "#2c3a46" : "#dfe6eb"}
                    stroke={strokeFor("wastafel")}
                    strokeWidth="3"
                  />
                  {/* basin top */}
                  <polygon
                    points={`${215 - wastafelWidth * 0.1},${300} ${215 + wastafelWidth * 0.45},${300 - wastafelWidth * 0.22} ${240 + wastafelWidth * 0.35},${312 - wastafelWidth * 0.15} ${230 - wastafelWidth * 0.05},${330}`}
                    fill={isLuxe ? "#f7fafb" : "#f0f4f6"}
                    stroke={strokeFor("wastafel")}
                    strokeWidth="2"
                  />
                  {/* basin bowl */}
                  <ellipse
                    cx={232 + wastafelWidth * 0.08}
                    cy={312}
                    rx={wastafelWidth * 0.22}
                    ry={12}
                    fill="#c9d8e0"
                  />
                  {/* faucet */}
                  <rect
                    x={228 + wastafelWidth * 0.05}
                    y="288"
                    width={onderdelen.wastafel.inbouwKraan ? 6 : 10}
                    height={onderdelen.wastafel.inbouwKraan ? 14 : 18}
                    rx="2"
                    fill="#6d818d"
                  />
                  {isLuxe && (
                    <rect
                      x={210}
                      y="275"
                      width={wastafelWidth * 0.35}
                      height="6"
                      rx="1"
                      fill="#1a2332"
                      opacity="0.7"
                      transform="skewX(-30)"
                    />
                  )}
                </g>
              </PartButton>

              {/* WC - back right */}
              <PartButton
                id="wc"
                active={isActive("wc")}
                onSelect={setActiveOnderdeel}
                label="Toilet"
              >
                <g>
                  {onderdelen.wc.type === "hangend" ? (
                    <>
                      <rect
                        x="430"
                        y="150"
                        width="28"
                        height="55"
                        rx="4"
                        fill="#e8eef2"
                        stroke={strokeFor("wc")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      <ellipse
                        cx="455"
                        cy="230"
                        rx="22"
                        ry="12"
                        fill="#f4f7f8"
                        stroke={strokeFor("wc")}
                        strokeWidth="2"
                      />
                    </>
                  ) : (
                    <>
                      <rect
                        x="438"
                        y="175"
                        width="24"
                        height="40"
                        rx="3"
                        fill="#e8eef2"
                        stroke={strokeFor("wc")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      <ellipse
                        cx="458"
                        cy="245"
                        rx="20"
                        ry="14"
                        fill="#f4f7f8"
                        stroke={strokeFor("wc")}
                        strokeWidth="2"
                      />
                      <rect
                        x="448"
                        y="248"
                        width="20"
                        height="18"
                        rx="3"
                        fill="#e4ebf0"
                      />
                    </>
                  )}
                </g>
              </PartButton>

              {/* Radiator - right wall */}
              <PartButton
                id="radiator"
                active={isActive("radiator")}
                onSelect={setActiveOnderdeel}
                label="Radiator"
              >
                <g>
                  {onderdelen.radiator.type === "design" ? (
                    <g>
                      {Array.from({ length: 7 }).map((_, i) => (
                        <rect
                          key={i}
                          x={380 + i * 8}
                          y={155 + i * 4}
                          width="5"
                          height="70"
                          rx="2"
                          fill="#8a9aa6"
                          stroke={strokeFor("radiator")}
                          strokeWidth={i === 0 ? 2 : 0}
                        />
                      ))}
                    </g>
                  ) : (
                    <rect
                      x="390"
                      y="165"
                      width="55"
                      height="50"
                      rx="3"
                      fill="#a8b6c0"
                      stroke={strokeFor("radiator")}
                      strokeWidth="3"
                      transform="skewY(26)"
                    />
                  )}
                </g>
              </PartButton>
            </g>
          </svg>
        </motion.div>
      </AnimatePresence>

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/50 bg-white/75 px-3.5 py-1.5 text-xs text-[var(--rc-muted)] shadow-sm backdrop-blur-md">
        Klik op een onderdeel om te bewerken
      </p>
    </div>
  );
}
