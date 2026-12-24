import * as THREE from "three";
import {
  BADGE_FONT_RATIO,
  BADGE_PADDING_X_RATIO,
  BADGE_PADDING_Y_RATIO,
  SEGMENTS_X,
  SEGMENTS_Y
} from "./carousel-constants";
const toTextureUrl = (src) => {
  if (!src.startsWith("/") || src.startsWith("//") || src.startsWith("/_next/")) return src;
  const neededPx = window.innerWidth * 0.9 * Math.min(window.devicePixelRatio, 2);
  const width = neededPx <= 1080 ? 1080 : 1920;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
};
const clampPct = (value) => Math.min(100, Math.max(0, value));
const disposeObject = (object) => {
  object.traverse((child) => {
    const mesh = child;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const material = mesh.material;
    if (Array.isArray(material)) {
      material.forEach((item) => {
        item.dispose();
      });
    } else {
      const shaderMaterial = material;
      const basicMaterial = material;
      shaderMaterial?.uniforms?.uBeforeMap?.value?.dispose?.();
      shaderMaterial?.uniforms?.uAfterMap?.value?.dispose?.();
      basicMaterial?.map?.dispose();
      material?.dispose();
    }
  });
};
function writeBentPositions(target, {
  width,
  height,
  centerX,
  centerY = 0,
  centerZ = 0,
  radius,
  segmentsX,
  segmentsY
}) {
  let i = 0;
  for (let yIndex = 0; yIndex <= segmentsY; yIndex += 1) {
    const localY = (1 - yIndex / segmentsY - 0.5) * height + centerY;
    for (let xIndex = 0; xIndex <= segmentsX; xIndex += 1) {
      const angle = (centerX + (xIndex / segmentsX - 0.5) * width) / radius;
      target[i] = Math.sin(angle) * radius;
      target[i + 1] = localY;
      target[i + 2] = radius - Math.cos(angle) * radius + centerZ;
      i += 3;
    }
  }
}
const createBentCardGeometry = (params) => {
  const segmentsX = params.segmentsX ?? SEGMENTS_X;
  const segmentsY = params.segmentsY ?? SEGMENTS_Y;
  const vertexCount = (segmentsX + 1) * (segmentsY + 1);
  const positions = new Float32Array(vertexCount * 3);
  writeBentPositions(positions, {
    ...params,
    centerY: params.centerY ?? 0,
    centerZ: params.centerZ ?? 0,
    segmentsX,
    segmentsY
  });
  const uvs = new Float32Array(vertexCount * 2);
  let u = 0;
  for (let yIndex = 0; yIndex <= segmentsY; yIndex += 1) {
    const v = 1 - yIndex / segmentsY;
    for (let xIndex = 0; xIndex <= segmentsX; xIndex += 1) {
      uvs[u] = xIndex / segmentsX;
      uvs[u + 1] = v;
      u += 2;
    }
  }
  const IndexArray = vertexCount > 65535 ? Uint32Array : Uint16Array;
  const indices = new IndexArray(segmentsX * segmentsY * 6);
  let i = 0;
  for (let yIndex = 0; yIndex < segmentsY; yIndex += 1) {
    for (let xIndex = 0; xIndex < segmentsX; xIndex += 1) {
      const a = yIndex * (segmentsX + 1) + xIndex;
      const b = a + 1;
      const c = a + segmentsX + 1;
      indices[i] = a;
      indices[i + 1] = c;
      indices[i + 2] = b;
      indices[i + 3] = b;
      indices[i + 4] = c;
      indices[i + 5] = c + 1;
      i += 6;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.userData.segmentsX = segmentsX;
  geometry.userData.segmentsY = segmentsY;
  return geometry;
};
const updateBentCardGeometry = (geometry, params) => {
  const segmentsX = params.segmentsX ?? SEGMENTS_X;
  const segmentsY = params.segmentsY ?? SEGMENTS_Y;
  if (geometry.userData.segmentsX !== segmentsX || geometry.userData.segmentsY !== segmentsY) {
    return false;
  }
  const attribute = geometry.getAttribute("position");
  writeBentPositions(attribute.array, {
    ...params,
    centerY: params.centerY ?? 0,
    centerZ: params.centerZ ?? 0,
    segmentsX,
    segmentsY
  });
  attribute.needsUpdate = true;
  geometry.computeBoundingSphere();
  return true;
};
const createBadgeTexture = (text, cardWidth, cardHeight, options = {}) => {
  const pixelRatio = options.pixelRatio ?? 2;
  const scale = options.scale ?? 1;
  const fontSize = Math.max(10, cardWidth * BADGE_FONT_RATIO) * scale;
  const paddingX = cardWidth * BADGE_PADDING_X_RATIO * scale;
  const paddingY = cardHeight * BADGE_PADDING_Y_RATIO * scale;
  const measureCanvas = document.createElement("canvas");
  const measureContext = measureCanvas.getContext("2d");
  if (!measureContext) return null;
  measureContext.font = `400 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const textWidth = measureContext.measureText(text).width;
  const width = Math.ceil(textWidth + paddingX * 2);
  const height = Math.ceil(fontSize * 1.42 + paddingY * 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * pixelRatio);
  canvas.height = Math.ceil(height * pixelRatio);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.scale(pixelRatio, pixelRatio);
  context.clearRect(0, 0, width, height);
  context.fillStyle = "rgba(12, 12, 12, 0.14)";
  context.strokeStyle = "rgba(255, 255, 255, 0.48)";
  context.lineWidth = Math.max(1, cardWidth / 695);
  context.beginPath();
  context.roundRect(0.5, 0.5, width - 1, height - 1, height / 2);
  context.fill();
  context.stroke();
  context.fillStyle = "#ffffff";
  context.font = `400 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, width / 2, height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = Math.max(1, options.anisotropy ?? 1);
  texture.needsUpdate = true;
  return {
    height,
    texture,
    width
  };
};
export {
  clampPct,
  createBadgeTexture,
  createBentCardGeometry,
  disposeObject,
  toTextureUrl,
  updateBentCardGeometry
};
