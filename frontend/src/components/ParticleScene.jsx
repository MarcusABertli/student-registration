import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  getLenisInstance,
  isBgWaveOccluded,
  prefersReducedMotion,
  subscribeBgWaveOcclusion,
  subscribeScroll,
} from "../utils/animations";

const SIM_VS = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SIM_FS = `
  precision highp float;

  uniform sampler2D uState;
  uniform vec2 uTexel;
  uniform vec2 uA;
  uniform vec2 uB;
  uniform float uForce;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uEncode;

  varying vec2 vUv;

  float decodeCh(float c) {
    return uEncode > 0.5 ? (c - 0.5) * 4.0 : c;
  }

  vec4 sampleState(vec2 uv) {
    vec4 v = texture2D(uState, clamp(uv, 0.0, 1.0));
    if (uEncode > 0.5) {
      return vec4(decodeCh(v.r), decodeCh(v.g), 0.0, 1.0);
    }
    return v;
  }

  void main() {
    vec4 s = sampleState(vUv);
    float n =
      sampleState(vUv + vec2(uTexel.x, 0.0)).r +
      sampleState(vUv - vec2(uTexel.x, 0.0)).r +
      sampleState(vUv + vec2(0.0, uTexel.y)).r +
      sampleState(vUv - vec2(0.0, uTexel.y)).r;

    float next = (n * 0.5 - s.g) * 0.976;

    vec2 k = vec2(uAspect, 1.0);
    vec2 pa = (vUv - uA) * k;
    vec2 ba = (uB - uA) * k;
    float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float d = length(pa - ba * t);
    next += uForce * (1.0 - smoothstep(0.0, uRadius, d));
    next = clamp(next, -2.0, 2.0);

    if (uEncode > 0.5) {
      gl_FragColor = vec4(next * 0.25 + 0.5, s.r * 0.25 + 0.5, 0.0, 1.0);
    } else {
      gl_FragColor = vec4(next, s.r, 0.0, 1.0);
    }
  }
`;

const WAVE_VS = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Avengers: Doomsday obsidian-emerald chrome mercury & plasma wave shader
const WAVE_FS_SHARED = `
  float mHash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float mNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = mHash(i);
    float b = mHash(i + vec2(1.0, 0.0));
    float c = mHash(i + vec2(0.0, 1.0));
    float d = mHash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  const mat2 M_ROT = mat2(1.6, 1.2, -1.2, 1.6);

  float mFbm2(vec2 p) {
    float v = 0.5 * mNoise(p);
    p = M_ROT * p;
    v += 0.25 * mNoise(p);
    return v;
  }

  float mFbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * mNoise(p);
      p = M_ROT * p;
      a *= 0.5;
    }
    return v;
  }

  vec2 mWarp(vec2 p, float t) {
    return vec2(
      mFbm2(p + vec2(0.0, 0.0) + t * vec2(0.31, 0.17)),
      mFbm2(p + vec2(5.2, 1.3) - t * vec2(0.23, 0.29))
    );
  }

  float mHeight(vec2 p, vec2 w, float t) {
    return mFbm2(p + 1.9 * w + vec2(t * 0.11, -t * 0.07));
  }

  // Doomsday obsidian titanium + toxic emerald highlight reflection environment
  vec3 mDoomEnv(vec3 r) {
    float sky = smoothstep(-0.6, 1.0, r.y);
    float env = mix(0.015, 0.14, sky * sky);
    float stripH = exp(-pow((r.y - 0.45) * 9.0, 2.0)) * smoothstep(1.0, 0.1, abs(r.x + 0.1));
    float stripV = exp(-pow((r.x - 0.62) * 11.0, 2.0)) * smoothstep(0.9, -0.2, r.y);
    env += stripH * 0.95 + stripV * 0.48;
    vec3 L = normalize(vec3(-0.45, 0.65, 0.62));
    env += pow(max(dot(r, L), 0.0), 90.0) * 2.1;
    vec3 titaniumTint = mix(vec3(0.04, 0.22, 0.14), vec3(0.55, 1.0, 0.78), clamp(env, 0.0, 1.0));
    return vec3(env) * titaniumTint + vec3(0.004, 0.022, 0.014);
  }

  // Doomsday emerald -> mint -> solar lime-gold plasma thin-film dispersion
  vec3 mDoomIridescence(float phase) {
    vec3 c1 = vec3(0.0, 1.0, 0.61);    // #00ff9c plasma emerald
    vec3 c2 = vec3(0.62, 1.0, 0.84);   // #9dffd6 Doom mint
    vec3 c3 = vec3(0.98, 0.78, 0.22);  // #fac738 Cognizance gold glint
    float s = 0.5 + 0.5 * cos(6.28318 * phase);
    float s2 = 0.5 + 0.5 * sin(6.28318 * (phase * 0.85 + 0.22));
    return mix(mix(c1, c2, s), c3, s2 * 0.35);
  }

  vec3 doomsdayMercury(vec2 p, float t, vec3 extra, vec2 disp, float sheen) {
    vec2 w = mWarp(p, t);
    float e = 0.004;
    float h = mHeight(p, w, t) + extra.x;
    float hx = mHeight(p + vec2(e, 0.0), w, t) + extra.y;
    float hy = mHeight(p + vec2(0.0, e), w, t) + extra.z;

    vec3 n = normalize(vec3((h - hx) / e * 0.65, (h - hy) / e * 0.65, 1.0));
    vec3 v = vec3(0.0, 0.0, -1.0);
    vec3 nR = normalize(n + vec3(disp, 0.0));
    vec3 nB = normalize(n - vec3(disp, 0.0));

    vec3 col = vec3(
      mDoomEnv(reflect(v, nR)).r,
      mDoomEnv(reflect(v, n)).g,
      mDoomEnv(reflect(v, nB)).b
    );

    float film = clamp(abs(sheen) * 0.92 + 0.14, 0.0, 1.0);
    col = mix(col, col * mDoomIridescence(sheen * 1.45 + h) * 1.75, film);

    float fresnel = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
    col += vec3(0.06, 0.38, 0.22) * fresnel;
    col *= mix(0.55, 1.08, smoothstep(0.2, 0.72, h));
    return col;
  }
`;

