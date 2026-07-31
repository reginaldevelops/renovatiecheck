"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Focus, Maximize2, Minimize2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cameraFor } from "@/lib/configurator/camera";
import { grootteMeta } from "@/lib/configurator/defaults";
import { onderdeelLabels } from "@/lib/configurator/labels";
import type {
  ConfigOnderdeelKey,
  VloerTegelType,
} from "@/lib/configurator/types";
import { useConfigurator } from "./ConfiguratorProvider";

function floorFill(type: VloerTegelType): string {
  if (type === "betonlook") return "url(#floorBeton)";
  if (type === "visgraat") return "url(#floorVisgraat)";
  return "url(#floorStandaard)";
}

function PartHit({
  id,
  active,
  interactive,
  onSelect,
  onHover,
  label,
  children,
}: {
  id: ConfigOnderdeelKey;
  active: boolean;
  interactive: boolean;
  onSelect: (key: ConfigOnderdeelKey) => void;
  onHover: (key: ConfigOnderdeelKey | null) => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <g
      role={interactive ? "button" : "group"}
      tabIndex={interactive ? 0 : -1}
      aria-label={label}
      aria-pressed={interactive ? active : undefined}
      onClick={() => {
        if (interactive) onSelect(id);
      }}
      onMouseEnter={() => interactive && onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => interactive && onHover(id)}
      onBlur={() => onHover(null)}
      onKeyDown={(e) => {
        if (!interactive) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(id);
        }
      }}
      className={interactive ? "bathroom-part cursor-pointer" : undefined}
    >
      <title>{label}</title>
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
  const reduceMotion = useReducedMotion();

  const { onderdelen, badkamerGrootte } = config;
  const wallHeight = onderdelen.wandTegels.hoogte === "plafond" ? 1 : 0.5;
  const wastafelWidth =
    onderdelen.wastafel.breedte === "60cm"
      ? 78
      : onderdelen.wastafel.breedte === "90cm"
        ? 108
        : 138;
  const isLuxe = onderdelen.wastafel.design === "luxe";
  const meta = grootteMeta[badkamerGrootte];
  const interactive = step === "ontwerp";

  const camera = cameraFor(activeOnderdeel, {
    overview: cameraOverview || !activeOnderdeel || !interactive,
    grootte: badkamerGrootte,
  });

  const highlight = interactive ? (activeOnderdeel ?? hovered) : null;
  const isActive = (key: ConfigOnderdeelKey) => activeOnderdeel === key;
  const isHot = (key: ConfigOnderdeelKey) => highlight === key;
  const strokeFor = (key: ConfigOnderdeelKey) =>
    isHot(key) ? "#1f8a70" : "transparent";
  const dim = (key: ConfigOnderdeelKey) =>
    activeOnderdeel && activeOnderdeel !== key && !cameraOverview ? 0.45 : 1;

  const activeLabel = activeOnderdeel
    ? onderdeelLabels[activeOnderdeel].title
    : null;

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 110, damping: 22, mass: 0.8 };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(165deg,#e8eef3_0%,#f5f8fa_42%,#dde6ee_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(circle_at_30%_20%,rgba(31,138,112,0.14),transparent_42%),radial-gradient(circle_at_75%_15%,rgba(70,110,140,0.12),transparent_38%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(26,35,50,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,35,50,0.04) 1px, transparent 1px)",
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
          {interactive && activeLabel && !cameraOverview && (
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

      {interactive && activeOnderdeel && (
        <button
          type="button"
          onClick={() => setCameraOverview(!cameraOverview)}
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-2 rounded-xl border border-white/60 bg-white/80 px-3 py-2 text-xs font-medium text-[var(--rc-ink)] shadow-sm backdrop-blur-md hover:bg-white sm:right-5 sm:top-5"
        >
          {cameraOverview ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          {cameraOverview ? "Terug naar focus" : "Overzicht"}
        </button>
      )}

      <div
        className="relative z-[1] flex h-full w-full items-center justify-center px-2"
        style={{ perspective: "1600px" }}
      >
        <motion.div
          animate={{
            rotateY: camera.rotateY,
            rotateX: camera.rotateX,
            scale: camera.scale,
            x: camera.x,
            y: camera.y,
          }}
          transition={transition}
          style={{ transformStyle: "preserve-3d", transformOrigin: "50% 55%" }}
          className="relative will-change-transform"
        >
          <svg
            viewBox="40 20 560 440"
            className="h-[min(82vh,880px)] w-[min(96vw,1080px)] max-w-none drop-shadow-[0_48px_68px_rgba(26,35,50,0.16)]"
            role="group"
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
              <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e8eef2" />
                <stop offset="45%" stopColor="#9aa7b3" />
                <stop offset="100%" stopColor="#5c6b78" />
              </linearGradient>
              <linearGradient id="matteBlack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3a4552" />
                <stop offset="100%" stopColor="#1a2332" />
              </linearGradient>
              <linearGradient id="woodDark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5a463a" />
                <stop offset="100%" stopColor="#2a201a" />
              </linearGradient>
              <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f3efe8" />
                <stop offset="100%" stopColor="#d9d0c2" />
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
                width="32"
                height="18"
                patternUnits="userSpaceOnUse"
                patternTransform="skewX(-30) scale(1.2)"
              >
                <rect width="32" height="18" fill="#cdd7df" />
                <rect
                  x="1"
                  y="1"
                  width="30"
                  height="16"
                  fill="none"
                  stroke="#b4c0c9"
                  strokeWidth="1.2"
                />
              </pattern>
              <pattern
                id="floorBeton"
                width="64"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <rect width="64" height="36" fill="#a3afb8" />
                <rect
                  width="64"
                  height="36"
                  fill="none"
                  stroke="#8e9aa4"
                  strokeWidth="1.5"
                />
                <circle cx="14" cy="12" r="1" fill="#8a969f" opacity="0.35" />
                <circle cx="40" cy="22" r="1.4" fill="#8a969f" opacity="0.25" />
                <circle cx="52" cy="10" r="0.8" fill="#8a969f" opacity="0.3" />
              </pattern>
              <pattern
                id="floorVisgraat"
                width="28"
                height="14"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(30)"
              >
                <rect width="28" height="14" fill="#cbb79a" />
                <path
                  d="M0 7 L14 0 L28 7 L14 14 Z"
                  fill="#b89d78"
                  stroke="#9a815f"
                  strokeWidth="0.6"
                />
                <path
                  d="M0 7 L14 14 M14 0 L28 7"
                  stroke="#a88c68"
                  strokeWidth="0.5"
                  opacity="0.7"
                />
              </pattern>
              <pattern
                id="metroTiles"
                width="20"
                height="11"
                patternUnits="userSpaceOnUse"
              >
                <rect width="20" height="11" fill="#eef3f6" />
                <rect
                  x="0.6"
                  y="0.6"
                  width="18.8"
                  height="9.8"
                  fill="none"
                  stroke="#c2ced7"
                  strokeWidth="0.9"
                />
              </pattern>
              <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow
                  dx="0"
                  dy="10"
                  stdDeviation="8"
                  floodColor="#1a2332"
                  floodOpacity="0.18"
                />
              </filter>
            </defs>

            <g>
              <ellipse
                cx="320"
                cy="378"
                rx="195"
                ry="34"
                fill="rgba(26,35,50,0.13)"
              />

              {/* Floor */}
              <PartHit
                id="vloerTegels"
                active={isActive("vloerTegels")}
                interactive={interactive}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Vloertegels"
              >
                <g opacity={dim("vloerTegels")}>
                  <polygon
                    points="320,365 490,278 320,190 150,278"
                    fill={floorFill(onderdelen.vloerTegels.type)}
                    stroke={strokeFor("vloerTegels")}
                    strokeWidth="3.5"
                    filter="url(#softShadow)"
                  />
                </g>
              </PartHit>

              {/* Walls */}
              <PartHit
                id="wandTegels"
                active={isActive("wandTegels")}
                interactive={interactive}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Wandtegels"
              >
                <g opacity={dim("wandTegels")}>
                  <polygon
                    points="150,278 320,190 320,40 150,128"
                    fill="url(#wallLeft)"
                    stroke={strokeFor("wandTegels")}
                    strokeWidth="3.5"
                  />
                  <polygon
                    points="320,190 490,278 490,128 320,40"
                    fill="url(#wallRight)"
                    stroke={strokeFor("wandTegels")}
                    strokeWidth="3.5"
                  />
                  {/* Same metro tile pattern; height encodes deel/plafond */}
                  <polygon
                    points={`150,278 320,190 320,${190 - 150 * wallHeight} 150,${278 - 150 * wallHeight}`}
                    fill="url(#metroTiles)"
                    opacity="0.95"
                  />
                  <polygon
                    points={`320,190 490,278 490,${278 - 150 * wallHeight} 320,${190 - 150 * wallHeight}`}
                    fill="url(#metroTiles)"
                    opacity="0.85"
                  />
                  {onderdelen.wandTegels.hoogte === "deel" && (
                    <>
                      <polyline
                        points={`150,${278 - 150 * wallHeight} 320,${190 - 150 * wallHeight} 490,${278 - 150 * wallHeight}`}
                        fill="none"
                        stroke="#9aab8a"
                        strokeWidth="2"
                        opacity="0.55"
                      />
                    </>
                  )}
                </g>
              </PartHit>

              <polygon
                points="320,40 490,128 320,88 150,128"
                fill="#f8fbfc"
                opacity="0.92"
                stroke="#d5dee5"
                strokeWidth="1"
              />

              {/* Douche */}
              <PartHit
                id="douche"
                active={isActive("douche")}
                interactive={interactive}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Douche"
              >
                <g opacity={dim("douche")}>
                  {onderdelen.douche.type === "inloopdouche" ? (
                    <g>
                      <polygon
                        points="200,250 275,212 310,230 235,268"
                        fill="rgba(140,190,205,0.25)"
                        stroke={strokeFor("douche")}
                        strokeWidth="3"
                      />
                      <line
                        x1="215"
                        y1="255"
                        x2="298"
                        y2="214"
                        stroke="#5f7280"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <polygon
                        points="275,212 275,100 312,82 312,194"
                        fill="rgba(210,235,245,0.28)"
                        stroke="rgba(255,255,255,0.9)"
                        strokeWidth="2.5"
                      />
                      <line
                        x1="290"
                        y1="105"
                        x2="300"
                        y2="180"
                        stroke="rgba(255,255,255,0.55)"
                        strokeWidth="2"
                      />
                      <ellipse cx="245" cy="112" rx="17" ry="8" fill="url(#chrome)" />
                      <rect x="242" y="112" width="6" height="30" rx="1" fill="url(#chrome)" />
                      {onderdelen.douche.thermostaatkraan && (
                        <g>
                          <rect
                            x="218"
                            y="160"
                            width="28"
                            height="16"
                            rx="4"
                            fill="url(#chrome)"
                            transform="skewY(-26)"
                          />
                          <circle cx="232" cy="166" r="4" fill="#eef3f6" />
                          <circle cx="242" cy="161" r="3" fill="#d5dee5" />
                        </g>
                      )}
                    </g>
                  ) : (
                    <g>
                      <polygon
                        points="205,252 278,214 278,102 205,140"
                        fill="rgba(220,235,242,0.4)"
                        stroke={strokeFor("douche")}
                        strokeWidth="3"
                      />
                      <polygon
                        points="278,214 322,192 322,84 278,102"
                        fill="rgba(210,228,238,0.38)"
                        stroke={strokeFor("douche")}
                        strokeWidth="2.5"
                      />
                      <line x1="205" y1="140" x2="205" y2="252" stroke="url(#chrome)" strokeWidth="3.5" />
                      <line x1="278" y1="102" x2="278" y2="214" stroke="url(#chrome)" strokeWidth="3.5" />
                      <line x1="322" y1="84" x2="322" y2="192" stroke="url(#chrome)" strokeWidth="3" />
                      <line x1="205" y1="140" x2="278" y2="102" stroke="url(#chrome)" strokeWidth="3" />
                      <line x1="278" y1="102" x2="322" y2="84" stroke="url(#chrome)" strokeWidth="2.5" />
                      <circle cx="265" cy="165" r="4.5" fill="url(#chrome)" />
                      <polygon
                        points="210,246 274,212 316,232 252,266"
                        fill="#d8e1e8"
                        opacity="0.9"
                      />
                      <ellipse cx="248" cy="118" rx="13" ry="6" fill="url(#chrome)" />
                      <rect x="245" y="118" width="5" height="24" fill="url(#chrome)" />
                      {onderdelen.douche.thermostaatkraan && (
                        <g>
                          <rect
                            x="224"
                            y="162"
                            width="26"
                            height="15"
                            rx="4"
                            fill="url(#chrome)"
                            transform="skewY(-26)"
                          />
                          <circle cx="237" cy="168" r="4" fill="#eef3f6" />
                        </g>
                      )}
                    </g>
                  )}
                </g>
              </PartHit>

              {/* Bad */}
              <AnimatePresence>
                {onderdelen.bad.aanwezig && (
                  <motion.g
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <PartHit
                      id="bad"
                      active={isActive("bad")}
                      interactive={interactive}
                      onSelect={setActiveOnderdeel}
                      onHover={setHovered}
                      label="Bad"
                    >
                      <g opacity={dim("bad")}>
                        {onderdelen.bad.type === "vrijstaand" ? (
                          <g>
                            <ellipse cx="405" cy="322" rx="66" ry="15" fill="rgba(26,35,50,0.12)" />
                            {/* outer tub */}
                            <path
                              d="M345 292 C345 268, 465 268, 465 292 C465 318, 345 318, 345 292 Z"
                              fill="url(#porcelain)"
                              stroke={strokeFor("bad")}
                              strokeWidth="3.5"
                            />
                            {/* side depth */}
                            <path
                              d="M345 292 C345 312, 465 312, 465 292 L458 304 C458 318, 352 318, 352 304 Z"
                              fill="#d8e1e8"
                            />
                            {/* water */}
                            <ellipse cx="405" cy="288" rx="48" ry="16" fill="url(#water)" />
                            {/* rim */}
                            <ellipse
                              cx="405"
                              cy="292"
                              rx="60"
                              ry="22"
                              fill="none"
                              stroke="#ffffff"
                              strokeWidth="2"
                              opacity="0.65"
                            />
                            {/* block feet */}
                            <rect x="358" y="312" width="12" height="8" rx="2" fill="#6d7d8a" />
                            <rect x="440" y="312" width="12" height="8" rx="2" fill="#6d7d8a" />
                          </g>
                        ) : (
                          <g>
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
                            <polyline
                              points="345,308 390,330 480,284"
                              fill="none"
                              stroke="#b8c4cd"
                              strokeWidth="2"
                            />
                            <polygon
                              points="345,308 390,330 390,348 345,326"
                              fill="#c5d0d8"
                            />
                            {/* tile lip */}
                            <polyline
                              points="350,300 388,320 455,286"
                              fill="none"
                              stroke="#eef3f6"
                              strokeWidth="3"
                              opacity="0.8"
                            />
                          </g>
                        )}
                      </g>
                    </PartHit>
                  </motion.g>
                )}
              </AnimatePresence>

              {!onderdelen.bad.aanwezig && interactive && (
                <PartHit
                  id="bad"
                  active={isActive("bad")}
                  interactive={interactive}
                  onSelect={setActiveOnderdeel}
                  onHover={setHovered}
                  label="Bad toevoegen"
                >
                  <polygon
                    points="345,308 435,262 480,284 390,330"
                    fill={isHot("bad") ? "rgba(31,138,112,0.12)" : "rgba(255,255,255,0.12)"}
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

              {/* Wastafel */}
              <PartHit
                id="wastafel"
                active={isActive("wastafel")}
                interactive={interactive}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Wastafel"
              >
                <g opacity={dim("wastafel")}>
                  {/* Cabinet body */}
                  <polygon
                    points={`${228 - wastafelWidth * 0.16},${318} ${228 + wastafelWidth * 0.38},${318 - wastafelWidth * 0.2} ${228 + wastafelWidth * 0.38},${352 - wastafelWidth * 0.14} ${228 - wastafelWidth * 0.16},${365}`}
                    fill={isLuxe ? "url(#woodDark)" : "#e8eef2"}
                    stroke={strokeFor("wastafel")}
                    strokeWidth="3.5"
                  />

                  {isLuxe ? (
                    <>
                      <line
                        x1={228 - wastafelWidth * 0.12}
                        y1={334}
                        x2={228 + wastafelWidth * 0.3}
                        y2={318}
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={228 + wastafelWidth * 0.04}
                        y1={338}
                        x2={228 + wastafelWidth * 0.2}
                        y2={328}
                        stroke="url(#chrome)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      {/* thick stone top */}
                      <polygon
                        points={`${208 - wastafelWidth * 0.12},${300} ${208 + wastafelWidth * 0.5},${300 - wastafelWidth * 0.22} ${240 + wastafelWidth * 0.38},${316 - wastafelWidth * 0.14} ${224 - wastafelWidth * 0.02},${336}`}
                        fill="url(#stone)"
                        stroke={strokeFor("wastafel")}
                        strokeWidth="2"
                      />
                      <polygon
                        points={`${208 - wastafelWidth * 0.12},${300} ${224 - wastafelWidth * 0.02},${336} ${224 - wastafelWidth * 0.02},${344} ${208 - wastafelWidth * 0.12},${308}`}
                        fill="#cfc4b4"
                      />
                      {/* vessel basin */}
                      <ellipse
                        cx={236 + wastafelWidth * 0.1}
                        cy={312}
                        rx={wastafelWidth * 0.17}
                        ry={13}
                        fill="url(#porcelain)"
                        stroke="#c5d0d8"
                        strokeWidth="1.5"
                      />
                      <ellipse
                        cx={236 + wastafelWidth * 0.1}
                        cy={312}
                        rx={wastafelWidth * 0.11}
                        ry={7}
                        fill="#b9cdd8"
                      />
                      {/* mirror frame */}
                      <rect
                        x={200}
                        y={235}
                        width={wastafelWidth * 0.4}
                        height={52}
                        rx="3"
                        fill="#1a2332"
                        opacity="0.88"
                        transform="skewX(-30)"
                      />
                      <rect
                        x={204}
                        y={239}
                        width={wastafelWidth * 0.34}
                        height={44}
                        rx="2"
                        fill="#d8e8f0"
                        opacity="0.55"
                        transform="skewX(-30)"
                      />
                    </>
                  ) : (
                    <>
                      <line
                        x1={228 - wastafelWidth * 0.08}
                        y1={340}
                        x2={228 + wastafelWidth * 0.28}
                        y2={324}
                        stroke="rgba(26,35,50,0.1)"
                        strokeWidth="2"
                      />
                      <polygon
                        points={`${212 - wastafelWidth * 0.1},${305} ${212 + wastafelWidth * 0.46},${305 - wastafelWidth * 0.21} ${238 + wastafelWidth * 0.36},${318 - wastafelWidth * 0.13} ${228 - wastafelWidth * 0.02},${334}`}
                        fill="url(#porcelain)"
                        stroke={strokeFor("wastafel")}
                        strokeWidth="2"
                      />
                      <ellipse
                        cx={234 + wastafelWidth * 0.1}
                        cy={318}
                        rx={wastafelWidth * 0.18}
                        ry={10}
                        fill="#c5d5de"
                      />
                    </>
                  )}

                  {/* Faucet */}
                  {onderdelen.wastafel.inbouwKraan ? (
                    <g>
                      <rect
                        x={228 + wastafelWidth * 0.05}
                        y={isLuxe ? 268 : 278}
                        width={isLuxe ? 30 : 22}
                        height={8}
                        rx="2"
                        fill={isLuxe ? "url(#matteBlack)" : "url(#chrome)"}
                        transform="skewX(-28)"
                      />
                      <path
                        d={`M${240 + wastafelWidth * 0.08} ${isLuxe ? 276 : 286} Q ${240 + wastafelWidth * 0.08} ${300} ${248 + wastafelWidth * 0.08} ${308}`}
                        fill="none"
                        stroke={isLuxe ? "#1a2332" : "#7a8c99"}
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
                        height={18}
                        rx="2"
                        fill={isLuxe ? "url(#matteBlack)" : "url(#chrome)"}
                      />
                      <path
                        d={`M${240 + wastafelWidth * 0.08} ${292} Q ${254 + wastafelWidth * 0.08} ${286} ${250 + wastafelWidth * 0.08} ${302}`}
                        fill="none"
                        stroke={isLuxe ? "#1a2332" : "#7a8c99"}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                </g>
              </PartHit>

              {/* WC */}
              <PartHit
                id="wc"
                active={isActive("wc")}
                interactive={interactive}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Toilet"
              >
                <g opacity={dim("wc")}>
                  {onderdelen.wc.type === "hangend" ? (
                    <g>
                      <rect
                        x="432"
                        y="140"
                        width="32"
                        height="42"
                        rx="5"
                        fill="#e8eef2"
                        stroke={strokeFor("wc")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      <rect
                        x="440"
                        y="152"
                        width="12"
                        height="5"
                        rx="1.5"
                        fill="#8a97a3"
                        transform="skewY(26)"
                      />
                      {/* floating gap */}
                      <ellipse
                        cx="462"
                        cy="232"
                        rx="25"
                        ry="13"
                        fill="url(#porcelain)"
                        stroke={strokeFor("wc")}
                        strokeWidth="2.5"
                      />
                      <ellipse cx="462" cy="230" rx="14" ry="7" fill="#d0dae2" />
                      <line
                        x1="448"
                        y1="248"
                        x2="476"
                        y2="248"
                        stroke="#c5d0d8"
                        strokeWidth="2"
                        strokeDasharray="3 3"
                        opacity="0.7"
                      />
                    </g>
                  ) : (
                    <g>
                      <rect
                        x="440"
                        y="162"
                        width="28"
                        height="46"
                        rx="3"
                        fill="url(#porcelain)"
                        stroke={strokeFor("wc")}
                        strokeWidth="3"
                        transform="skewY(26)"
                      />
                      <circle cx="458" cy="180" r="3.5" fill="#a8b6c0" />
                      <ellipse
                        cx="464"
                        cy="244"
                        rx="23"
                        ry="14"
                        fill="url(#porcelain)"
                        stroke={strokeFor("wc")}
                        strokeWidth="2.5"
                      />
                      <ellipse cx="464" cy="242" rx="12" ry="7" fill="#d0dae2" />
                      {/* pedestal to floor */}
                      <path
                        d="M450 252 L453 278 L475 278 L478 252 Z"
                        fill="#e4ebf0"
                        stroke="#cfd8df"
                        strokeWidth="1.2"
                      />
                      <ellipse cx="464" cy="278" rx="14" ry="4" fill="#d5dee5" />
                    </g>
                  )}
                </g>
              </PartHit>

              {/* Radiator — both variants in wall plane */}
              <PartHit
                id="radiator"
                active={isActive("radiator")}
                interactive={interactive}
                onSelect={setActiveOnderdeel}
                onHover={setHovered}
                label="Radiator"
              >
                <g opacity={dim("radiator")}>
                  {onderdelen.radiator.type === "design" ? (
                    <g transform="skewY(26)">
                      <rect
                        x="400"
                        y="125"
                        width="10"
                        height="100"
                        rx="2"
                        fill="url(#matteBlack)"
                        stroke={strokeFor("radiator")}
                        strokeWidth="2"
                      />
                      {Array.from({ length: 7 }).map((_, i) => (
                        <rect
                          key={i}
                          x={412 + i * 8}
                          y={128}
                          width="5"
                          height={94}
                          rx="1.5"
                          fill={i % 2 === 0 ? "#2a3340" : "#3a4552"}
                        />
                      ))}
                      <rect
                        x="418"
                        y="160"
                        width="36"
                        height="9"
                        rx="2"
                        fill="#eef3f6"
                        opacity="0.9"
                      />
                    </g>
                  ) : (
                    <g transform="skewY(26)">
                      <rect
                        x="400"
                        y="155"
                        width="70"
                        height="55"
                        rx="3"
                        fill="#b7c3cc"
                        stroke={strokeFor("radiator")}
                        strokeWidth="3"
                      />
                      {Array.from({ length: 6 }).map((_, i) => (
                        <line
                          key={i}
                          x1={410 + i * 10}
                          y1={162}
                          x2={410 + i * 10}
                          y2={202}
                          stroke="#9aa7b3"
                          strokeWidth="2.5"
                        />
                      ))}
                      <circle cx="404" cy="214" r="3.5" fill="url(#chrome)" />
                      <circle cx="466" cy="214" r="3.5" fill="url(#chrome)" />
                    </g>
                  )}
                </g>
              </PartHit>
            </g>
          </svg>
        </motion.div>
      </div>

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 rounded-full border border-white/50 bg-white/75 px-3.5 py-1.5 text-xs text-[var(--rc-muted)] shadow-sm backdrop-blur-md sm:block">
        {interactive
          ? "Klik een onderdeel — de camera zoomt ernaartoe"
          : "Kies eerst de badkamergrootte in de sidebar"}
      </p>
    </div>
  );
}
