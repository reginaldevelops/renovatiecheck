import * as THREE from "three";
import type { VloerTegelType } from "@/lib/configurator/types";

function makeTileTexture(
  kind: VloerTegelType,
  size = 512,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  if (kind === "betonlook") {
    ctx.fillStyle = "#9aa6af";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 2.2;
      ctx.fillStyle = `rgba(120,130,138,${0.15 + Math.random() * 0.25})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(110,120,128,0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, size - 4, size - 4);
  } else if (kind === "visgraat") {
    ctx.fillStyle = "#cbb79a";
    ctx.fillRect(0, 0, size, size);
    const plankW = size / 8;
    const plankH = size / 4;
    for (let y = -plankH; y < size + plankH; y += plankH / 2) {
      for (let x = -plankW; x < size + plankW; x += plankW) {
        const flip = Math.floor((y / (plankH / 2) + x / plankW) % 2);
        ctx.save();
        ctx.translate(x + plankW / 2, y + plankH / 2);
        ctx.rotate(flip ? Math.PI / 4 : -Math.PI / 4);
        ctx.fillStyle = flip ? "#b89d78" : "#c4ad8c";
        ctx.strokeStyle = "#9a815f";
        ctx.lineWidth = 2;
        ctx.fillRect(-plankW * 0.7, -plankH * 0.18, plankW * 1.4, plankH * 0.36);
        ctx.strokeRect(-plankW * 0.7, -plankH * 0.18, plankW * 1.4, plankH * 0.36);
        ctx.restore();
      }
    }
  } else {
    ctx.fillStyle = "#d5dee5";
    ctx.fillRect(0, 0, size, size);
    const cells = 6;
    const cell = size / cells;
    ctx.strokeStyle = "#b4c0c9";
    ctx.lineWidth = 3;
    for (let i = 0; i <= cells; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cell);
      ctx.lineTo(size, i * cell);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const cache = new Map<string, THREE.CanvasTexture>();

export function getFloorTexture(
  type: VloerTegelType,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const key = `${type}:${repeatX}:${repeatY}`;
  let tex = cache.get(key);
  if (!tex) {
    tex = makeTileTexture(type);
    tex.repeat.set(repeatX, repeatY);
    cache.set(key, tex);
  } else {
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

export function getWallTileTexture(
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const key = `metro:${repeatX}:${repeatY}`;
  let tex = cache.get(key);
  if (!tex) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#eef3f6";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#c2ced7";
    ctx.lineWidth = 3;
    const cols = 4;
    const rows = 3;
    const cw = 256 / cols;
    const rh = 128 / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        ctx.strokeRect(x * cw + 2, y * rh + 2, cw - 4, rh - 4);
      }
    }
    tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.repeat.set(repeatX, repeatY);
    cache.set(key, tex);
  }
  return tex;
}

export const accent = "#1f8a70";
export const porcelain = "#f4f7f9";
export const chrome = "#9aa7b3";
export const matteBlack = "#1f2833";
export const wood = "#3a2c24";
export const wallPaint = "#f3f6f8";
