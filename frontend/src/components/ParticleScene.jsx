import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../utils/animations";

gsap.registerPlugin(ScrollTrigger);

function isEarthLand(lon, lat) {
  const nAmerica = Math.exp(-(((lon + 1.75) / 0.55) ** 2 + ((lat - 0.72) / 0.36) ** 2));
  const sAmerica = Math.exp(-(((lon + 1.05) / 0.28) ** 2 + ((lat + 0.32) / 0.44) ** 2));
  const europe = Math.exp(-(((lon - 0.28) / 0.35) ** 2 + ((lat - 0.88) / 0.22) ** 2));
  const africa = Math.exp(-(((lon - 0.35) / 0.36) ** 2 + ((lat - 0.06) / 0.45) ** 2));
  const asia = Math.exp(-(((lon - 1.55) / 0.82) ** 2 + ((lat - 0.65) / 0.38) ** 2));
  const india = Math.exp(-(((lon - 1.36) / 0.16) ** 2 + ((lat - 0.34) / 0.2) ** 2));
  const australia = Math.exp(-(((lon - 2.35) / 0.32) ** 2 + ((lat + 0.44) / 0.22) ** 2));
  const val = Math.max(nAmerica, sAmerica, europe, africa, asia, india, australia);
  const coastlineNoise =
    0.08 * Math.sin(lon * 9.0 + lat * 7.0) + 0.05 * Math.cos(lon * 15.0 - lat * 11.0);
  return val + coastlineNoise > 0.38;
}

function sampleLogoFromImage(imgUrl, count) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const size = 280;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;

      const candidates = [];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 34) {
            candidates.push({
              nx: (x / size - 0.5) * 35.0,
              ny: (0.5 - y / size) * 35.0,
              r: r / 255,
              g: g / 255,
              b: b / 255,
              lum: lum / 255,
            });
          }
        }
      }

      if (candidates.length === 0) {
        resolve(null);
        return;
      }

      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        // Favor brighter golden/chrome strokes for high silhouette crispness
        let picked = candidates[Math.floor(Math.random() * candidates.length)];
        if (picked.lum < 0.48 && Math.random() < 0.65) {
          picked = candidates[Math.floor(Math.random() * candidates.length)];
        }
        const i3 = i * 3;
        positions[i3] = picked.nx + (Math.random() - 0.5) * 0.09;
        positions[i3 + 1] = picked.ny + (Math.random() - 0.5) * 0.09;
        positions[i3 + 2] = (Math.random() - 0.5) * 0.72;

        // Preserve authentic gold/chrome logo colors with subtle lavender spark edges
        const isWarmGold = picked.r > picked.b + 0.14;
        if (isWarmGold) {
          colors[i3] = Math.min(1.0, picked.r * 1.05);
          colors[i3 + 1] = Math.min(1.0, picked.g * 0.96);
          colors[i3 + 2] = Math.min(1.0, picked.b * 0.9 + 0.04);
        } else {
          // Silver/chrome strokes get subtle Cognizance lavender tint
          colors[i3] = Math.min(1.0, picked.r * 0.92 + 0.12);
          colors[i3 + 1] = Math.min(1.0, picked.g * 0.86 + 0.05);
          colors[i3 + 2] = Math.min(1.0, picked.b * 1.0 + 0.18);
        }
      }

      resolve({ positions, colors });
    };
    img.onerror = () => resolve(null);
    img.src = imgUrl;
  });
}