const WAVE_BG_FS = `
  precision highp float;

  uniform float uTime;
  uniform float uAspect;
  uniform sampler2D uRipple;
  uniform float uRippleAmp;
  uniform float uEncode;
  uniform float uDispersion;
  uniform float uSheen;
  uniform float uWarp;
  uniform float uWarpDrift;

  varying vec2 vUv;

  ${WAVE_FS_SHARED}

  float readRipple(vec2 uv) {
    float v = texture2D(uRipple, clamp(uv, 0.0, 1.0)).r;
    return uEncode > 0.5 ? (v - 0.5) * 4.0 : v;
  }

  void main() {
    vec2 scale = vec2(uAspect, 1.0) * 0.8;
    vec2 p = (vUv - 0.5) * scale;

    vec2 duv = vec2(0.004) / scale;
    vec3 raw = vec3(
      readRipple(vUv),
      readRipple(vUv + vec2(duv.x, 0.0)),
      readRipple(vUv + vec2(0.0, duv.y))
    );

    vec2 flow = vUv * vec2(5.0, 12.0);
    vec2 warp = (vec2(
      mNoise(flow + uWarpDrift),
      mNoise(flow + vec2(17.3, 4.1) - uWarpDrift)
    ) - 0.5) * uWarp;

    p += warp * 0.16 * scale;

    vec2 slope = vec2(raw.x - raw.y, raw.x - raw.z);
    vec3 col = doomsdayMercury(
      p,
      uTime,
      raw * uRippleAmp,
      slope * uDispersion + warp * 0.14,
      raw.x * uSheen + length(warp) * 0.09
    );

    float vig = smoothstep(1.3, 0.3, length((vUv - 0.5) * vec2(uAspect * 0.8, 1.0)));
    col *= mix(0.45, 1.0, vig);
    col *= mix(0.52, 1.0, smoothstep(0.0, 0.42, vUv.y));
    col = col / (1.0 + col * 0.35);

    col += (mHash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Foreground overlay pass: renders ONLY refracted [data-wave-text] letterforms (zero background wave sheen over images)
const WAVE_TEXT_FS = `
  precision highp float;

  uniform float uAspect;
  uniform sampler2D uRipple;
  uniform float uEncode;
  uniform sampler2D uText;
  uniform float uTextOpacity;
  uniform float uTextOffsetY;
  uniform float uTextRefract;
  uniform float uWarp;
  uniform float uWarpDrift;

  varying vec2 vUv;

  float mHash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float mNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(mHash(i), mHash(i + vec2(1.0, 0.0)), u.x),
      mix(mHash(i + vec2(0.0, 1.0)), mHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float readRipple(vec2 uv) {
    float v = texture2D(uRipple, clamp(uv, 0.0, 1.0)).r;
    return uEncode > 0.5 ? (v - 0.5) * 4.0 : v;
  }

  void main() {
    vec2 tuv = vUv + vec2(0.0, uTextOffsetY);
    // Early-out: most pixels have no letterform. One alpha sample first;
    // noise + ripple work only runs on/near glyphs (big win on integrated GPUs).
    float centerA = texture2D(uText, clamp(tuv, 0.0, 1.0)).a;
    if (centerA * uTextOpacity < 0.004) {
      // Halo taps: refraction can pull a glyph edge a few texels sideways.
      float halo = max(
        max(texture2D(uText, clamp(tuv + vec2(0.008, 0.0), 0.0, 1.0)).a,
            texture2D(uText, clamp(tuv - vec2(0.008, 0.0), 0.0, 1.0)).a),
        max(texture2D(uText, clamp(tuv + vec2(0.0, 0.008), 0.0, 1.0)).a,
            texture2D(uText, clamp(tuv - vec2(0.0, 0.008), 0.0, 1.0)).a)
      );
      if (halo * uTextOpacity < 0.004) {
        gl_FragColor = vec4(0.0);
        return;
      }
    }

    vec2 scale = vec2(uAspect, 1.0) * 0.8;
    vec2 duv = vec2(0.004) / scale;
    vec3 raw = vec3(
      readRipple(vUv),
      readRipple(vUv + vec2(duv.x, 0.0)),
      readRipple(vUv + vec2(0.0, duv.y))
    );

    vec2 flow = vUv * vec2(5.0, 12.0);
    vec2 warp = (vec2(
      mNoise(flow + uWarpDrift),
      mNoise(flow + vec2(17.3, 4.1) - uWarpDrift)
    ) - 0.5) * uWarp;

    vec2 slope = vec2(raw.x - raw.y, raw.x - raw.z);
    vec2 bend = slope * uTextRefract;
    vec2 melt = warp * 0.036;

    vec4 sr = texture2D(uText, clamp(tuv + bend * 1.65 + melt, 0.0, 1.0));
    vec4 sg = texture2D(uText, clamp(tuv + bend + melt * 0.72, 0.0, 1.0));
    vec4 sb = texture2D(uText, clamp(tuv + bend * 0.45 + melt * 0.5, 0.0, 1.0));

    float r = sr.a;
    float g = sg.a;
    float b = sb.a;
    float textA = max(r, max(g, b)) * uTextOpacity;
    if (textA < 0.004) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 baseCol = vec3(sr.r, sg.g, sb.b);
    float disp = clamp(abs(r - b) * 1.4 + length(slope) * 4.2, 0.0, 0.72);
    vec3 prismCol = mix(baseCol, vec3(0.0, 1.0, 0.61), disp);
    vec3 outCol = prismCol * vec3(r, g, b) * uTextOpacity;

    gl_FragColor = vec4(outCol, textA);
  }
`;

function canRenderHalfFloat(renderer) {
  const gl = renderer.getContext();
  if (!gl) return false;
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");

  const testTarget = new THREE.WebGLRenderTarget(2, 2, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });

  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(testTarget);
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  renderer.setRenderTarget(prev);
  testTarget.dispose();
  return complete;
}

function createRippleSimulator(renderer, useHalfFloat) {
  const width = 320;
  const type = useHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const encode = useHalfFloat ? 0.0 : 1.0;

  const makeTarget = (w, h) =>
    new THREE.WebGLRenderTarget(w, h, {
      type,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });

  const clearNeutral = (rt) => {
    const prevTarget = renderer.getRenderTarget();
    const prevColor = new THREE.Color();
    renderer.getClearColor(prevColor);
    const prevAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(rt);
    if (useHalfFloat) {
      renderer.setClearColor(0x000000, 1);
    } else {
      renderer.setClearColor(new THREE.Color(0.5, 0.5, 0), 1);
    }
    renderer.clear();
    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevColor, prevAlpha);
  };

  let targets = [makeTarget(1, 1), makeTarget(1, 1)];
  clearNeutral(targets[0]);
  clearNeutral(targets[1]);

  const simScene = new THREE.Scene();
  const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const simMaterial = new THREE.ShaderMaterial({
    vertexShader: SIM_VS,
    fragmentShader: SIM_FS,
    uniforms: {
      uState: { value: null },
      uTexel: { value: new THREE.Vector2(1 / width, 1 / width) },
      uA: { value: new THREE.Vector2(0.5, 0.5) },
      uB: { value: new THREE.Vector2(0.5, 0.5) },
      uForce: { value: 0 },
      uRadius: { value: 0.022 },
      uAspect: { value: 1 },
      uEncode: { value: encode },
    },
    depthTest: false,
    depthWrite: false,
  });
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  simScene.add(new THREE.Mesh(quadGeo, simMaterial));

  let aspect = 0;

  return {
    get texture() {
      return targets[0].texture;
    },
    resize(nextAspect) {
      if (Math.abs(nextAspect - aspect) < 0.01) return;
      aspect = nextAspect;
      const height = Math.max(64, Math.round(width / Math.max(0.25, nextAspect)));
      targets.forEach((t) => t.dispose());
      targets = [makeTarget(width, height), makeTarget(width, height)];
      clearNeutral(targets[0]);
      clearNeutral(targets[1]);
      simMaterial.uniforms.uTexel.value.set(1 / width, 1 / height);
      simMaterial.uniforms.uAspect.value = nextAspect;
    },
    step(a, b, force) {
      simMaterial.uniforms.uState.value = targets[0].texture;
      simMaterial.uniforms.uA.value.copy(a);
      simMaterial.uniforms.uB.value.copy(b);
      simMaterial.uniforms.uForce.value = force;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(targets[1]);
      renderer.render(simScene, simCamera);
      renderer.setRenderTarget(prev);
      const tmp = targets[0];
      targets[0] = targets[1];
      targets[1] = tmp;
    },
    dispose() {
      targets.forEach((t) => t.dispose());
      quadGeo.dispose();
      simMaterial.dispose();
    },
  };
}

function collectLineSlices(textNode) {
  const raw = textNode.nodeValue;
  if (!raw || !raw.trim()) return [];

  const tokens = [];
  const wordRegex = /\S+/g;
  const wordRange = document.createRange();
  let match;

  while ((match = wordRegex.exec(raw)) !== null) {
    wordRange.setStart(textNode, match.index);
    wordRange.setEnd(textNode, match.index + match[0].length);
    const rect = wordRange.getBoundingClientRect();
    if (!rect.width && !rect.height) continue;
    tokens.push({ word: match[0], rect });
  }
  if (!tokens.length) return [];

  const lines = [];
  let cur = null;
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (!cur || Math.abs(t.rect.top - cur.top) > Math.max(t.rect.height, cur.height) * 0.45) {
      if (cur) lines.push(cur);
      cur = {
        words: [t.word],
        left: t.rect.left,
        top: t.rect.top,
        right: t.rect.right,
        bottom: t.rect.bottom,
        height: t.rect.height,
      };
    } else {
      cur.words.push(t.word);
      cur.left = Math.min(cur.left, t.rect.left);
      cur.right = Math.max(cur.right, t.rect.right);
      cur.top = Math.min(cur.top, t.rect.top);
      cur.bottom = Math.max(cur.bottom, t.rect.bottom);
      cur.height = Math.max(cur.height, t.rect.height);
    }
  }
  if (cur) lines.push(cur);

  return lines.map((line) => ({
    text: line.words.join(" "),
    rect: {
      left: line.left,
      top: line.top,
      width: Math.max(1, line.right - line.left),
      height: Math.max(1, line.bottom - line.top),
    },
  }));
}

function getEffectiveWaveOpacity(el) {
  let alpha = 1;
  let node = el;
  while (node && node !== document.body && alpha > 0.01) {
    const cs = window.getComputedStyle(node);
    if (cs.visibility === "hidden" || cs.display === "none") return 0;
    const raw = parseFloat(cs.opacity);
    if (Number.isFinite(raw)) alpha *= Math.min(1, Math.max(0, raw));
    node = node.parentElement;
  }
  return alpha;
}

function getWaveTextSignature(vw, vh, cachedNodes, modalOpen, visibleNodesSet = null) {
  const fontsReady = !document.fonts || document.fonts.status === "loaded" ? "1" : "0";
  if (
    !cachedNodes.length ||
    modalOpen ||
    fontsReady === "0" ||
    (visibleNodesSet && visibleNodesSet.size === 0)
  ) {
    return `${vw}x${vh}:${modalOpen ? 1 : 0}:${fontsReady}:0`;
  }
  let sig = `${vw}x${vh}:0:1:${cachedNodes.length}`;
  for (let i = 0; i < cachedNodes.length; i += 1) {
    const el = cachedNodes[i];
    if (!el.isConnected) continue;
    if (visibleNodesSet && !visibleNodesSet.has(el)) continue;
    const r = el.getBoundingClientRect();
    const opStep = Math.round(getEffectiveWaveOpacity(el) * 8);
    sig += `|${Math.round(r.width)},${Math.round(r.height)},${opStep}:${el.textContent}`;
  }
  return sig;
}

function paintWaveTextOverlay(
  textCanvas,
  ctx,
  vw,
  vh,
  dpr,
  cachedNodes,
  modalOpen,
  visibleNodesSet = null
) {
  if (!ctx) return false;
  const targetW = Math.max(1, Math.round(vw * dpr));
  const targetH = Math.max(1, Math.round(vh * dpr));
  if (textCanvas.width !== targetW || textCanvas.height !== targetH) {
    textCanvas.width = targetW;
    textCanvas.height = targetH;
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, targetW, targetH);

  const fontsReady = !document.fonts || document.fonts.status === "loaded";
  if (
    !cachedNodes.length ||
    modalOpen ||
    !fontsReady ||
    (visibleNodesSet && visibleNodesSet.size === 0)
  ) {
    cachedNodes.forEach((el) => {
      if (el.dataset.waveActive) delete el.dataset.waveActive;
    });
    return false;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  let paintedAny = false;

  cachedNodes.forEach((el) => {
    if (!el.isConnected || (visibleNodesSet && !visibleNodesSet.has(el))) {
      if (el.dataset.waveActive) delete el.dataset.waveActive;
      return;
    }
    // Sample native DOM styles cleanly before hiding native ink with data-wave-active
    if (el.dataset.waveActive) delete el.dataset.waveActive;
    const cs = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const elAlpha = getEffectiveWaveOpacity(el);
    const isReality = el.classList.contains("doom-reality-line");
    const isWhiteWave = el.classList.contains("doom-white-wave-wordmark");
    const isMetallicTitle = el.classList.contains("page-metallic-title");
    const minTopBound = isReality || isWhiteWave ? 8 : 64;
    const inView =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > minTopBound &&
      rect.top < vh - 8 &&
      elAlpha > 0.025 &&
      cs.visibility !== "hidden";

    if (!inView) {
      return;
    }

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let paintedEl = false;
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const parentEl = node.parentElement;
      const parentCs = parentEl ? window.getComputedStyle(parentEl) : cs;
      const fontStyle = parentCs.fontStyle || "normal";
      const fontWeight = parentCs.fontWeight || "700";
      const fontSize = parentCs.fontSize || "48px";
      const fontFamily = parentCs.fontFamily || '"Orbitron", sans-serif';
      const upper = parentCs.textTransform === "uppercase";
      const rawColor = parentCs.color;
      const resolvedColor =
        rawColor && rawColor !== "rgba(0, 0, 0, 0)" && rawColor !== "transparent"
          ? rawColor
          : "#eafff6";

      ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
      if ("letterSpacing" in ctx) {
        ctx.letterSpacing = parentCs.letterSpacing === "normal" ? "0px" : parentCs.letterSpacing;
      }

      const slices = collectLineSlices(node);
      for (let i = 0; i < slices.length; i += 1) {
        const { text, rect: lr } = slices[i];
        const drawText = upper ? text.toUpperCase() : text;
        if (!drawText) continue;

        const metrics = ctx.measureText(drawText);
        const scaleX =
          metrics.width > 1 && Math.abs(metrics.width - lr.width) > 0.5
            ? THREE.MathUtils.clamp(lr.width / metrics.width, 0.85, 1.15)
            : 1;
        const ascent = metrics.actualBoundingBoxAscent || parseFloat(fontSize) * 0.72;
        const descent = metrics.actualBoundingBoxDescent || 0;
        const baselineY = lr.top + lr.height * 0.5 + (ascent - descent) * 0.5;

        let fill;
        if (isWhiteWave) {
          fill = "#ffffff";
        } else if (isMetallicTitle) {
          const grad = ctx.createLinearGradient(0, lr.top, 0, lr.top + lr.height);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.54, "#9dffd6");
          grad.addColorStop(1, "#00ff9c");
          fill = grad;
        } else {
          fill = resolvedColor;
        }

        ctx.save();
        ctx.globalAlpha = elAlpha;
        if (isReality) {
          ctx.shadowColor = "rgba(0, 255, 156, 0.55)";
          ctx.shadowBlur = 8;
        }
        ctx.translate(lr.left, baselineY);
        if (scaleX !== 1) ctx.scale(scaleX, 1);
        ctx.fillStyle = fill;
        ctx.fillText(drawText, 0, 0);
        ctx.restore();
        paintedEl = true;
        paintedAny = true;
      }
    }

    if (paintedEl) {
      el.dataset.waveActive = "1";
    }
  });

  return paintedAny;
}

export default function ParticleScene() {
  const bgRef = useRef(null);
  const fgRef = useRef(null);

  useEffect(() => {
    const bgContainer = bgRef.current;
    const fgContainer = fgRef.current;
    if (!bgContainer || !fgContainer) return undefined;

    const reduced = prefersReducedMotion();
    let bgRenderer;
    try {
      bgRenderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        depth: false,
        stencil: false,
      });
    } catch {
      return undefined;
    }

    let fgRenderer = null;
    try {
      fgRenderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
        depth: false,
        stencil: false,
      });
      fgRenderer.setClearColor(0x000000, 0);
    } catch {
      fgRenderer = null;
    }

    // Integrated GPUs share memory bandwidth with the CPU, so full-screen
    // passes cost far more than on a discrete card. Detect and start low;
    // the adaptive scaler below can still earn resolution back.
    let gpuName = "";
    try {
      const gl = bgRenderer.getContext();
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      gpuName = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
    } catch {
      gpuName = "";
    }
    const isMobileDevice =
      typeof window !== "undefined" &&
      window.innerWidth < 900 &&
      window.matchMedia("(pointer: coarse)").matches;
    const lowPowerGpu =
      isMobileDevice ||
      (/intel|iris|uhd|vega|radeon graphics|swiftshader|llvmpipe|apple|mali|adreno|powervr/i.test(
        gpuName
      ) &&
        !/geforce|radeon rx|radeon pro|quadro/i.test(gpuName));
    if (lowPowerGpu) document.documentElement.dataset.lowPowerGpu = "1";
    const baseDpr = Math.min(window.devicePixelRatio || 1, 1) * (lowPowerGpu ? 0.35 : 0.5);
    const textDpr = lowPowerGpu ? 0.5 : 0.75;
    bgRenderer.setPixelRatio(baseDpr);
    bgRenderer.setClearColor(0x010503, 1);
    bgRenderer.domElement.style.width = "100%";
    bgRenderer.domElement.style.height = "100%";
    bgRenderer.domElement.style.display = "block";
    bgRenderer.domElement.setAttribute("aria-hidden", "true");
    bgContainer.appendChild(bgRenderer.domElement);

    if (fgRenderer) {
      fgRenderer.setPixelRatio(textDpr);
      fgRenderer.domElement.style.width = "100%";
      fgRenderer.domElement.style.height = "100%";
      fgRenderer.domElement.style.display = "block";
      fgRenderer.domElement.setAttribute("aria-hidden", "true");
      fgContainer.appendChild(fgRenderer.domElement);
    }

    const bgHalfFloatOk = canRenderHalfFloat(bgRenderer);
    const bgSim = createRippleSimulator(bgRenderer, bgHalfFloatOk);
    const fgHalfFloatOk = fgRenderer ? canRenderHalfFloat(fgRenderer) : false;
    const fgSim = fgRenderer ? createRippleSimulator(fgRenderer, fgHalfFloatOk) : null;

    const textCanvas = document.createElement("canvas");
    const textCtx = textCanvas.getContext("2d");
    const textTexture = new THREE.CanvasTexture(textCanvas);
    textTexture.minFilter = THREE.LinearFilter;
    textTexture.magFilter = THREE.LinearFilter;
    textTexture.generateMipmaps = false;

    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const fgScene = new THREE.Scene();
    const fgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const pointer = {
      target: new THREE.Vector2(0.5, 0.5),
      current: new THREE.Vector2(0.5, 0.5),
      last: new THREE.Vector2(0.5, 0.5),
      active: false,
      flow: 0,
      warp: 0.0,
      warpDrift: 0,
      textOpacity: 0,
      lastMoveAt: performance.now(),
    };

    const bgUniforms = {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uRipple: { value: bgSim.texture },
      uRippleAmp: { value: 0.0088 },
      uEncode: { value: bgHalfFloatOk ? 0.0 : 1.0 },
      uDispersion: { value: 2.4 },
      uSheen: { value: 3.2 },
      uWarp: { value: 0.04 },
      uWarpDrift: { value: 0 },
    };

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: WAVE_VS,
      fragmentShader: WAVE_BG_FS,
      uniforms: bgUniforms,
      depthTest: false,
      depthWrite: false,
    });
    const bgQuad = new THREE.Mesh(bgGeo, bgMat);
    bgQuad.frustumCulled = false;
    bgScene.add(bgQuad);

    let fgGeo = null;
    let fgMat = null;
    const fgUniforms = fgSim
      ? {
          uAspect: { value: 1 },
          uRipple: { value: fgSim.texture },
          uEncode: { value: fgHalfFloatOk ? 0.0 : 1.0 },
          uText: { value: textTexture },
          uTextOpacity: { value: 0 },
          uTextOffsetY: { value: 0 },
          uTextRefract: { value: 0.085 },
          uWarp: { value: 0 },
          uWarpDrift: { value: 0 },
        }
      : null;

    if (fgRenderer && fgUniforms) {
      fgGeo = new THREE.PlaneGeometry(2, 2);
      fgMat = new THREE.ShaderMaterial({
        vertexShader: WAVE_VS,
        fragmentShader: WAVE_TEXT_FS,
        uniforms: fgUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      const fgQuad = new THREE.Mesh(fgGeo, fgMat);
      fgQuad.frustumCulled = false;
      fgScene.add(fgQuad);
      document.documentElement.dataset.crzWave = "ready";
    }

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let fgW = fgContainer.clientWidth || vw;
    let fgH = fgContainer.clientHeight || vh;
    let prevScrollY = window.scrollY;
    let fallbackScrollVel = 0;

    let cachedWaveNodes = Array.from(document.querySelectorAll("[data-wave-text]"));
    let cachedModalOpen = Boolean(
      document.querySelector('[role="dialog"], [aria-modal="true"]')
    );
    const visibleWaveSet = new Set();
    let waveDirtyUntil = performance.now() + 400;
    let bgOccluded = isBgWaveOccluded();
    let rafId = 0;
    let cancelled = false;
    let paused = true;
    let prevTime = performance.now();
    let ambientTimer = 0;
    let lastTextSig = "";
    let paintedScrollY = window.scrollY;
    let lastSigAt = 0;
    let cachedHasText = false;
    let fgWasActive = false;
    let pulseFrames = 0;
    let bgScale = lowPowerGpu ? 0.35 : 0.5;
    let lastBgRenderAt = 0;
    let frameEmaMs = 16;
    let lastScaleAt = performance.now();
    let scheduleTick = () => {};

    const markWaveDirty = (ms = 240) => {
      waveDirtyUntil = Math.max(waveDirtyUntil, performance.now() + ms);
    };

    const waveIo =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              let changed = false;
              for (let i = 0; i < entries.length; i += 1) {
                const entry = entries[i];
                if (entry.isIntersecting) {
                  if (!visibleWaveSet.has(entry.target)) {
                    visibleWaveSet.add(entry.target);
                    changed = true;
                  }
                } else if (visibleWaveSet.delete(entry.target)) {
                  if (entry.target.dataset.waveActive) {
                    delete entry.target.dataset.waveActive;
                  }
                  changed = true;
                }
              }
              if (changed) {
                markWaveDirty(260);
                scheduleTick();
              }
            },
            { rootMargin: "160px 0px" }
          )
        : null;

    const observeWaveNodes = () => {
      if (!waveIo) return;
      waveIo.disconnect();
      visibleWaveSet.clear();
      cachedWaveNodes.forEach((el) => waveIo.observe(el));
    };

    const refreshWaveNodes = () => {
      cachedWaveNodes = Array.from(document.querySelectorAll("[data-wave-text]"));
      cachedModalOpen = Boolean(
        document.querySelector('[role="dialog"], [aria-modal="true"]')
      );
      observeWaveNodes();
      markWaveDirty(300);
      scheduleTick();
    };

    const nodeListHasWaveOrDialog = (nodeList) => {
      for (let i = 0; i < nodeList.length; i += 1) {
        const node = nodeList[i];
        if (node.nodeType !== 1) continue;
        if (
          node.hasAttribute("data-wave-text") ||
          node.getAttribute("role") === "dialog" ||
          node.getAttribute("aria-modal") === "true" ||
          node.querySelector?.("[data-wave-text], [role='dialog'], [aria-modal='true']")
        ) {
          return true;
        }
      }
      return false;
    };

    const targetTouchesWaveNode = (target) => {
      if (!target || target.nodeType !== 1) return false;
      for (const el of visibleWaveSet) {
        if (el === target || target.contains(el)) return true;
      }
      return false;
    };

    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver((mutations) => {
            let needRescan = false;
            let needDirty = false;
            for (let i = 0; i < mutations.length; i += 1) {
              const m = mutations[i];
              if (
                m.target === bgContainer ||
                m.target === fgContainer ||
                bgContainer.contains(m.target) ||
                fgContainer.contains(m.target)
              ) {
                continue;
              }
              if (m.type === "childList") {
                if (
                  nodeListHasWaveOrDialog(m.addedNodes) ||
                  nodeListHasWaveOrDialog(m.removedNodes)
                ) {
                  needRescan = true;
                  break;
                }
              } else if (m.type === "attributes") {
                if (
                  m.attributeName === "data-wave-text" ||
                  m.attributeName === "role" ||
                  m.attributeName === "aria-modal"
                ) {
                  needRescan = true;
                  break;
                }
                if (visibleWaveSet.size > 0 && targetTouchesWaveNode(m.target)) {
                  needDirty = true;
                }
              }
            }
            if (needRescan) {
              refreshWaveNodes();
            } else if (needDirty) {
              markWaveDirty(220);
              scheduleTick();
            }
          })
        : null;
    if (mo && document.body) {
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class", "role", "aria-modal", "data-wave-text"],
      });
    }

    document.fonts?.ready?.then(() => {
      markWaveDirty(300);
      scheduleTick();
    });

    const resize = () => {
      vw = Math.max(1, bgContainer.clientWidth || window.innerWidth);
      vh = Math.max(1, bgContainer.clientHeight || window.innerHeight);
      const aspect = vw / vh;
      bgRenderer.setSize(vw, vh, false);
      bgUniforms.uAspect.value = aspect;
      bgSim.resize(aspect);

      if (fgRenderer && fgSim && fgUniforms) {
        fgW = Math.max(1, fgContainer.clientWidth || vw);
        fgH = Math.max(1, fgContainer.clientHeight || vh);
        const fgAspect = fgW / fgH;
        fgRenderer.setSize(fgW, fgH, false);
        fgUniforms.uAspect.value = fgAspect;
        fgSim.resize(fgAspect);
      }
      markWaveDirty(250);
      scheduleTick();
    };
    resize();

    const onPointerMove = (e) => {
      const nx = THREE.MathUtils.clamp(e.clientX / vw, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - e.clientY / vh, 0, 1);
      pointer.target.set(nx, ny);
      if (!pointer.active) {
        pointer.active = true;
        pointer.current.copy(pointer.target);
        pointer.last.copy(pointer.target);
      }
      pointer.lastMoveAt = performance.now();
      if (!bgOccluded || cachedHasText || pointer.textOpacity > 0.005) {
        scheduleTick();
      }
    };

    const onScrollUpdate = ({ scrollY }) => {
      fallbackScrollVel = (scrollY - prevScrollY) * 0.45;
      prevScrollY = scrollY;
      if (!bgOccluded || cachedHasText || pointer.textOpacity > 0.005) {
        markWaveDirty(220);
        scheduleTick();
        return;
      }
      if (!waveIo || visibleWaveSet.size > 0) {
        const curFgW = Math.max(1, fgContainer.clientWidth || vw);
        const curFgH = Math.max(1, fgContainer.clientHeight || vh);
        const nextSig = getWaveTextSignature(
          curFgW,
          curFgH,
          cachedWaveNodes,
          cachedModalOpen,
          waveIo ? visibleWaveSet : null
        );
        if (nextSig !== lastTextSig) {
          markWaveDirty(220);
          scheduleTick();
        }
      }
    };

    const onWavePulse = () => {
      pulseFrames = 26;
      pointer.lastMoveAt = performance.now();
      markWaveDirty(500);
      scheduleTick();
    };

    const unsubScroll = subscribeScroll(onScrollUpdate);
    const unsubOcclusion = subscribeBgWaveOcclusion((occluded) => {
      bgOccluded = occluded;
      if (occluded && bgRenderer) {
        bgContainer.style.visibility = "hidden";
      } else if (bgRenderer) {
        bgContainer.style.visibility = "visible";
        markWaveDirty(250);
        scheduleTick();
      }
    });

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("vb27:wave-pulse", onWavePulse);

    const tick = (now) => {
      rafId = 0;
      if (cancelled || document.hidden || reduced) {
        paused = true;
        return;
      }

      const rawDtMs = now - prevTime;
      const dt = Math.min(0.05, Math.max(0.001, rawDtMs * 0.001));
      prevTime = now;
      if (rawDtMs > 0 && rawDtMs < 1000) {
        frameEmaMs = frameEmaMs * 0.9 + rawDtMs * 0.1;
      }
      // Adaptive background resolution: the mercury shader is soft, so trade
      // pixels for frame rate on weak GPUs and earn them back on strong ones.
      if (!bgOccluded && now - lastScaleAt > 1000) {
        lastScaleAt = now;
        const minScale = lowPowerGpu ? 0.25 : 0.35;
        const maxScale = lowPowerGpu ? 0.45 : 0.65;
        let nextScale = bgScale;
        if (frameEmaMs > 22 && bgScale > minScale) nextScale = Math.max(minScale, bgScale - 0.05);
        else if (frameEmaMs < 13 && bgScale < maxScale) nextScale = Math.min(maxScale, bgScale + 0.05);
        if (nextScale !== bgScale) {
          bgScale = nextScale;
          bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1) * bgScale);
          bgRenderer.setSize(vw, vh, false);
        }
      }

      let fgDirtyNow = false;
      if (fgRenderer && fgSim && fgUniforms && now <= waveDirtyUntil && now - lastSigAt >= 50) {
        lastSigAt = now;
        fgDirtyNow = true;
        const curFgW = Math.max(1, fgContainer.clientWidth || vw);
        const curFgH = Math.max(1, fgContainer.clientHeight || vh);
        if (curFgW !== fgW || curFgH !== fgH) {
          fgW = curFgW;
          fgH = curFgH;
          fgRenderer.setSize(fgW, fgH, false);
        }
        const nextSig = getWaveTextSignature(
          fgW,
          fgH,
          cachedWaveNodes,
          cachedModalOpen,
          waveIo ? visibleWaveSet : null
        );
        if (nextSig !== lastTextSig) {
          lastTextSig = nextSig;
          cachedHasText = paintWaveTextOverlay(
            textCanvas,
            textCtx,
            fgW,
            fgH,
            textDpr,
            cachedWaveNodes,
            cachedModalOpen,
            waveIo ? visibleWaveSet : null
          );
          if (cachedHasText) textTexture.needsUpdate = true;
          paintedScrollY = window.scrollY;
        }
      }

      const fgActive = Boolean(
        fgRenderer && fgSim && fgUniforms && (cachedHasText || pointer.textOpacity > 0.005)
      );

      if (!bgOccluded || fgActive) {

      const aspect = vw / Math.max(1, vh);
      const lenis = getLenisInstance();
      const scrollVel = lenis ? lenis.velocity : fallbackScrollVel;
      fallbackScrollVel *= Math.exp(-8 * Math.min(0.25, rawDtMs * 0.001));

      const scrollBoost = reduced ? 0 : Math.min(Math.abs(scrollVel) * 0.085, 3.0);
      pointer.flow += 0.6 * dt * ((reduced ? 0.15 : 1.0) + scrollBoost);
      pointer.warpDrift += dt * (0.45 + scrollBoost * 0.85);

      if (pulseFrames > 0 && !reduced) {
        const t = 1 - pulseFrames / 26;
        const px = 0.14 + t * 0.72;
        const py = 0.5 + Math.sin(t * Math.PI * 2) * 0.07;
        pointer.last.set(px - 0.025, py - 0.01);
        pointer.current.set(px, py);
        pointer.target.set(px, py);
        pointer.active = true;
        pulseFrames -= 1;
      } else {
        pointer.current.lerp(pointer.target, 1 - Math.exp(-18 * dt));
      }

      const moveDist = Math.hypot(
        (pointer.current.x - pointer.last.x) * aspect,
        pointer.current.y - pointer.last.y
      );

      let force = reduced || !pointer.active ? 0 : Math.min(18 * moveDist, 0.3);
      if (pulseFrames > 0 && !reduced) {
        force = 0.28;
      }

      ambientTimer += dt;
      if (!reduced && now - pointer.lastMoveAt > 1700 && ambientTimer > 2.2) {
        ambientTimer = 0;
        const ax = 0.25 + (Math.sin(now * 0.0017) + 1) * 0.25;
        const ay = 0.28 + (Math.cos(now * 0.0013) + 1) * 0.22;
        pointer.last.set(ax, ay);
        pointer.current.set(ax + 0.015, ay - 0.01);
        force = 0.22;
      }

      const targetWarp = reduced
        ? 0
        : Math.min(Math.abs(scrollVel) * 0.01 + moveDist * 1.4 + (pulseFrames > 0 ? 0.11 : 0), 0.24);
      pointer.warp += (targetWarp - pointer.warp) * (1 - Math.exp(-10 * dt));

      if (!bgOccluded && (!lowPowerGpu || now - lastBgRenderAt >= 33)) {
        lastBgRenderAt = now;
        bgSim.resize(aspect);
        bgSim.step(pointer.last, pointer.current, force);
        bgUniforms.uRipple.value = bgSim.texture;
        bgUniforms.uTime.value = pointer.flow;
        bgUniforms.uAspect.value = aspect;
        bgUniforms.uWarp.value = Math.max(0.035, pointer.warp);
        bgUniforms.uWarpDrift.value = pointer.warpDrift;
        bgRenderer.render(bgScene, bgCam);
      }

      if (fgRenderer && fgSim && fgUniforms) {
        const fgAspect = fgW / Math.max(1, fgH);
        const targetTextOpacity = cachedHasText ? 1 : 0;
        pointer.textOpacity +=
          (targetTextOpacity - pointer.textOpacity) * (1 - Math.exp(-18 * dt));

        if (cachedHasText || pointer.textOpacity > 0.005) {
          fgContainer.style.visibility = "visible";
          fgSim.resize(fgAspect);
          fgSim.step(pointer.last, pointer.current, force);
          fgUniforms.uRipple.value = fgSim.texture;
          fgUniforms.uAspect.value = fgAspect;
          fgUniforms.uTextOpacity.value = pointer.textOpacity;
          fgUniforms.uTextOffsetY.value = -(window.scrollY - paintedScrollY) / Math.max(1, fgH);
          fgUniforms.uWarp.value = pointer.warp;
          fgUniforms.uWarpDrift.value = pointer.warpDrift;
          fgRenderer.render(fgScene, fgCam);
          fgWasActive = true;
        } else if (fgWasActive) {
          fgRenderer.clear();
          fgContainer.style.visibility = "hidden";
          fgWasActive = false;
        } else {
          fgContainer.style.visibility = "hidden";
        }
      }

      pointer.last.copy(pointer.current);
      } else if (fgRenderer && fgWasActive) {
        fgRenderer.clear();
        fgContainer.style.visibility = "hidden";
        fgWasActive = false;
      }

      const keepRunning =
        !bgOccluded ||
        pulseFrames > 0 ||
        now - pointer.lastMoveAt < 700 ||
        Math.abs(fallbackScrollVel) > 0.4 ||
        Math.abs(pointer.textOpacity - (cachedHasText ? 1 : 0)) > 0.01;
      if (keepRunning) {
        scheduleTick();
      } else {
        paused = true;
      }
    };

    scheduleTick = () => {
      if (!cancelled && !document.hidden && !reduced && !rafId) {
        if (paused) {
          paused = false;
          prevTime = performance.now();
        }
        rafId = requestAnimationFrame(tick);
      }
    };

    observeWaveNodes();

    const onVisibilityChange = () => {
      if (!document.hidden && !reduced) {
        markWaveDirty(250);
        scheduleTick();
      } else if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        paused = true;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (reduced) {
      bgRenderer.render(bgScene, bgCam);
      if (fgRenderer && fgUniforms) {
        const hasText = paintWaveTextOverlay(
          textCanvas,
          textCtx,
          fgW,
          fgH,
          textDpr,
          cachedWaveNodes,
          cachedModalOpen
        );
        if (hasText) textTexture.needsUpdate = true;
        fgUniforms.uTextOpacity.value = hasText ? 1 : 0;
        fgContainer.style.visibility = hasText ? "visible" : "hidden";
        fgRenderer.render(fgScene, fgCam);
      }
    } else {
      bgSim.step(new THREE.Vector2(0.42, 0.5), new THREE.Vector2(0.58, 0.52), 0.26);
      fgSim?.step(new THREE.Vector2(0.42, 0.5), new THREE.Vector2(0.58, 0.52), 0.26);
      scheduleTick();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      waveIo?.disconnect();
      mo?.disconnect();
      unsubScroll();
      unsubOcclusion();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      delete document.documentElement.dataset.crzWave;
      delete document.documentElement.dataset.lowPowerGpu;
      document.querySelectorAll("[data-wave-active]").forEach((el) => {
        delete el.dataset.waveActive;
      });
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("vb27:wave-pulse", onWavePulse);
      textTexture.dispose();
      bgSim.dispose();
      bgGeo.dispose();
      bgMat.dispose();
      bgRenderer.dispose();
      if (bgRenderer.domElement.parentNode === bgContainer) {
        bgContainer.removeChild(bgRenderer.domElement);
      }
      if (fgRenderer) {
        fgSim?.dispose();
        fgGeo?.dispose();
        fgMat?.dispose();
        fgRenderer.dispose();
        if (fgRenderer.domElement.parentNode === fgContainer) {
          fgContainer.removeChild(fgRenderer.domElement);
        }
      }
    };
  }, []);

  return (
    <>
      <div ref={bgRef} className="particle-scene-container" aria-hidden="true" />
      <div
        ref={fgRef}
        className="pointer-events-none fixed inset-0 z-[7]"
        aria-hidden="true"
      />
    </>
  );
}
