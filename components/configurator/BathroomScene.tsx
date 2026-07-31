"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Focus, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cameraFor, overviewCamera } from "@/lib/configurator/camera";
import { grootteMeta } from "@/lib/configurator/defaults";
import { onderdeelLabels } from "@/lib/configurator/labels";
import type {
  ConfigOnderdeelKey,
  VloerTegelType,
} from "@/lib/configurator/types";
import { useConfigurator } from "./ConfiguratorProvider";

const roomScale = {
  klein: 0.9,
  middel: 1,
  groot: 1.14,
} as const;

function floorFill(type: VloerTegelType): string {
  if (type === "betonlook") return "url(#floorBeton)";
  if (type === "visgraat") return "url(#floorVisgraat)";
  return "url(#floorStandaard)";
}

function PartHit({
  id,
  active,
  hovered,
  onSelect,
  onHover,
  label,
  children,
}: {
  id: ConfigOnderdeelKey;
  active: boolean;
  hovered: boolean;
  onSelect: (key: ConfigOnderdeelKey) => void;
  onHover: (key: ConfigOnderdeelKey | null) => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={active}
      onClick={() => onSelect(id)}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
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
      {(active || hovered) && (
        <title>{label}</title>
      )}
    </g>
  );
}

function SelectionRing({
  show,
  children,
}: {
  show: boolean;
  children: ReactNode;
}) {
  return (
    <g
      style={{
        filter: show
          ? "drop-shadow(0 0 6px rgba(31,138,112,0.55))"
          : undefined,
      }}
    >
      {children}
    </g>
  );
}