function generateMorphPointCloud(count, logoSample) {
  const startPositions = new Float32Array(count * 3);
  const midPositions = new Float32Array(count * 3);
  const logoColors = new Float32Array(count * 3);
  const endPositions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const randoms = new Float32Array(count);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = Math.random();
    const v = Math.random();
    randoms[i] = Math.random();
    sizes[i] = Math.random() * 1.45 + 0.52;

    // ---------------------------------------------------------
    // STATE 0: ROCKET / LAUNCH CRAFT (Hero right side)
    // ---------------------------------------------------------
    let rx = 0, ry = 0, rz = 0;
    let nx = 0, ny = 0, nz = 1;
    const part = Math.random();

    if (part < 0.48) {
      const t = Math.pow(u, 0.88);
      const h = t * 26 - 12;
      let radius = 4.9;
      if (h > 4.2) {
        const coneT = (h - 4.2) / 9.8;
        radius = 4.9 * Math.pow(Math.max(0, 1.0 - coneT), 0.72);
      } else if (h < -8.0) {
        const tailT = (-8.0 - h) / 4.0;
        radius = 4.9 * (1.0 - 0.35 * tailT);
      }
      const theta = v * Math.PI * 2;
      const jitter = (Math.random() - 0.5) * 0.45;
      rx = (radius + jitter) * Math.cos(theta);
      rz = (radius + jitter) * Math.sin(theta);
      ry = h;
      nx = Math.cos(theta);
      ny = h > 4.2 ? 0.35 : 0.0;
      nz = Math.sin(theta);
    } else if (part < 0.68) {
      // Porthole window with balanced stochastic gold/purple/white ring
      const theta = v * Math.PI * 2;
      const isOuterRing = u > 0.58;
      const rad = isOuterRing
        ? 2.75 + (Math.random() - 0.5) * 0.55
        : Math.sqrt(u / 0.58) * 2.35;
      rx = Math.cos(theta) * rad;
      ry = Math.sin(theta) * rad + 1.4;
      rz = 4.8 + (Math.random() - 0.5) * 0.55;
      nx = Math.cos(theta) * (isOuterRing ? 0.85 : -0.35);
      ny = Math.sin(theta) * 0.45;
      nz = 0.65;
    } else if (part < 0.88) {
      const finIdx = Math.floor(Math.random() * 3);
      const baseAngle = (finIdx / 3) * Math.PI * 2 + 0.4;
      const rOut = 4.5 + u * 5.2;
      const finY = -12.5 + v * (7.6 - u * 4.0);
      const thickness = (Math.random() - 0.5) * 0.55;
      rx = Math.cos(baseAngle) * rOut - Math.sin(baseAngle) * thickness;
      rz = Math.sin(baseAngle) * rOut + Math.cos(baseAngle) * thickness;
      ry = finY;
      nx = Math.cos(baseAngle);
      ny = -0.35;
      nz = Math.sin(baseAngle);
    } else {
      const theta = v * Math.PI * 2;
      const depth = Math.pow(u, 1.35) * 6.5;
      const spread = 1.6 + depth * 0.42;
      rx = Math.cos(theta) * spread * (0.4 + 0.6 * Math.random());
      rz = Math.sin(theta) * spread * (0.4 + 0.6 * Math.random());
      ry = -12.2 - depth;
      nx = -0.5;
      ny = -0.7;
      nz = 0.3;
    }

    const nLen = Math.hypot(nx, ny, nz) || 1;
    normals[i3] = nx / nLen;
    normals[i3 + 1] = ny / nLen;
    normals[i3 + 2] = nz / nLen;

    startPositions[i3] = rx * 1.44;
    startPositions[i3 + 1] = ry * 1.44;
    startPositions[i3 + 2] = rz * 1.44;

    // ---------------------------------------------------------
    // STATE 1: UPLOADED VIBRANZA EVENT LOGO (About section right)
    // ---------------------------------------------------------
    if (logoSample) {
      midPositions[i3] = logoSample.positions[i3];
      midPositions[i3 + 1] = logoSample.positions[i3 + 1];
      midPositions[i3 + 2] = logoSample.positions[i3 + 2];
      logoColors[i3] = logoSample.colors[i3];
      logoColors[i3 + 1] = logoSample.colors[i3 + 1];
      logoColors[i3 + 2] = logoSample.colors[i3 + 2];
    } else {
      const arm = Math.random() > 0.5 ? 1 : -1;
      const t = Math.random();
      midPositions[i3] = arm * t * 12.5 + (Math.random() - 0.5) * 1.6;
      midPositions[i3 + 1] = -11.5 + t * 23.0;
      midPositions[i3 + 2] = (Math.random() - 0.5) * 2.4;
      logoColors[i3] = 0.95;
      logoColors[i3 + 1] = 0.68;
      logoColors[i3 + 2] = 0.25;
    }

    // ---------------------------------------------------------
    // STATE 2: ROTATING 3D CONTINENTAL EARTH GLOBE
    // ---------------------------------------------------------
    const radius = 16.5;
    let placed = false;
    let ex = 0, ey = 0, ez = 0;

    if (i % 5 !== 0) {
      for (let attempt = 0; attempt < 22; attempt++) {
        const rLon = (Math.random() - 0.5) * Math.PI * 2;
        const rLat = Math.asin(2 * Math.random() - 1);
        if (isEarthLand(rLon, rLat)) {
          const r = radius + (Math.random() - 0.5) * 0.55;
          ex = r * Math.cos(rLat) * Math.cos(rLon);
          ey = r * Math.sin(rLat);
          ez = r * Math.cos(rLat) * Math.sin(rLon);
          placed = true;
          break;
        }
      }
    }
    if (!placed) {
      const idx = i + 0.5;
      const y = 1 - (idx / count) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * idx;
      ex = Math.cos(theta) * rSlice * radius;
      ey = y * radius;
      ez = Math.sin(theta) * rSlice * radius;
    }

    endPositions[i3] = ex;
    endPositions[i3 + 1] = ey;
    endPositions[i3 + 2] = ez;
  }

  return {
    startPositions,
    midPositions,
    logoColors,
    endPositions,
    normals,
    sizes,
    randoms,
  };
}

