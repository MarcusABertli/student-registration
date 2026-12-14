import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ConvexHull } from "three/examples/jsm/math/ConvexHull.js";
import { FEST_COMMITTEES } from "../data/organizersData";

const COLS = 5;
const CELL_SIZE = 256;

function seededRandom(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function hashTriplet(a, b, c) {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

function generateSphereSeeds(count) {
  const rng = seededRandom(73);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const pts = [];

  for (let i = 0; i < count; i += 1) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + (rng() - 0.5) * 0.25;
    pts.push(
      new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize()
    );
  }

  for (let iter = 0; iter < 32; iter += 1) {
    const forces = pts.map(() => new THREE.Vector3());
    for (let i = 0; i < count; i += 1) {
      for (let j = 0; j < count; j += 1) {
        if (i === j) continue;
        const diff = pts[i].clone().sub(pts[j]);
        const dist = diff.length() + 0.001;
        forces[i].add(diff.multiplyScalar(0.018 / (dist * dist)));
      }
    }
    for (let i = 0; i < count; i += 1) {
      pts[i].add(forces[i]).normalize();
    }
  }
  return pts;
}

function buildFacetedGlobeGeometry(count) {
  const seeds = generateSphereSeeds(count);
  const hull = new ConvexHull().setFromPoints(seeds);

  const hullTris = [];
  for (const face of hull.faces) {
    const triSeeds = [];
    let edge = face.edge;
    do {
      const pt = edge.head().point;
      triSeeds.push(seeds.indexOf(pt));
      edge = edge.next;
    } while (edge !== face.edge);
    hullTris.push({
      v: face.normal.clone().normalize(),
      seeds: triSeeds,
    });
  }

  const cells = seeds.map((seed, idx) => {
    const verts = hullTris
      .filter((t) => t.seeds.includes(idx))
      .map((t) => t.v);
    const ref =
      Math.abs(seed.y) > 0.98
        ? new THREE.Vector3(0, 0, -1)
        : new THREE.Vector3(0, 1, 0);
    const t1 = new THREE.Vector3().crossVectors(ref, seed).normalize();
    const t2 = new THREE.Vector3().crossVectors(seed, t1);
    return verts.sort(
      (a, b) =>
        Math.atan2(a.dot(t2), a.dot(t1)) - Math.atan2(b.dot(t2), b.dot(t1))
    );
  });

  const centres = cells.map((verts) =>
    verts.reduce((acc, v) => acc.add(v), new THREE.Vector3()).normalize()
  );
  const maxAngles = cells.map((verts, idx) =>
    Math.max(...verts.map((v) => v.angleTo(centres[idx])))
  );

  const topRadii = cells.map(
    (_, i) => 1.0 + ((i * 37) % 9) * 0.005 + (i % 6 === 2 ? 0.035 : 0)
  );
  const shrink = cells.map((_, i) => 0.895 + ((i * 53) % 7) * 0.008);
  const innerRadius = 0.84;
  const subDiv = 6;

  const tangents = centres.map((c) => {
    const ref =
      Math.abs(c.y) > 0.98
        ? new THREE.Vector3(0, 0, -1)
        : new THREE.Vector3(0, 1, 0);
    const t1 = new THREE.Vector3().crossVectors(ref, c).normalize();
    const t2 = new THREE.Vector3().crossVectors(c, t1).normalize();
    return { t1, t2 };
  });

  const liftPoint = (vec, idx, radius) =>
    vec
      .clone()
      .normalize()
      .sub(centres[idx])
      .multiplyScalar(shrink[idx])
      .add(centres[idx])
      .normalize()
      .multiplyScalar(radius);

  const projectUV = (vec, idx) => {
    const norm = vec.clone().normalize();
    const scale = 0.5 / Math.sin(Math.max(0.25, maxAngles[idx] * 0.92));
    return [
      0.5 + norm.dot(tangents[idx].t1) * scale,
      0.5 + norm.dot(tangents[idx].t2) * scale,
    ];
  };

  const positions = [];
  const normals = [];
  const uvs = [];
  const aShard = [];
  const aCentre = [];
  const aTop = [];

  const pushVert = (pos, norm, uv, shardIdx, topVal) => {
    positions.push(pos.x, pos.y, pos.z);
    normals.push(norm.x, norm.y, norm.z);
    uvs.push(uv[0], uv[1]);
    aShard.push(shardIdx);
    aCentre.push(centres[shardIdx].x, centres[shardIdx].y, centres[shardIdx].z);
    aTop.push(topVal);
  };

  const slerpNorm = (a, b, t) => a.clone().lerp(b, t).normalize();

  cells.forEach((verts, idx) => {
    const centre = centres[idx];
    for (let e = 0; e < verts.length; e += 1) {
      const va = verts[e];
      const vb = verts[(e + 1) % verts.length];

      const rimPt = (k) => {
        const p = slerpNorm(va, vb, k / subDiv);
        if (k === 0 || k === subDiv) return p;
        return slerpNorm(centre, p, 1 - hashTriplet(idx, e, k) * 0.08);
      };

      const gridPt = (row, col) => {
        if (row === 0) return centre.clone();
        if (row === subDiv) return rimPt(col);
        const left = slerpNorm(centre, va, row / subDiv);
        const right = slerpNorm(centre, vb, row / subDiv);
        return slerpNorm(left, right, col / row);
      };

      const pushTop = (pt) => {
        const p = liftPoint(pt, idx, topRadii[idx]);
        pushVert(p, p.clone().normalize(), projectUV(pt, idx), idx, 1);
      };

      for (let r = 0; r < subDiv; r += 1) {
        for (let c = 0; c <= r; c += 1) {
          pushTop(gridPt(r, c));
          pushTop(gridPt(r + 1, c));
          pushTop(gridPt(r + 1, c + 1));
          if (c < r) {
            pushTop(gridPt(r, c));
            pushTop(gridPt(r + 1, c + 1));
            pushTop(gridPt(r, c + 1));
          }
        }
      }

      for (let k = 0; k < subDiv; k += 1) {
        const pA = rimPt(k);
        const pB = rimPt(k + 1);
        const topA = liftPoint(pA, idx, topRadii[idx]);
        const topB = liftPoint(pB, idx, topRadii[idx]);
        const botA = liftPoint(pA, idx, innerRadius);
        const botB = liftPoint(pB, idx, innerRadius);

        const wallNorm = new THREE.Vector3()
          .subVectors(topB, topA)
          .cross(topA.clone().normalize())
          .normalize();
        if (wallNorm.dot(topA.clone().normalize().sub(centre)) < 0) {
          wallNorm.negate();
        }

        const uvA = projectUV(pA, idx);
        const uvB = projectUV(pB, idx);

        pushVert(topA, wallNorm, uvA, idx, 0.999);
        pushVert(botA, wallNorm, uvA, idx, 0);
        pushVert(topB, wallNorm, uvB, idx, 0.999);

        pushVert(topB, wallNorm, uvB, idx, 0.999);
        pushVert(botA, wallNorm, uvA, idx, 0);
        pushVert(botB, wallNorm, uvB, idx, 0);
      }
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("aShard", new THREE.Float32BufferAttribute(aShard, 1));
  geometry.setAttribute("aCentre", new THREE.Float32BufferAttribute(aCentre, 3));
  geometry.setAttribute("aTop", new THREE.Float32BufferAttribute(aTop, 1));
  geometry.computeBoundingSphere();

  return { geometry, centres, topRadii };
}

async function buildCommitteeAtlas(committees) {
  const rows = Math.ceil(committees.length / COLS);
  const canvas = document.createElement("canvas");
  canvas.width = COLS * CELL_SIZE;
  canvas.height = rows * CELL_SIZE;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#03140c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await Promise.all(
    committees.map(
      (item, idx) =>
        new Promise((resolve) => {
          const cx = (idx % COLS) * CELL_SIZE;
          const cy = Math.floor(idx / COLS) * CELL_SIZE;
          const grad = ctx.createRadialGradient(
            cx + CELL_SIZE * 0.5,
            cy + CELL_SIZE * 0.4,
            18,
            cx + CELL_SIZE * 0.5,
            cy + CELL_SIZE * 0.5,
            CELL_SIZE * 0.72
          );
          grad.addColorStop(0, "#0b3b27");
          grad.addColorStop(1, "#020c08");
          ctx.fillStyle = grad;
          ctx.fillRect(cx, cy, CELL_SIZE, CELL_SIZE);

          const primaryMember = item.members?.[0];
          const photoSrc = primaryMember?.photo || item.photo;

          if (!photoSrc) {
            ctx.fillStyle = "#9dffd6";
            ctx.font = "bold 76px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(item.initials || "CC", cx + CELL_SIZE / 2, cy + CELL_SIZE / 2);
            resolve();
            return;
          }

          const img = new Image();
          img.crossOrigin = "anonymous";
          img.decoding = "async";
          img.onload = () => {
            const nw = img.naturalWidth;
            const nh = img.naturalHeight;
            const crop = Math.min(nw, nh * 0.92);
            const sx = Math.max(0, (nw - crop) * 0.5);
            const sy = Math.max(0, nh * 0.08);
            ctx.drawImage(img, sx, sy, crop, crop, cx, cy, CELL_SIZE, CELL_SIZE);
            resolve();
          };
          img.onerror = () => {
            ctx.fillStyle = "#9dffd6";
            ctx.font = "bold 76px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(item.initials || "CC", cx + CELL_SIZE / 2, cy + CELL_SIZE / 2);
            resolve();
          };
          img.src = photoSrc;
        })
    )
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const INCURSION_VS = `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  void main() {
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const INCURSION_FS = `
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;

  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 5; i++) {
      s += a * noise3(p);
      p *= 2.03;
      a *= 0.5;
    }
    return s;
  }

  void main() {
    float r = uTime * 0.06;
    vec3 p = vec3(vP.x * cos(r) - vP.z * sin(r), vP.y, vP.x * sin(r) + vP.z * cos(r));
    float land = smoothstep(0.5, 0.56, fbm(p * 2.1 + 3.0));
    vec3 N = normalize(vN);
    vec3 V = normalize(vV);
    float day = clamp(dot(N, normalize(uSun)) * 0.9 + 0.28, 0.0, 1.0);
    vec2 g = fract(gl_FragCoord.xy / 3.2) - 0.5;
    float dotm = step(length(g), 0.34);
    vec3 sea = vec3(0.18, 0.015, 0.02);
    vec3 ground = vec3(1.0, 0.62, 0.22) * (0.55 + 0.45 * dotm);
    vec3 col = mix(sea, ground, land) * day;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    col += vec3(1.0, 0.24, 0.16) * rim * (0.95 + 0.15 * sin(uTime * 1.7));
    col *= 0.86 + 0.14 * step(0.5, fract(gl_FragCoord.y / 3.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CORE_VS = `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  void main() {
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const CORE_FS = `
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  void main() {
    float f = max(dot(normalize(vN), normalize(vV)), 0.0);
    float n = sin(vP.x * 9.0 + uTime * 1.3) * sin(vP.y * 11.0 - uTime * 0.9) * sin(vP.z * 8.0 + uTime * 0.7);
    vec3 col = mix(vec3(0.02, 0.22, 0.11), vec3(0.42, 1.0, 0.68), pow(f, 2.0)) * (0.85 + 0.25 * n);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function DoomsdayCommitteesSphere({
  committees = FEST_COMMITTEES,
  interactive = true,
  selectedIdx = null,
  shiftProgress = 0,
  crackProgress = 1,
  faceProgress = 1,
  onSelectCommittee,
  onFacingChange,
  onDragStart,
}) {
  const count = committees.length;
  const rows = Math.ceil(count / COLS);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const interactiveRef = useRef(interactive);
  const onSelectRef = useRef(onSelectCommittee);
  const onFacingRef = useRef(onFacingChange);
  const onDragStartRef = useRef(onDragStart);
  const selectedRef = useRef(selectedIdx);
  const targetShiftRef = useRef(shiftProgress);
  const targetCrackRef = useRef(crackProgress);
  const targetFaceRef = useRef(faceProgress);

  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [webglReady, setWebglReady] = useState(true);
  const [nearViewport, setNearViewport] = useState(
    () => typeof IntersectionObserver === "undefined"
  );

  useEffect(() => {
    if (nearViewport) return undefined;
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return undefined;
    }
    const preIo = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearViewport(true);
          preIo.disconnect();
        }
      },
      { rootMargin: "1200px 0px" }
    );
    preIo.observe(stage);
    return () => preIo.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    interactiveRef.current = interactive;
    if (!interactive) setHoveredInfo(null);
  }, [interactive]);

  useEffect(() => {
    targetShiftRef.current = shiftProgress;
  }, [shiftProgress]);

  useEffect(() => {
    targetCrackRef.current = crackProgress;
  }, [crackProgress]);

  useEffect(() => {
    targetFaceRef.current = faceProgress;
  }, [faceProgress]);

  useEffect(() => {
    onSelectRef.current = onSelectCommittee;
  }, [onSelectCommittee]);

  useEffect(() => {
    onFacingRef.current = onFacingChange;
  }, [onFacingChange]);

  useEffect(() => {
    onDragStartRef.current = onDragStart;
  }, [onDragStart]);

  useEffect(() => {
    selectedRef.current = selectedIdx;
    if (selectedIdx !== null && apiRef.current) {
      apiRef.current.focusFacet(selectedIdx);
    } else if (selectedIdx === null && apiRef.current) {
      apiRef.current.clearFocus();
    }
  }, [selectedIdx]);

  useEffect(() => {
    if (!nearViewport) return undefined;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || !count) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const { geometry, centres, topRadii } = buildFacetedGlobeGeometry(count);

    const liftArr = new Array(count).fill(0);
    const warmArr = new Array(count).fill(0);
    const targetLift = new Array(count).fill(0);
    const targetWarm = new Array(count).fill(0);

    const SHARD_VS = `
      uniform float uLift[${count}];
      uniform float uWarm[${count}];
      uniform float uTime;
      attribute float aShard;
      attribute vec3 aCentre;
      attribute float aTop;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      varying float vTop;
      varying float vWarm;
      varying float vId;
      void main() {
        int id = int(aShard + 0.5);
        vec3 p = position + aCentre * uLift[id];
        vTop = aTop;
        vUv = uv;
        vWarm = uWarm[id];
        vId = aShard;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `;

    const SHARD_FS = `
      uniform sampler2D uAtlas;
      uniform float uTime;
      uniform float uCrackProgress;
      uniform float uFaceProgress;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      varying float vTop;
      varying float vWarm;
      varying float vId;
      void main() {
        vec3 green = vec3(0.24, 1.0, 0.56);
        vec3 N = normalize(vN);
        vec3 V = normalize(vV);
        vec3 L = normalize(vec3(-0.55, 0.65, 0.55));
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float diff = 0.25 + 0.92 * pow(max(dot(N, L), 0.0), 0.8);

        float crackOrder = fract(vId * 0.61803398875);
        float crackMask = smoothstep(crackOrder * 0.72 - 0.1, crackOrder * 0.72 + 0.18, clamp(uCrackProgress, 0.0, 1.0));
        float faceOrder = fract((vId + 3.0) * 0.38196601125);
        float faceMask = smoothstep(faceOrder * 0.7 - 0.08, faceOrder * 0.7 + 0.18, clamp(uFaceProgress, 0.0, 1.0));

        vec3 col;
        if (vTop > 0.9995) {
          float id = vId;
          vec2 cell = vec2(mod(id, ${COLS}.0), floor(id / ${COLS}.0));
          vec2 uv = clamp(vUv, 0.0, 1.0);
          vec3 ph = texture2D(
            uAtlas,
            vec2((cell.x + uv.x) / ${COLS}.0, 1.0 - (cell.y + 1.0 - uv.y) / ${rows}.0)
          ).rgb;
          ph = 1.0 - exp(-ph * 2.15);
          float lum = dot(ph, vec3(0.3, 0.59, 0.11));
          vec3 mono = green * (0.08 + lum * 1.05);
          vec3 portrait = mix(mono, ph, vWarm) * diff + green * fres * (0.52 + vWarm * 0.35);
          portrait *= 0.86 + 0.14 * step(0.5, fract(gl_FragCoord.y / 3.0));
          portrait *= 1.0 - smoothstep(0.36, 0.78, length(uv - 0.5)) * 0.52;

          float capBorder = smoothstep(0.32, 0.48, max(abs(uv.x - 0.5), abs(uv.y - 0.5)));
          vec3 crackedArmor = vec3(0.008, 0.022, 0.015) * diff + green * fres * 0.22 * crackMask + green * capBorder * 1.15 * crackMask;
          col = mix(crackedArmor, portrait, faceMask);
        } else {
          vec3 seamLit = mix(vec3(0.0, 0.08, 0.045), green * 1.65, pow(vTop, 8.0))
            + green * (1.0 - vTop) * 0.34 * (0.7 + 0.3 * sin(uTime * 2.2 + vId));
          col = mix(vec3(0.003, 0.01, 0.007), seamLit, crackMask);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const placeholderTex = new THREE.DataTexture(new Uint8Array([3, 20, 12, 255]), 1, 1);
    placeholderTex.needsUpdate = true;

    const shardUniforms = {
      uAtlas: { value: placeholderTex },
      uLift: { value: liftArr },
      uWarm: { value: warmArr },
      uTime: { value: 0 },
      uCrackProgress: { value: targetCrackRef.current },
      uFaceProgress: { value: targetFaceRef.current },
    };

    const shardMat = new THREE.ShaderMaterial({
      uniforms: shardUniforms,
      vertexShader: SHARD_VS,
      fragmentShader: SHARD_FS,
      side: THREE.DoubleSide,
    });

    const globeMesh = new THREE.Mesh(geometry, shardMat);
    globeGroup.add(globeMesh);

    const coreGeo = new THREE.IcosahedronGeometry(0.84, 4);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: { uTime: shardUniforms.uTime },
      vertexShader: CORE_VS,
      fragmentShader: CORE_FS,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 256;
    const hCtx = haloCanvas.getContext("2d");
    const hGrad = hCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    hGrad.addColorStop(0, "rgba(0,255,156,0)");
    hGrad.addColorStop(0.54, "rgba(0,255,156,0)");
    hGrad.addColorStop(0.63, "rgba(0,255,156,0.52)");
    hGrad.addColorStop(0.75, "rgba(0,255,156,0.14)");
    hGrad.addColorStop(1, "rgba(0,255,156,0)");
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 256, 256);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.setScalar(3.35);
    scene.add(haloSprite);

    const ringRadius = 1.72;
    const tickCount = 160;
    const tickPts = [];
    for (let i = 0; i < tickCount; i += 1) {
      const a = (i / tickCount) * Math.PI * 2;
      const len = i % 10 ? 0.012 : 0.042;
      tickPts.push(
        Math.cos(a) * ringRadius,
        0,
        Math.sin(a) * ringRadius,
        Math.cos(a) * (ringRadius + len),
        0,
        Math.sin(a) * (ringRadius + len)
      );
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute("position", new THREE.Float32BufferAttribute(tickPts, 3));
    const tickMat = new THREE.LineBasicMaterial({ color: 0x3dff8f, transparent: true, opacity: 0.24 });
    const tickLines = new THREE.LineSegments(tickGeo, tickMat);
    const ringGeo = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 128 }, (_, i) => {
        const a = (i / 128) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * ringRadius, 0, Math.sin(a) * ringRadius);
      })
    );
    const ringMat = new THREE.LineBasicMaterial({ color: 0x3dff8f, transparent: true, opacity: 0.08 });
    const ringLoop = new THREE.LineLoop(ringGeo, ringMat);
    const orbitRingGroup = new THREE.Group();
    orbitRingGroup.add(tickLines, ringLoop);
    orbitRingGroup.rotation.x = 0.36;
    orbitRingGroup.rotation.z = 0.22;
    scene.add(orbitRingGroup);

    const incursionGeo = new THREE.SphereGeometry(0.95, 42, 28);
    const incursionMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: shardUniforms.uTime,
        uSun: { value: new THREE.Vector3(-1, 0.4, 0.6) },
      },
      vertexShader: INCURSION_VS,
      fragmentShader: INCURSION_FS,
    });
    const incursionPlanet = new THREE.Mesh(incursionGeo, incursionMat);
    incursionPlanet.renderOrder = -1;
    scene.add(incursionPlanet);

    let camZ = 5.4;
    let maxRightShiftWorld = 1.05;
    const updateSize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camZ =
        camera.aspect < 0.8
          ? (5.4 / Math.max(0.55, camera.aspect)) * 0.82
          : w > 1600
            ? 4.85
            : 5.35;
      maxRightShiftWorld = camera.aspect < 0.9 ? 0 : Math.min(1.18, camera.aspect * 0.62);
      incursionPlanet.scale.setScalar(0.84);
      camera.position.set(0, 0.88, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(stage);
    updateSize();
    globeGroup.rotation.set(0.32, 0.55, 0);

    let cancelled = false;
    buildCommitteeAtlas(committees).then((atlas) => {
      if (cancelled) {
        atlas.dispose();
        return;
      }
      placeholderTex.dispose();
      shardUniforms.uAtlas.value = atlas;
    });

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const worldY = new THREE.Vector3(0, 1, 0);
    const worldX = new THREE.Vector3(1, 0, 0);
    const qYaw = new THREE.Quaternion();
    const qPitch = new THREE.Quaternion();
    const qRestore = new THREE.Quaternion();
    const stepRestoreQ = new THREE.Quaternion();
    const targetUprightAxis = new THREE.Vector3(0, Math.cos(0.28), Math.sin(0.28)).normalize();
    const tmpToCam = new THREE.Vector3();
    const tmpFacetDir = new THREE.Vector3();
    const tmpWorldPt = new THREE.Vector3();
    const tmpCurUp = new THREE.Vector3();
    const restoreAxisZ = new THREE.Vector3(0, 0, 1);
    const unitUpY = new THREE.Vector3(0, 1, 0);
    let velY = 0.0022;
    let velX = 0;
    let dragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    let lastInteractAt = 0;
    let hoverIdx = null;
    let facingIdx = 0;
    let slerpAnim = null;
    let currentShift = targetShiftRef.current;

    const projectFacetScreen = (idx) => {
      tmpWorldPt
        .copy(centres[idx])
        .multiplyScalar(topRadii[idx] + liftArr[idx])
        .applyMatrix4(globeGroup.matrixWorld)
        .project(camera);
      tmpToCam.copy(camera.position).sub(globeGroup.position).normalize();
      tmpFacetDir.copy(centres[idx]).applyQuaternion(globeGroup.quaternion);
      const facing = tmpFacetDir.dot(tmpToCam) > 0.14;
      return {
        x: (tmpWorldPt.x * 0.5 + 0.5) * stage.clientWidth,
        y: (-tmpWorldPt.y * 0.5 + 0.5) * stage.clientHeight,
        front: tmpWorldPt.z < 1 && facing,
      };
    };

    const pickAtPointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(globeMesh, false)[0];
      if (!hit || !hit.face) return null;
      return Math.round(geometry.getAttribute("aShard").getX(hit.face.a));
    };

    const computeFrontFacingFacet = () => {
      tmpToCam.copy(camera.position).sub(globeGroup.position).normalize();
      let bestIdx = 0;
      let bestDot = -Infinity;
      for (let i = 0; i < count; i += 1) {
        const d = tmpFacetDir.copy(centres[i]).applyQuaternion(globeGroup.quaternion).dot(tmpToCam);
        if (d > bestDot) {
          bestDot = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    const syncHighlightTargets = () => {
      targetLift.fill(0);
      targetWarm.fill(0);
      const activeFocus =
        selectedRef.current !== null ? selectedRef.current : facingIdx;
      if (activeFocus !== null && activeFocus >= 0 && activeFocus < count) {
        targetLift[activeFocus] = selectedRef.current !== null ? 0.13 : 0.065;
        targetWarm[activeFocus] = selectedRef.current !== null ? 1 : 0.9;
      }
      if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < count) {
        targetLift[hoverIdx] = Math.max(targetLift[hoverIdx], 0.11);
        targetWarm[hoverIdx] = 1;
      }
    };

    const focusFacet = (idx) => {
      if (idx === null || idx < 0 || idx >= count) return;
      velY = 0;
      velX = 0;
      lastInteractAt = performance.now();
      const toCam = camera.position.clone().sub(globeGroup.position).normalize();
      const facetDir = centres[idx].clone().applyQuaternion(globeGroup.quaternion);
      const q = new THREE.Quaternion()
        .setFromUnitVectors(facetDir, toCam)
        .multiply(globeGroup.quaternion);

      // Keep the selected facet facing the viewer while rolling its vertical axis upright
      const curUp = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      const projCurUp = curUp.clone().addScaledVector(toCam, -curUp.dot(toCam));
      const projDesiredUp = targetUprightAxis
        .clone()
        .addScaledVector(toCam, -targetUprightAxis.dot(toCam));
      if (projCurUp.lengthSq() > 1e-4 && projDesiredUp.lengthSq() > 1e-4) {
        projCurUp.normalize();
        projDesiredUp.normalize();
        const dotUp = Math.max(-1, Math.min(1, projCurUp.dot(projDesiredUp)));
        const qRoll =
          dotUp < -0.998
            ? new THREE.Quaternion().setFromAxisAngle(toCam, Math.PI)
            : new THREE.Quaternion().setFromUnitVectors(projCurUp, projDesiredUp);
        q.premultiply(qRoll).normalize();
      }

      slerpAnim = {
        t0: performance.now(),
        from: globeGroup.quaternion.clone(),
        to: q,
      };
      facingIdx = idx;
      syncHighlightTargets();
    };

    apiRef.current = {
      focusFacet,
      clearFocus: syncHighlightTargets,
    };

    const setHoverFacet = (idx) => {
      if (idx === hoverIdx) return;
      hoverIdx = idx;
      syncHighlightTargets();
      canvas.style.cursor = idx !== null ? "pointer" : "grab";
      if (idx === null || !interactiveRef.current) {
        setHoveredInfo(null);
      } else {
        const pt = projectFacetScreen(idx);
        setHoveredInfo({ idx, ...pt });
      }
    };

    const syncFacingFacet = () => {
      if (!interactiveRef.current || slerpAnim) return;
      const front = computeFrontFacingFacet();
      if (front !== facingIdx) {
        facingIdx = front;
        syncHighlightTargets();
        onFacingRef.current?.(front);
      }
    };

    const onPointerDown = (e) => {
      if (!interactiveRef.current) return;
      slerpAnim = null;
      dragging = true;
      dragDist = 0;
      velX = 0;
      velY = 0;
      lastInteractAt = performance.now();
      lastX = e.clientX;
      lastY = e.clientY;
      setHoverFacet(null);
      canvas.style.cursor = "grabbing";
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture error
      }
    };

    const onPointerMove = (e) => {
      if (!interactiveRef.current) return;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDist += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        lastInteractAt = performance.now();
        const rotY = dx * 0.0062;
        const rotX = dy * 0.0052;
        qYaw.setFromAxisAngle(worldY, rotY);
        qPitch.setFromAxisAngle(worldX, rotX);
        globeGroup.quaternion.premultiply(qYaw).premultiply(qPitch).normalize();
        velY = velY * 0.35 + rotY * 0.65;
        velX = velX * 0.35 + rotX * 0.65;
        if (dragDist > 3 && selectedRef.current !== null) {
          onDragStartRef.current?.();
        }
        syncFacingFacet();
        return;
      }
      if (e.pointerType === "mouse") {
        setHoverFacet(pickAtPointer(e.clientX, e.clientY));
      }
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      lastInteractAt = performance.now();
      canvas.style.cursor = hoverIdx !== null ? "pointer" : "grab";
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release error
      }
      if (dragDist < 8) {
        const idx = pickAtPointer(e.clientX, e.clientY);
        if (idx !== null) {
          focusFacet(idx);
          onSelectRef.current?.(idx);
        }
      }
    };

    const onPointerLeave = () => {
      if (!dragging) setHoverFacet(null);
    };

    const onPointerCancel = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("pointerleave", onPointerLeave);

    let inView = true;
    let rafId = 0;
    let lastTime = performance.now();

    const scheduleAnimate = () => {
      if (!cancelled && inView && !document.hidden && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView) scheduleAnimate();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(stage);

    const onVisibilityChange = () => {
      if (!document.hidden && inView) scheduleAnimate();
      else if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const animate = (now) => {
      rafId = 0;
      if (cancelled || document.hidden || !inView) return;
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const damp14 = 1 - Math.exp(-9.0 * dt);
      const damp12 = 1 - Math.exp(-7.7 * dt);
      shardUniforms.uTime.value += dt;
      shardUniforms.uCrackProgress.value +=
        (targetCrackRef.current - shardUniforms.uCrackProgress.value) * damp14;
      shardUniforms.uFaceProgress.value +=
        (targetFaceRef.current - shardUniforms.uFaceProgress.value) * damp14;

      const cP = shardUniforms.uCrackProgress.value;
      haloSprite.material.opacity = 0.2 + 0.8 * cP;
      tickLines.material.opacity = 0.05 + 0.22 * cP;
      ringLoop.material.opacity = 0.02 + 0.08 * cP;

      // Smoothly move globe to right side when entering Committees phase
      currentShift += (targetShiftRef.current - currentShift) * damp14;
      const shiftWorld = currentShift * maxRightShiftWorld;
      globeGroup.position.x = shiftWorld;
      orbitRingGroup.position.x = shiftWorld;
      haloSprite.position.x = shiftWorld;
      const f = Math.min(1.6, Math.max(0.5, camera.aspect)) / 1.6;
      incursionPlanet.position.set(1.8 * f + 0.65 + shiftWorld * 0.45, 0.85, -4.4);

      if (dragging) {
        const holdDecay = Math.exp(-7.7 * dt);
        velY *= holdDecay;
        velX *= holdDecay;
      } else if (slerpAnim) {
        const k = Math.min(1, (now - slerpAnim.t0) / 850);
        const eased = 1 - Math.pow(1 - k, 3);
        globeGroup.quaternion.slerpQuaternions(slerpAnim.from, slerpAnim.to, eased);
        if (k >= 1) slerpAnim = null;
      } else {
        const stepScale = dt * 60;
        if (Math.abs(velY) > 1e-5 || Math.abs(velX) > 1e-5) {
          qYaw.setFromAxisAngle(worldY, velY * stepScale);
          qPitch.setFromAxisAngle(worldX, velX * stepScale);
          globeGroup.quaternion.premultiply(qYaw).premultiply(qPitch).normalize();
        }
        velX *= Math.exp(-5.0 * dt);
        const baseSpin =
          hoverIdx !== null || selectedRef.current !== null ? 0.0 : 0.0022;
        velY += (baseSpin - velY) * (1 - Math.exp(-1.8 * dt));

        // After user releases drag & inertia eases (~1.1s), smoothly right the sphere axis upright
        if (lastInteractAt > 0 && now - lastInteractAt > 1100) {
          tmpCurUp.copy(unitUpY).applyQuaternion(globeGroup.quaternion).normalize();
          const upDot = tmpCurUp.dot(targetUprightAxis);
          if (upDot < 0.9992) {
            if (upDot < -0.998) {
              qRestore.setFromAxisAngle(restoreAxisZ, Math.PI);
            } else {
              qRestore.setFromUnitVectors(tmpCurUp, targetUprightAxis);
            }
            const recoverAlpha = 1 - Math.exp(-3.2 * dt);
            stepRestoreQ.identity().slerp(qRestore, recoverAlpha);
            globeGroup.quaternion.premultiply(stepRestoreQ).normalize();
            velX *= Math.exp(-9.7 * dt);
          } else {
            lastInteractAt = 0;
          }
        }
      }

      // Detect whichever committee facet currently faces the camera
      syncFacingFacet();

      for (let i = 0; i < count; i += 1) {
        liftArr[i] += (targetLift[i] - liftArr[i]) * damp14;
        warmArr[i] += (targetWarm[i] - warmArr[i]) * damp12;
      }

      orbitRingGroup.rotation.y += dt * 0.16;
      renderer.render(scene, camera);

      if (hoverIdx !== null && interactiveRef.current && !dragging) {
        const pt = projectFacetScreen(hoverIdx);
        setHoveredInfo((prev) =>
          prev &&
          prev.idx === hoverIdx &&
          Math.abs(prev.x - pt.x) < 0.8 &&
          Math.abs(prev.y - pt.y) < 0.8
            ? prev
            : { idx: hoverIdx, ...pt }
        );
      }
    };

    // Emit initial facing facet
    const initialFront = computeFrontFacingFacet();
    facingIdx = initialFront;
    syncHighlightTargets();
    onFacingRef.current?.(initialFront);

    scheduleAnimate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      geometry.dispose();
      shardMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      haloTex.dispose();
      haloMat.dispose();
      tickGeo.dispose();
      tickMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      incursionGeo.dispose();
      incursionMat.dispose();
      placeholderTex.dispose();
      if (shardUniforms.uAtlas.value && shardUniforms.uAtlas.value !== placeholderTex) {
        shardUniforms.uAtlas.value.dispose();
      }
      renderer.dispose();
    };
  }, [nearViewport, committees, count, rows]);

  if (!webglReady) {
    return null;
  }

  const hoveredItem =
    hoveredInfo !== null && hoveredInfo.front && committees[hoveredInfo.idx]
      ? committees[hoveredInfo.idx]
      : null;

  return (
    <div ref={stageRef} className="relative h-full w-full select-none">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{
          cursor: interactive ? "grab" : "default",
          pointerEvents: interactive ? "auto" : "none",
          touchAction: interactive ? "none" : "pan-y",
        }}
        aria-label="Interactive 3D Event Committees Doomsday Globe"
      />

      {interactive && hoveredItem && hoveredInfo && (
        <div
          className={`dossier-hud-tag ${
            hoveredInfo.x > (stageRef.current?.clientWidth || 1000) * 0.62
              ? "is-left"
              : ""
          }`}
          style={{
            left: `${hoveredInfo.x.toFixed(1)}px`,
            top: `${hoveredInfo.y.toFixed(1)}px`,
          }}
        >
          <i className="font-mono text-[10px] tracking-[0.22em] text-[#00ff9c] not-italic uppercase">
            COMMITTEE {String(hoveredItem.no).padStart(2, "0")} // IN-CHARGE
          </i>
          <b className="font-['Anton',sans-serif] text-base tracking-[0.04em] text-[#eafff6] uppercase">
            {hoveredItem.committee}
          </b>
          <span className="font-tech text-xs text-[#9dffd6]">{hoveredItem.faculty}</span>
        </div>
      )}
    </div>
  );
}