export function BathroomScene() {
  const {
    config,
    activeOnderdeel,
    setActiveOnderdeel,
    cameraOverview,
    setCameraOverview,
    step,
  } = useConfigurator();
  const [hovered, setHovered] = useState<ConfigOnderdeelKey | null>(null);

  const { onderdelen, badkamerGrootte } = config;
  const sizeMul = roomScale[badkamerGrootte];
  const wallHeight = onderdelen.wandTegels.hoogte === "plafond" ? 1 : 0.52;
  const wastafelWidth =
    onderdelen.wastafel.breedte === "60cm"
      ? 78
      : onderdelen.wastafel.breedte === "90cm"
        ? 108
        : 138;
  const isLuxe = onderdelen.wastafel.design === "luxe";
  const meta = grootteMeta[badkamerGrootte];

  const camera = cameraOverview
    ? overviewCamera
    : cameraFor(activeOnderdeel);
  const highlight = activeOnderdeel ?? hovered;
  const isActive = (key: ConfigOnderdeelKey) => activeOnderdeel === key;
  const isHot = (key: ConfigOnderdeelKey) => highlight === key;

  const strokeFor = (key: ConfigOnderdeelKey) =>
    isHot(key) ? "#1f8a70" : "transparent";

  const activeLabel = activeOnderdeel
    ? onderdeelLabels[activeOnderdeel].title
    : null;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(165deg,#e8eef3_0%,#f5f8fa_42%,#dde6ee_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(circle_at_30%_20%,rgba(31,138,112,0.14),transparent_42%),radial-gradient(circle_at_75%_15%,rgba(70,110,140,0.12),transparent_38%),radial-gradient(circle_at_50%_100%,rgba(26,35,50,0.06),transparent_45%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.3]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(26,35,50,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(26,35,50,0.045) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="absolute left-4 top-4 z-20 flex flex-col gap-2 sm:left-5 sm:top-5">
        <div className="flex flex-col gap-1 rounded-xl border border-white/60 bg-white/75 px-3.5 py-2.5 shadow-sm backdrop-blur-md">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
            Live ontwerp
          </span>
          <span className="text-sm font-medium text-[var(--rc-ink)]">
            {meta.label} · {meta.range}
          </span>
        </div>

        <AnimatePresence>
          {activeLabel && !cameraOverview && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--rc-accent)]/30 bg-[var(--rc-accent-soft)] px-3 py-2 text-sm font-semibold text-[var(--rc-accent)] shadow-sm backdrop-blur-md"
            >
              <Focus className="h-3.5 w-3.5" />
              Focus: {activeLabel}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {activeOnderdeel && step === "ontwerp" && (
        <button
          type="button"
          onClick={() => setCameraOverview(!cameraOverview)}
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-2 rounded-xl border border-white/60 bg-white/80 px-3 py-2 text-xs font-medium text-[var(--rc-ink)] shadow-sm backdrop-blur-md hover:bg-white sm:right-5 sm:top-5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {cameraOverview ? "Terug naar focus" : "Overzicht"}
        </button>
      )}

      <div
        className="relative z-[1] flex h-full w-full items-center justify-center"
        style={{ perspective: "1400px" }}
      >
        <motion.div
          animate={{
            rotateY: camera.rotateY,
            rotateX: camera.rotateX,
            scale: camera.scale * sizeMul,
            x: camera.x,
            y: camera.y,
          }}
          transition={{ type: "spring", stiffness: 70, damping: 18, mass: 0.9 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative will-change-transform"
        >
          <svg
            viewBox="40 20 560 440"
            className="h-[min(78vh,820px)] w-[min(92vw,980px)] max-w-none drop-shadow-[0_50px_70px_rgba(26,35,50,0.18)]"
            role="img"
            aria-label="Interactieve isometrische badkamer"
          >
            <defs>
              <linearGradient id="wallLeft" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f7fafb" />
                <stop offset="100%" stopColor="#d5e0e7" />
              </linearGradient>
              <linearGradient id="wallRight" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f0f5f8" />
                <stop offset="100%" stopColor="#c8d4de" />
              </linearGradient>
              <linearGradient id="tileWall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e8eef2" />
                <stop offset="100%" stopColor="#b7c7d2" />
              </linearGradient>
              <linearGradient id="tileWallAccent" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#dce8e4" />
                <stop offset="100%" stopColor="#9fb8b0" />
              </linearGradient>
              <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d8e0e6" />
                <stop offset="45%" stopColor="#8a97a3" />
                <stop offset="100%" stopColor="#5c6b78" />
              </linearGradient>
              <linearGradient id="matteBlack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3a4552" />
                <stop offset="100%" stopColor="#1a2332" />
              </linearGradient>
              <linearGradient id="woodDark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4a3b32" />
                <stop offset="100%" stopColor="#2c221c" />
              </linearGradient>
              <linearGradient id="porcelain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#e4eaf0" />
              </linearGradient>
              <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4e8f0" />
                <stop offset="100%" stopColor="#9fc4d4" />
              </linearGradient>
              <pattern
                id="floorStandaard"
                width="26"
                height="15"
                patternUnits="userSpaceOnUse"
                patternTransform="skewX(-30)"
              >
                <rect width="26" height="15" fill="#c9d4dc" />
                <path d="M0 15 H26 M13 0 V15" stroke="#b0bcc6" strokeWidth="1" />
              </pattern>
              <pattern
                id="floorBeton"
                width="48"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <rect width="48" height="28" fill="#9aa6af" />
                <circle cx="10" cy="12" r="1.2" fill="#87939c" opacity="0.55" />
                <circle cx="28" cy="18" r="1.5" fill="#87939c" opacity="0.4" />
                <circle cx="38" cy="8" r="1" fill="#87939c" opacity="0.45" />
                <path
                  d="M2 22 Q18 10 44 16"
                  stroke="#8e9aa3"
                  strokeWidth="0.8"
                  fill="none"
                  opacity="0.35"
                />
              </pattern>
              <pattern
                id="floorVisgraat"
                width="22"
                height="22"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(28)"
              >
                <rect width="22" height="22" fill="#c4b49a" />
                <path
                  d="M0 0 L11 5.5 L0 11 Z M22 0 L11 5.5 L22 11 Z M0 11 L11 16.5 L0 22 Z M22 11 L11 16.5 L22 22 Z"
                  fill="#b09a7a"
                  opacity="0.9"
                />
                <path
                  d="M0 0 L11 5.5 M22 0 L11 5.5 M0 11 L11 16.5 M22 11 L11 16.5"
                  stroke="#9a8466"
                  strokeWidth="0.5"
                  opacity="0.5"
                />
              </pattern>
              <pattern
                id="metroTiles"
                width="18"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <rect width="18" height="10" fill="#eef3f6" />
                <rect
                  x="0.5"
                  y="0.5"
                  width="17"
                  height="9"
                  fill="none"
                  stroke="#c5d0d8"
                  strokeWidth="0.8"
                />
              </pattern>
              <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow
                  dx="0"
                  dy="10"
                  stdDeviation="8"
                  floodColor="#1a2332"
                  floodOpacity="0.2"
                />
              </filter>
            </defs>

            <g>
              <ellipse
                cx="320"
                cy="378"
                rx="190"
                ry="32"
                fill="rgba(26,35,50,0.14)"
              />

              {/* Floor */}
              <PartHit
                id="vloerTegels"
                active={isActive("vloerTegels")}
                hovered={hovered === "vloerTegels"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Vloertegels"
              >
                <SelectionRing show={isHot("vloerTegels")}>
                  <polygon
                    points="320,365 490,278 320,190 150,278"
                    fill={floorFill(onderdelen.vloerTegels.type)}
                    stroke={strokeFor("vloerTegels")}
                    strokeWidth="3.5"
                    filter="url(#softShadow)"
                  />
                  <motion.polygon
                    points="320,365 490,278 320,190 150,278"
                    fill="#1f8a70"
                    animate={{ opacity: isHot("vloerTegels") ? 0.18 : 0 }}
                    style={{ pointerEvents: "none" }}
                  />
                </SelectionRing>
              </PartHit>

              {/* Left wall + tiles */}
              <PartHit
                id="wandTegels"
                active={isActive("wandTegels")}
                hovered={hovered === "wandTegels"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Wandtegels"
              >
                <SelectionRing show={isHot("wandTegels")}>
                  <polygon
                    points="150,278 320,190 320,40 150,128"
                    fill="url(#wallLeft)"
                    stroke={strokeFor("wandTegels")}
                    strokeWidth="3.5"
                  />
                  <polygon
                    points={`150,278 320,190 320,${190 - 150 * wallHeight} 150,${278 - 150 * wallHeight}`}
                    fill={
                      onderdelen.wandTegels.hoogte === "plafond"
                        ? "url(#tileWallAccent)"
                        : "url(#metroTiles)"
                    }
                    opacity={0.95}
                  />
                  <g opacity="0.4" stroke="#8ea0ad" strokeWidth="1">
                    {Array.from({ length: 4 }).map((_, i) => {
                      const x = 185 + i * 35;
                      const y1 = 255 - i * 18;
                      return (
                        <line
                          key={i}
                          x1={x}
                          y1={y1}
                          x2={x}
                          y2={y1 - 130 * wallHeight}
                        />
                      );
                    })}
                  </g>
                </SelectionRing>
              </PartHit>

              {/* Right wall */}
              <PartHit
                id="wandTegels"
                active={isActive("wandTegels")}
                hovered={hovered === "wandTegels"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Wandtegels rechts"
              >
                <SelectionRing show={isHot("wandTegels")}>
                  <polygon
                    points="320,190 490,278 490,128 320,40"
                    fill="url(#wallRight)"
                    stroke={strokeFor("wandTegels")}
                    strokeWidth="3.5"
                  />
                  <polygon
                    points={`320,190 490,278 490,${278 - 150 * wallHeight} 320,${190 - 150 * wallHeight}`}
                    fill={
                      onderdelen.wandTegels.hoogte === "plafond"
                        ? "url(#tileWallAccent)"
                        : "url(#metroTiles)"
                    }
                    opacity={0.82}
                  />
                </SelectionRing>
              </PartHit>

              {/* Ceiling */}
              <polygon
                points="320,40 490,128 320,88 150,128"
                fill="#f8fbfc"
                opacity="0.9"
                stroke="#d5dee5"
                strokeWidth="1"
              />

              {/* —— DOUCHE —— */}
              <PartHit
                id="douche"
                active={isActive("douche")}
                hovered={hovered === "douche"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Douche"
              >
                <SelectionRing show={isHot("douche")}>
                  {onderdelen.douche.type === "inloopdouche" ? (
                    <g>
                      {/* wet zone floor */}
                      <polygon
                        points="200,250 275,212 310,230 235,268"
                        fill="rgba(130,180,195,0.28)"
                        stroke={strokeFor("douche")}
                        strokeWidth="3"
                      />
                      {/* linear drain */}
                      <line
                        x1="215"
                        y1="255"
                        x2="295"
                        y2="215"
                        stroke="#6a7d88"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {/* glass panel */}
                      <polygon
                        points="275,212 275,105 310,88 310,195"
                        fill="rgba(200,230,240,0.35)"
                        stroke="rgba(255,255,255,0.85)"
                        strokeWidth="2.5"
                      />
                      <line
                        x1="288"
                        y1="108"
                        x2="298"
                        y2="185"
                        stroke="rgba(255,255,255,0.55)"
                        strokeWidth="2"
                      />
                      {/* rain head */}
                      <ellipse cx="245" cy="118" rx="16" ry="8" fill="url(#chrome)" />
                      <rect x="242" y="118" width="6" height="28" fill="url(#chrome)" rx="1" />
                      {/* droplet hints */}
                      <g opacity="0.35" fill="#7eb0c4">
                        <circle cx="238" cy="155" r="1.5" />
                        <circle cx="250" cy="162" r="1.2" />
                        <circle cx="244" cy="170" r="1.4" />
                      </g>
                      {onderdelen.douche.thermostaatkraan && (
                        <g>
                          <rect
                            x="222"
                            y="168"
                            width="22"
                            height="12"
                            rx="3"
                            fill="url(#chrome)"
                            transform="skewY(-26)"
                          />
                          <circle cx="233" cy="172" r="3" fill="#e8eef2" />
                        </g>
                      )}
                    </g>
                  ) : (
                    <g>
                      {/* cabine box */}
                      <polygon
                        points="205,252 275,216 275,108 205,144"
                        fill="rgba(185,200,212,0.55)"
                        stroke={strokeFor("douche")}
                        strokeWidth="3"
                      />
                      <polygon
                        points="275,216 318,194 318,90 275,108"
                        fill="rgba(170,190,205,0.5)"
                        stroke={strokeFor("douche")}
                        strokeWidth="2.5"
                      />
                      {/* frame rails */}
                      <line x1="205" y1="144" x2="205" y2="252" stroke="#7a8c99" strokeWidth="3" />
                      <line x1="275" y1="108" x2="275" y2="216" stroke="#7a8c99" strokeWidth="3" />
                      <line x1="318" y1="90" x2="318" y2="194" stroke="#7a8c99" strokeWidth="2.5" />
                      {/* door handle */}
                      <circle cx="262" cy="165" r="3.5" fill="url(#chrome)" />
                      {/* tray */}
                      <polygon
                        points="208,248 272,214 312,234 248,268"
                        fill="#d5dee5"
                        opacity="0.85"
                      />
                      <ellipse cx="248" cy="120" rx="12" ry="6" fill="url(#chrome)" />
                      <rect x="245" y="120" width="5" height="22" fill="url(#chrome)" />
                      {onderdelen.douche.thermostaatkraan && (
                        <rect
                          x="228"
                          y="170"
                          width="18"
                          height="10"
                          rx="2"
                          fill="url(#chrome)"
                          transform="skewY(-26)"
                        />
                      )}
                    </g>
                  )}
                </SelectionRing>
              </PartHit>

              {/* —— BAD —— */}
              <AnimatePresence>
                {onderdelen.bad.aanwezig && (
                  <motion.g
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.35 }}
                  >
                    <PartHit
                      id="bad"
                      active={isActive("bad")}
                      hovered={hovered === "bad"}
                      onSelect={setActiveOnderdeel}
                      onHover={setHovered}
                      label="Bad"
                    >
                      <SelectionRing show={isHot("bad")}>
                        {onderdelen.bad.type === "vrijstaand" ? (
                          <g>
                            {/* shadow */}
                            <ellipse cx="405" cy="318" rx="62" ry="16" fill="rgba(26,35,50,0.12)" />
                            {/* tub body */}
                            <ellipse
                              cx="405"
                              cy="295"
                              rx="64"
                              ry="30"
                              fill="url(#porcelain)"
                              stroke={strokeFor("bad")}
                              strokeWidth="3.5"
                            />
                            <ellipse
                              cx="405"
                              cy="288"
                              rx="50"
                              ry="20"
                              fill="url(#water)"
                            />
                            {/* rim highlight */}
                            <ellipse
                              cx="405"
                              cy="295"
                              rx="64"
                              ry="30"
                              fill="none"
                              stroke="#ffffff"
                              strokeWidth="1.5"
                              opacity="0.55"
                            />
                            {/* feet */}
                            <ellipse cx="360" cy="312" rx="6" ry="4" fill="#8a97a3" />
                            <ellipse cx="450" cy="312" rx="6" ry="4" fill="#8a97a3" />
                          </g>
                        ) : (
                          <g>
                            {/* tiled surround */}
                            <polygon
                              points="345,308 435,262 480,284 390,330"
                              fill="#dfe6eb"
                              stroke={strokeFor("bad")}
                              strokeWidth="3.5"
                            />
                            <polygon
                              points="358,302 428,268 458,283 388,318"
                              fill="url(#water)"
                            />
                            {/* deck edge */}
                            <polyline
                              points="345,308 390,330 480,284"
                              fill="none"
                              stroke="#b8c4cd"
                              strokeWidth="2"
                            />
                            {/* panel front */}
                            <polygon
                              points="345,308 390,330 390,348 345,326"
                              fill="#cfd8df"
                            />
                          </g>
                        )}
                      </SelectionRing>
                    </PartHit>
                  </motion.g>
                )}
              </AnimatePresence>

              {!onderdelen.bad.aanwezig && (
                <PartHit
                  id="bad"
                  active={isActive("bad")}
                  hovered={hovered === "bad"}
                  onSelect={setActiveOnderdeel}
                  onHover={setHovered}
                  label="Bad toevoegen"
                >
                  <polygon
                    points="345,308 435,262 480,284 390,330"
                    fill={isHot("bad") ? "rgba(31,138,112,0.12)" : "rgba(255,255,255,0.15)"}
                    stroke={isHot("bad") ? "#1f8a70" : "rgba(120,140,155,0.4)"}
                    strokeWidth="2.5"
                    strokeDasharray="7 5"
                  />
                  <text
                    x="405"
                    y="300"
                    textAnchor="middle"
                    fill="#7a8c99"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="inherit"
                  >
                    + Bad
                  </text>
                </PartHit>
              )}

              {/* —— WASTAFEL —— */}
              <PartHit
                id="wastafel"
                active={isActive("wastafel")}
                hovered={hovered === "wastafel"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Wastafel"
              >
                <SelectionRing show={isHot("wastafel")}>
                  <g>
                    {/* Cabinet */}
                    <polygon
                      points={`${228 - wastafelWidth * 0.16},${318} ${228 + wastafelWidth * 0.38},${318 - wastafelWidth * 0.2} ${228 + wastafelWidth * 0.38},${352 - wastafelWidth * 0.14} ${228 - wastafelWidth * 0.16},${365}`}
                      fill={isLuxe ? "url(#woodDark)" : "#e4ebf0"}
                      stroke={strokeFor("wastafel")}
                      strokeWidth="3.5"
                    />
                    {/* drawer lines */}
                    {isLuxe ? (
                      <>
                        <line
                          x1={228 - wastafelWidth * 0.12}
                          y1={332}
                          x2={228 + wastafelWidth * 0.3}
                          y2={318}
                          stroke="rgba(255,255,255,0.15)"
                          strokeWidth="1.5"
                        />
                        <line
                          x1={228 - wastafelWidth * 0.12}
                          y1={348}
                          x2={228 + wastafelWidth * 0.3}
                          y2={334}
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="1.5"
                        />
                        {/* handle */}
                        <line
                          x1={228 + wastafelWidth * 0.05}
                          y1={338}
                          x2={228 + wastafelWidth * 0.18}
                          y2={330}
                          stroke="url(#chrome)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <line
                        x1={228 - wastafelWidth * 0.08}
                        y1={340}
                        x2={228 + wastafelWidth * 0.28}
                        y2={324}
                        stroke="rgba(26,35,50,0.12)"
                        strokeWidth="2"
                      />
                    )}

                    {/* Countertop */}
                    <polygon
                      points={`${212 - wastafelWidth * 0.12},${305} ${212 + wastafelWidth * 0.48},${305 - wastafelWidth * 0.22} ${238 + wastafelWidth * 0.38},${318 - wastafelWidth * 0.14} ${228 - wastafelWidth * 0.04},${336}`}
                      fill={isLuxe ? "#f4f1ec" : "url(#porcelain)"}
                      stroke={strokeFor("wastafel")}
                      strokeWidth="2"
                    />
                    {/* stone edge for luxe */}
                    {isLuxe && (
                      <polygon
                        points={`${212 - wastafelWidth * 0.12},${305} ${228 - wastafelWidth * 0.04},${336} ${228 - wastafelWidth * 0.04},${342} ${212 - wastafelWidth * 0.12},${311}`}
                        fill="#d8d0c4"
                      />
                    )}

                    {/* Basin */}
                    {isLuxe ? (
                      <ellipse
                        cx={236 + wastafelWidth * 0.1}
                        cy={316}
                        rx={wastafelWidth * 0.2}
                        ry={11}
                        fill="#b9cdd8"
                        stroke="#9eb4c0"
                        strokeWidth="1"
                      />
                    ) : (
                      <ellipse
                        cx={234 + wastafelWidth * 0.1}
                        cy={318}
                        rx={wastafelWidth * 0.18}
                        ry={10}
                        fill="#c5d5de"
                      />
                    )}

                    {/* Faucet */}
                    {onderdelen.wastafel.inbouwKraan ? (
                      <g>
                        {/* wall plate */}
                        <rect
                          x={230 + wastafelWidth * 0.06}
                          y={278}
                          width={isLuxe ? 28 : 22}
                          height={8}
                          rx="2"
                          fill={isLuxe ? "url(#matteBlack)" : "url(#chrome)"}
                          transform="skewX(-28)"
                        />
                        <path
                          d={`M${242 + wastafelWidth * 0.08} ${286} Q ${242 + wastafelWidth * 0.08} ${300} ${248 + wastafelWidth * 0.08} ${308}`}
                          fill="none"
                          stroke={isLuxe ? "#2a3340" : "#7a8c99"}
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </g>
                    ) : (
                      <g>
                        <rect
                          x={236 + wastafelWidth * 0.08}
                          y={292}
                          width={isLuxe ? 8 : 10}
                          height={isLuxe ? 16 : 20}
                          rx="2"
                          fill={isLuxe ? "url(#matteBlack)" : "url(#chrome)"}
                        />
                        <path
                          d={`M${240 + wastafelWidth * 0.08} ${292} Q ${252 + wastafelWidth * 0.08} ${288} ${250 + wastafelWidth * 0.08} ${300}`}
                          fill="none"
                          stroke={isLuxe ? "#2a3340" : "#7a8c99"}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </g>
                    )}

                    {/* Mirror / light for luxe */}
                    {isLuxe && (
                      <g>
                        <rect
                          x={205}
                          y={250}
                          width={wastafelWidth * 0.42}
                          height={8}
                          rx="2"
                          fill="#1a2332"
                          opacity="0.85"
                          transform="skewX(-30)"
                        />
                        <rect
                          x={208}
                          y={252}
                          width={wastafelWidth * 0.36}
                          height={3}
                          rx="1"
                          fill="#c8f0e4"
                          opacity="0.7"
                          transform="skewX(-30)"
                        />
                      </g>
                    )}
                  </g>
                </SelectionRing>
              </PartHit>

              {/* —— WC —— */}
              <PartHit
                id="wc"
                active={isActive("wc")}
                hovered={hovered === "wc"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Toilet"
              >
                <SelectionRing show={isHot("wc")}>
                  {onderdelen.wc.type === "hangend" ? (
                    <g>
                      {/* flush plate */}
                      <rect
                        x="438"
                        y="145"
                        width="26"
                        height="36"
                        rx="4"
                        fill="#e8eef2"
                        stroke={strokeFor("wc")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      <rect
                        x="444"
                        y="155"
                        width="10"
                        height="4"
                        rx="1"
                        fill="#9aab8a"
                        transform="skewY(26)"
                      />
                      {/* floating bowl */}
                      <ellipse
                        cx="460"
                        cy="228"
                        rx="24"
                        ry="13"
                        fill="url(#porcelain)"
                        stroke={strokeFor("wc")}
                        strokeWidth="2.5"
                      />
                      <ellipse cx="460" cy="226" rx="14" ry="7" fill="#d5dee5" />
                      {/* seat lid hint */}
                      <path
                        d="M445 218 Q460 208 475 218"
                        fill="none"
                        stroke="#cfd8df"
                        strokeWidth="2"
                      />
                    </g>
                  ) : (
                    <g>
                      {/* cistern */}
                      <rect
                        x="442"
                        y="168"
                        width="26"
                        height="42"
                        rx="3"
                        fill="url(#porcelain)"
                        stroke={strokeFor("wc")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      <circle cx="458" cy="185" r="3" fill="#a8b6c0" />
                      {/* bowl + pedestal */}
                      <ellipse
                        cx="462"
                        cy="242"
                        rx="22"
                        ry="14"
                        fill="url(#porcelain)"
                        stroke={strokeFor("wc")}
                        strokeWidth="2.5"
                      />
                      <ellipse cx="462" cy="240" rx="12" ry="7" fill="#d5dee5" />
                      <path
                        d="M450 250 L452 272 L472 272 L474 250"
                        fill="#e8eef2"
                        stroke="#d0d8df"
                        strokeWidth="1"
                      />
                    </g>
                  )}
                </SelectionRing>
              </PartHit>

              {/* —— RADIATOR —— */}
              <PartHit
                id="radiator"
                active={isActive("radiator")}
                hovered={hovered === "radiator"}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Radiator"
              >
                <SelectionRing show={isHot("radiator")}>
                  {onderdelen.radiator.type === "design" ? (
                    <g>
                      {/* vertical towel radiator */}
                      <rect
                        x="392"
                        y="138"
                        width="8"
                        height="95"
                        rx="2"
                        fill="url(#matteBlack)"
                        stroke={strokeFor("radiator")}
                        strokeWidth="2"
                        transform="skewY(26)"
                      />
                      {Array.from({ length: 8 }).map((_, i) => (
                        <rect
                          key={i}
                          x={402 + i * 7}
                          y={142 + i * 3.5}
                          width="5"
                          height={88 - i * 1}
                          rx="1.5"
                          fill={i % 2 === 0 ? "#2c3642" : "#3a4552"}
                        />
                      ))}
                      {/* towel hint */}
                      <rect
                        x="410"
                        y="175"
                        width="28"
                        height="8"
                        rx="2"
                        fill="#e8eef2"
                        opacity="0.85"
                        transform="skewY(20)"
                      />
                    </g>
                  ) : (
                    <g>
                      {/* classic panel radiator */}
                      <rect
                        x="395"
                        y="158"
                        width="62"
                        height="58"
                        rx="3"
                        fill="#b4c0c9"
                        stroke={strokeFor("radiator")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      {Array.from({ length: 5 }).map((_, i) => (
                        <line
                          key={i}
                          x1={405 + i * 10}
                          y1={165 + i * 5}
                          x2={405 + i * 10}
                          y2={205 + i * 5}
                          stroke="#8a97a3"
                          strokeWidth="2"
                          opacity="0.55"
                        />
                      ))}
                      {/* valves */}
                      <circle cx="400" cy="220" r="3" fill="url(#chrome)" />
                      <circle cx="455" cy="248" r="3" fill="url(#chrome)" />
                    </g>
                  )}
                </SelectionRing>
              </PartHit>
            </g>
          </svg>
        </motion.div>
      </div>

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/50 bg-white/75 px-3.5 py-1.5 text-xs text-[var(--rc-muted)] shadow-sm backdrop-blur-md">
        Klik een onderdeel — de camera draait ernaartoe
      </p>
    </div>
  );
}