function generateStarfield(count) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const randoms = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 120;
    positions[i3 + 1] = (Math.random() - 0.5) * 78;
    positions[i3 + 2] = (Math.random() - 0.5) * 52 - 6;
    sizes[i] = Math.random() * 2.2 + 0.8;
    randoms[i] = Math.random();

    if (Math.random() > 0.42) {
      colors[i3] = 0.52;
      colors[i3 + 1] = 0.25;
      colors[i3 + 2] = 0.74;
    } else {
      colors[i3] = 1.0;
      colors[i3 + 1] = 1.0;
      colors[i3 + 2] = 1.0;
    }
  }

  return { positions, sizes, colors, randoms };
}

function createPerspectiveMatrix(fovDeg, aspect, near, far) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

const MORPH_VS = `
  attribute vec3 position;
  attribute vec3 aTarget;
  attribute vec3 aLogoColor;
  attribute vec3 aTarget2;
  attribute vec3 normal;
  attribute float aSize;
  attribute float aRandom;

  uniform mat4 uProjection;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uTilt;
  uniform float uIsMobile;
  uniform float uDpr;

  varying vec3 vColor;
  varying float vAlpha;

  mat3 rotateY(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  }

  mat3 rotateX(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }

  mat3 rotateZ(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
  }

  void main() {
    // 1. Rocket pointed UP-RIGHT diagonally (large scale hero centerpiece)
    mat3 rocketTilt = rotateZ(0.62 + cos(uTime * 0.15) * 0.04) * rotateY(-0.42 + sin(uTime * 0.2) * 0.08);
    vec3 posA = rocketTilt * position;
    vec3 vNorm = rocketTilt * normal;
    posA += vec3(mix(14.5, 0.0, uIsMobile), 0.2, 0.0);

    float phase0 = posA.x * 0.02 + posA.z * 0.015;
    posA.y += sin(uTime * 0.37 + phase0) * 0.95 + sin(uTime * 0.61 + phase0 * 1.7) * 0.55;
    posA.x += sin(uTime * 0.29 + phase0 * 1.3) * 0.35;

    // 2. Uploaded VIBRANZA Event Logo (large & crisp in About section right)
    vec3 posB = aTarget + vec3(mix(14.2, 0.0, uIsMobile), -0.6, 0.0);
    float phase1 = posB.x * 0.02 + posB.z * 0.015;
    posB.y += sin(uTime * 0.37 + phase1) * 0.42 + sin(uTime * 0.61 + phase1 * 1.7) * 0.22;

    // 3. Rotating Earth Globe (Workshops / Sponsors / FAQs center)
    vec3 posC = rotateY(uTime * 0.12) * aTarget2;
    float phase2 = posC.x * 0.02 + posC.z * 0.015;
    posC.y += sin(uTime * 0.37 + phase2) * 0.8;

    // 3-Stage Smooth Hermite Morph + Graceful Helical Swirl
    vec3 targetPos;
    float colorT;
    if (uProgress <= 1.0) {
      float t = clamp(uProgress, 0.0, 1.0);
      float st = t * t * (3.0 - 2.0 * t);
      float burst = sin(st * 3.14159);
      float rndOff = (aRandom - 0.5) * 2.0;
      vec3 lerped = mix(posA, posB, st);
      lerped = rotateY(burst * rndOff * 0.24) * lerped;
      targetPos = lerped + vNorm * burst * rndOff * 10.5;
      colorT = st;
    } else {
      float t = clamp(uProgress - 1.0, 0.0, 1.0);
      float st = t * t * (3.0 - 2.0 * t);
      float burst = sin(st * 3.14159);
      float rndOff = (aRandom - 0.5) * 2.0;
      vec3 safeDir = length(posC) > 0.001 ? normalize(posC) : vec3(0.0, 1.0, 0.0);
      vec3 lerped = mix(posB, posC, st);
      lerped = rotateY(burst * rndOff * 0.28) * lerped;
      targetPos = lerped + safeDir * burst * rndOff * 11.5;
      colorT = 1.0 + st;
    }

    float logoSharpness = 1.0 - smoothstep(0.0, 0.35, abs(uProgress - 1.0));
    float driftAmp = mix(0.16, 0.05, logoSharpness);
    float rndPhase = aRandom * 6.28318;
    targetPos += vec3(
      sin(uTime * 0.5 + rndPhase),
      cos(uTime * 0.4 + rndPhase * 1.5),
      sin(uTime * 0.3 + rndPhase * 0.5)
    ) * driftAmp;

    // Mouse repulsion bubble
    float mouseDist = distance(targetPos.xy, uMouse);
    float radius = 14.0;
    if (uIsMobile == 0.0 && mouseDist < radius) {
      float strength = pow(1.0 - (mouseDist / radius), 2.0);
      vec2 dir = length(targetPos.xy - uMouse) > 0.001 ? normalize(targetPos.xy - uMouse) : vec2(1.0, 0.0);
      targetPos.xy += dir * sin(strength * 3.14159) * 2.1 * strength;
    }

    targetPos = rotateX(uTilt.y) * rotateY(uTilt.x) * targetPos;

    vec4 mvPos = vec4(targetPos.x, targetPos.y, targetPos.z - 42.0, 1.0);
    gl_Position = uProjection * mvPos;
    float basePt = mix(228.0, 175.0, uIsMobile) * mix(1.0, 0.72, logoSharpness);
    gl_PointSize = (basePt / -mvPos.z) * aSize * uDpr;

    // Stochastic Rocket colors -> Sampled Logo colors -> Earth Globe colors
    vec3 colorGold = vec3(0.95, 0.58, 0.10);
    vec3 colorPurple = vec3(0.68, 0.37, 0.97);
    vec3 colorWhite = vec3(0.86, 0.83, 0.96);

    vec3 splitDir = normalize(vec3(1.0, 0.25, 0.0));
    float splitT = dot(vNorm, splitDir);
    float purpleProb = smoothstep(-0.6, 0.6, splitT);

    vec3 astroColor = aRandom < purpleProb ? colorPurple : colorGold;
    if (fract(aRandom * 13.333) > 0.94) astroColor = colorWhite;

    vec3 earthColor = mix(vec3(0.45, 0.36, 0.68), vec3(0.95, 0.58, 0.10), 0.68);
    if (aRandom > 0.72) earthColor = vec3(1.0);

    vec3 finalColor = colorT <= 1.0
      ? mix(astroColor, aLogoColor, colorT)
      : mix(aLogoColor, earthColor, colorT - 1.0);

    vColor = min(finalColor, vec3(1.0));
    float midDissolveFade = sin(clamp(uProgress - 1.0, 0.0, 1.0) * 3.14159) * 0.24;
    float globeFade = smoothstep(1.2, 2.0, uProgress) * 0.16;
    vAlpha = mix(max(0.36, 0.82 - globeFade - midDissolveFade), 0.52, uIsMobile);
  }
`;

const MORPH_FS = `
  precision mediump float;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    float glow = pow(1.0 - (r * 2.0), 1.7);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

const STAR_VS = `
  attribute vec3 position;
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aRandom;

  uniform mat4 uProjection;
  uniform float uTime;
  uniform vec2 uTilt;
  uniform float uDpr;

  varying vec3 vColor;

  mat3 rotateY(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  }

  void main() {
    vColor = aColor;
    vec3 pos = position;
    float t = uTime * 0.18;
    float rnd = aRandom * 30.0;
    pos.x += sin(t + pos.y * 0.05 + rnd) * (1.8 + aRandom * 2.5);
    pos.y += cos(t * 0.7 + pos.z * 0.05 + rnd) * (1.8 + aRandom * 2.5);
    pos.z += sin(t * 0.9 + pos.x * 0.05 + rnd) * (3.5 + aRandom * 4.0);
    pos = rotateY(uTilt.x * 0.35) * pos;

    vec4 mvPos = vec4(pos.x, pos.y, pos.z - 42.0, 1.0);
    gl_Position = uProjection * mvPos;
    gl_PointSize = (140.0 / max(8.0, -mvPos.z)) * aSize * uDpr;
  }
`;

const STAR_FS = `
  precision mediump float;
  varying vec3 vColor;

  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    float glow = pow(1.0 - (r * 2.0), 1.55);
    gl_FragColor = vec4(vColor * 1.1, glow * 0.9);
  }
`;

export default function ParticleScene({ showMorphModels = true }) {
  const canvasRef = useRef(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return undefined;

    let cancelled = false;
    const reduced = prefersReducedMotion();
    const isMobile = window.innerWidth < 768;
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const morphCount = isMobile ? 4200 : 15500;
    const starCount = isMobile ? 480 : 2100;

    const starData = generateStarfield(starCount);
    const starProg = createProgram(gl, STAR_VS, STAR_FS);
    const morphProg = showMorphModels ? createProgram(gl, MORPH_VS, MORPH_FS) : null;
    if (!starProg) return undefined;

    function createBuffer(data) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return buf;
    }

    const starBuffers = {
      position: createBuffer(starData.positions),
      aSize: createBuffer(starData.sizes),
      aColor: createBuffer(starData.colors),
      aRandom: createBuffer(starData.randoms),
    };

    let morphBuffers = null;
    let rafId;

    const setupMorph = async () => {
      const logoSample = showMorphModels
        ? await sampleLogoFromImage("/images/vibranza-logo.webp", morphCount)
        : null;
      if (cancelled) return;
      if (showMorphModels) {
        const morphData = generateMorphPointCloud(morphCount, logoSample);
        morphBuffers = {
          position: createBuffer(morphData.startPositions),
          aTarget: createBuffer(morphData.midPositions),
          aLogoColor: createBuffer(morphData.logoColors),
          aTarget2: createBuffer(morphData.endPositions),
          normal: createBuffer(morphData.normals),
          aSize: createBuffer(morphData.sizes),
          aRandom: createBuffer(morphData.randoms),
        };
      }
    };
    setupMorph();

    let projection = createPerspectiveMatrix(60, window.innerWidth / window.innerHeight, 0.1, 200);
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      projection = createPerspectiveMatrix(60, w / Math.max(1, h), 0.1, 200);
    };
    resize();
    window.addEventListener("resize", resize);

    const mouseTarget = { x: 999, y: 999, tiltX: 0, tiltY: 0 };
    const mouseCurrent = { x: 999, y: 999, tiltX: 0, tiltY: 0 };

    const handleMouseMove = (e) => {
      if (reduced || window.innerWidth < 768) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      const halfH = 42 * Math.tan((30 * Math.PI) / 180);
      const halfW = halfH * (window.innerWidth / window.innerHeight);
      mouseTarget.x = nx * halfW;
      mouseTarget.y = ny * halfH;
      mouseTarget.tiltX = nx * 0.13;
      mouseTarget.tiltY = -ny * 0.11;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let aboutEl = null;
    let stage2StartEl = null;
    let liveMusicalEl = null;
    let organisersEl = null;
    let partnersEl = null;

    const resolveAnchors = () => {
      if (!showMorphModels) return;
      if (!aboutEl || !aboutEl.isConnected) {
        aboutEl = document.querySelector(".about-section");
      }
      if (!stage2StartEl || !stage2StartEl.isConnected) {
        stage2StartEl =
          document.querySelector("#schedule") ||
          document.querySelector(".performers-container") ||
          aboutEl;
      }
      if (!liveMusicalEl || !liveMusicalEl.isConnected) {
        liveMusicalEl = document.querySelector("#live-musical");
      }
      if (!organisersEl || !organisersEl.isConnected) {
        organisersEl =
          document.querySelector(".organisers-section") ||
          document.querySelector("#team");
      }
      if (!partnersEl || !partnersEl.isConnected) {
        partnersEl =
          document.querySelector(".workshop-landing-section") ||
          document.querySelector(".faqgrid");
      }
    };
    resolveAnchors();

    const computeScrollTarget = () => {
      if (!showMorphModels) return 0;
      resolveAnchors();
      if (!aboutEl) return 0;

      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      // Stage 1 (0 -> 1): Hero Rocket -> VIBRANZA Event Logo (Hero to About)
      const aboutTop = aboutEl.getBoundingClientRect().top;
      const s1Start = vh * 0.94;
      const s1End = vh * 0.28;
      const s1 = Math.max(0, Math.min(1, (s1Start - aboutTop) / Math.max(1, s1Start - s1End)));

      // Stage 2 (0 -> 1): Three-step smooth flow (Logo -> Immediate Dissolve -> Swirl -> Earth Globe):
      // 2A (0.00 -> 0.36): Immediately dissolves the VIBRANZA Logo as "UNLEASH THE VIBE / EVENTS & PROGRAMS"
      //    (#schedule) enters view (~500px span so the dissolve is clearly visible right on Events & Programs).
      // 2B (0.36 -> 0.44): Drifts gently as dissolved cosmic swirl across BothDays & #live-musical (no Globe yet).
      // 2C (0.44 -> 1.00): Coalesces smoothly into the 3D Earth Globe after #live-musical passes, completing
      //    right at "LEADERSHIP & COMMITTEES / ORGANIZERS" (.organisers-section / #team).
      let s2 = 0;
      const globeTargetEl = organisersEl || partnersEl;
      if (stage2StartEl && globeTargetEl) {
        const aboutRect = aboutEl.getBoundingClientRect();
        const startRect = stage2StartEl.getBoundingClientRect();
        const endRect = globeTargetEl.getBoundingClientRect();
        const startEdge = stage2StartEl === aboutEl ? startRect.bottom : startRect.top;
        const aboutCompleteDocY = aboutRect.top + scrollY - vh * 0.28;
        const startDocY = Math.max(aboutCompleteDocY, startEdge + scrollY - vh * 0.90);
        const targetOffsetY = organisersEl ? vh * 0.02 : vh * 0.56;
        const rawCompleteDocY = endRect.top + scrollY - targetOffsetY;

        if (liveMusicalEl) {
          const liveRect = liveMusicalEl.getBoundingClientRect();
          const liveExitDocY = Math.max(
            startDocY + 420,
            liveRect.bottom + scrollY - vh * 0.60
          );
          const dissolveEndDocY = Math.min(
            liveExitDocY - 120,
            startDocY + Math.min(540, Math.max(320, vh * 0.58))
          );
          const globeEndDocY = Math.max(liveExitDocY + 280, rawCompleteDocY);
          const dissolveWeight = 0.36;
          const swirlEndWeight = 0.44;

          if (scrollY <= startDocY) {
            s2 = 0;
          } else if (scrollY <= dissolveEndDocY) {
            const frac = (scrollY - startDocY) / Math.max(1, dissolveEndDocY - startDocY);
            s2 = dissolveWeight * frac;
          } else if (scrollY <= liveExitDocY) {
            const frac =
              (scrollY - dissolveEndDocY) / Math.max(1, liveExitDocY - dissolveEndDocY);
            s2 = dissolveWeight + (swirlEndWeight - dissolveWeight) * frac;
          } else {
            const frac = Math.min(
              1,
              (scrollY - liveExitDocY) / Math.max(1, globeEndDocY - liveExitDocY)
            );
            s2 = swirlEndWeight + (1 - swirlEndWeight) * frac;
          }
        } else {
          const triggerY = vh * 0.85;
          const endY = organisersEl ? vh * 0.02 : vh * 0.72;
          const docDist = Math.max(240, endRect.top - startEdge);
          const totalSpan = Math.max(240, docDist + (triggerY - endY));
          const passed = Math.max(0, triggerY - startEdge);
          const dissolveSpan = Math.min(780, Math.max(280, docDist * 0.42));

          if (passed <= dissolveSpan) {
            s2 = 0.54 * (passed / dissolveSpan);
          } else {
            const restSpan = Math.max(120, totalSpan - dissolveSpan);
            s2 = 0.54 + 0.46 * Math.min(1, (passed - dissolveSpan) / restSpan);
          }
        }
        s2 = Math.max(0, Math.min(1, s2));
      }

      return s1 + s2;
    };

    const handleRefresh = () => {
      resolveAnchors();
      ScrollTrigger.refresh();
    };
    window.addEventListener("vibranze:refresh-scroll", handleRefresh);

    const starAttrs = {
      position: gl.getAttribLocation(starProg, "position"),
      aSize: gl.getAttribLocation(starProg, "aSize"),
      aColor: gl.getAttribLocation(starProg, "aColor"),
      aRandom: gl.getAttribLocation(starProg, "aRandom"),
    };
    const starUniforms = {
      uProjection: gl.getUniformLocation(starProg, "uProjection"),
      uTime: gl.getUniformLocation(starProg, "uTime"),
      uTilt: gl.getUniformLocation(starProg, "uTilt"),
      uDpr: gl.getUniformLocation(starProg, "uDpr"),
    };

    const morphAttrs = morphProg
      ? {
          position: gl.getAttribLocation(morphProg, "position"),
          aTarget: gl.getAttribLocation(morphProg, "aTarget"),
          aLogoColor: gl.getAttribLocation(morphProg, "aLogoColor"),
          aTarget2: gl.getAttribLocation(morphProg, "aTarget2"),
          normal: gl.getAttribLocation(morphProg, "normal"),
          aSize: gl.getAttribLocation(morphProg, "aSize"),
          aRandom: gl.getAttribLocation(morphProg, "aRandom"),
        }
      : null;
    const morphUniforms = morphProg
      ? {
          uProjection: gl.getUniformLocation(morphProg, "uProjection"),
          uProgress: gl.getUniformLocation(morphProg, "uProgress"),
          uTime: gl.getUniformLocation(morphProg, "uTime"),
          uMouse: gl.getUniformLocation(morphProg, "uMouse"),
          uTilt: gl.getUniformLocation(morphProg, "uTilt"),
          uIsMobile: gl.getUniformLocation(morphProg, "uIsMobile"),
          uDpr: gl.getUniformLocation(morphProg, "uDpr"),
        }
      : null;

    function bindAttrLoc(loc, buf, size) {
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.DEPTH_TEST);

    const startTime = performance.now();
    let lastNow = startTime;

    const render = (now = performance.now()) => {
      const dt = Math.min(0.25, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      const elapsed = reduced ? 0 : (now - startTime) * 0.001;

      const target = computeScrollTarget();
      if (reduced) {
        progressRef.current = target;
      } else {
        const diff = target - progressRef.current;
        const rate = Math.abs(diff) > 0.45 ? 11.0 : 6.8;
        const damp = 1 - Math.exp(-dt * rate);
        progressRef.current += diff * damp;
        if (Math.abs(target - progressRef.current) < 0.0005) {
          progressRef.current = target;
        }
      }

      const mouseDamp = 1 - Math.exp(-dt * 8.0);
      const tiltDamp = 1 - Math.exp(-dt * 5.0);
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * mouseDamp;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * mouseDamp;
      mouseCurrent.tiltX += (mouseTarget.tiltX - mouseCurrent.tiltX) * tiltDamp;
      mouseCurrent.tiltY += (mouseTarget.tiltY - mouseCurrent.tiltY) * tiltDamp;

      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(starProg);
      bindAttrLoc(starAttrs.position, starBuffers.position, 3);
      bindAttrLoc(starAttrs.aSize, starBuffers.aSize, 1);
      bindAttrLoc(starAttrs.aColor, starBuffers.aColor, 3);
      bindAttrLoc(starAttrs.aRandom, starBuffers.aRandom, 1);
      gl.uniformMatrix4fv(starUniforms.uProjection, false, projection);
      gl.uniform1f(starUniforms.uTime, elapsed);
      gl.uniform2f(starUniforms.uTilt, mouseCurrent.tiltX, mouseCurrent.tiltY);
      gl.uniform1f(starUniforms.uDpr, dpr);
      gl.drawArrays(gl.POINTS, 0, starCount);

      if (showMorphModels && morphProg && morphBuffers && morphAttrs && morphUniforms) {
        gl.useProgram(morphProg);
        bindAttrLoc(morphAttrs.position, morphBuffers.position, 3);
        bindAttrLoc(morphAttrs.aTarget, morphBuffers.aTarget, 3);
        bindAttrLoc(morphAttrs.aLogoColor, morphBuffers.aLogoColor, 3);
        bindAttrLoc(morphAttrs.aTarget2, morphBuffers.aTarget2, 3);
        bindAttrLoc(morphAttrs.normal, morphBuffers.normal, 3);
        bindAttrLoc(morphAttrs.aSize, morphBuffers.aSize, 1);
        bindAttrLoc(morphAttrs.aRandom, morphBuffers.aRandom, 1);

        gl.uniformMatrix4fv(morphUniforms.uProjection, false, projection);
        gl.uniform1f(morphUniforms.uProgress, progressRef.current);
        gl.uniform1f(morphUniforms.uTime, elapsed);
        gl.uniform2f(morphUniforms.uMouse, mouseCurrent.x, mouseCurrent.y);
        gl.uniform2f(morphUniforms.uTilt, mouseCurrent.tiltX, mouseCurrent.tiltY);
        gl.uniform1f(morphUniforms.uIsMobile, window.innerWidth < 768 ? 1.0 : 0.0);
        gl.uniform1f(morphUniforms.uDpr, dpr);
        gl.drawArrays(gl.POINTS, 0, morphCount);
      }

      if (!reduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("vibranze:refresh-scroll", handleRefresh);
    };
  }, [showMorphModels]);

  return (
    <div className="particle-scene-container" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
