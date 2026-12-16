import { useEffect, useRef } from "react";
import * as THREE from "three";
import { markParticleSceneReady } from "../utils/homeIntroState";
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
  uniform float uTextRefract;
  uniform float uWarp;
  uniform float uWarpDrift;
  uniform vec2 uTextScrollOffset;
  uniform vec4 uTextBounds;
  uniform float uTextScaleY;
  uniform float uTextOffsetY;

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
    vec2 textUv = vec2(vUv.x, vUv.y * uTextScaleY + uTextOffsetY) + uTextScrollOffset;
    if (
      textUv.x < uTextBounds.x ||
      textUv.x > uTextBounds.z ||
      textUv.y < uTextBounds.y ||
      textUv.y > uTextBounds.w ||
      textUv.x < 0.0 ||
      textUv.x > 1.0 ||
      textUv.y < 0.0 ||
      textUv.y > 1.0
    ) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Sample text alpha first and early-out on empty pixels before ripple/noise work
    float probeA = texture2D(uText, textUv).a;
    if (probeA < 0.002) {
      if (uWarp < 0.01) {
        gl_FragColor = vec4(0.0);
        return;
      }
      vec2 pad = vec2(0.012, 0.012);
      float nearA = max(
        max(
          texture2D(uText, clamp(textUv + vec2(pad.x, 0.0), 0.0, 1.0)).a,
          texture2D(uText, clamp(textUv - vec2(pad.x, 0.0), 0.0, 1.0)).a
        ),
        max(
          texture2D(uText, clamp(textUv + vec2(0.0, pad.y), 0.0, 1.0)).a,
          texture2D(uText, clamp(textUv - vec2(0.0, pad.y), 0.0, 1.0)).a
        )
      );
      if (nearA < 0.002) {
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

    vec2 uvR = textUv + bend * 1.65 + melt;
    vec2 uvG = textUv + bend + melt * 0.72;
    vec2 uvB = textUv + bend * 0.45 + melt * 0.5;

    vec4 sr = (uvR.x >= 0.0 && uvR.x <= 1.0 && uvR.y >= 0.0 && uvR.y <= 1.0)
      ? texture2D(uText, uvR)
      : vec4(0.0);
    vec4 sg = (uvG.x >= 0.0 && uvG.x <= 1.0 && uvG.y >= 0.0 && uvG.y <= 1.0)
      ? texture2D(uText, uvG)
      : vec4(0.0);
    vec4 sb = (uvB.x >= 0.0 && uvB.x <= 1.0 && uvB.y >= 0.0 && uvB.y <= 1.0)
      ? texture2D(uText, uvB)
      : vec4(0.0);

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

function detectLowPowerGpu(renderer) {
  if (typeof window === "undefined") return false;
  const coarseNarrow =
    Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) && window.innerWidth < 900;
  if (coarseNarrow) return true;
  if (typeof navigator !== "undefined") {
    const cores = navigator.hardwareConcurrency;
    const mem = navigator.deviceMemory;
    if ((typeof cores === "number" && cores <= 4) || (typeof mem === "number" && mem <= 4)) {
      return true;
    }
  }
  try {
    const gl = renderer?.getContext?.();
    if (!gl) return false;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = String(
      (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "") ||
        gl.getParameter(gl.RENDERER) ||
        ""
    );
    if (!raw) return false;
    const isDiscrete = /\b(geforce|quadro)\b|radeon\s*(rx|pro)\b/i.test(raw);
    if (isDiscrete) return false;
    return /intel|iris|uhd|hd\s*graphics|vega|radeon(?:\(tm\))?\s*graphics|mali|adreno|powervr|apple|mesa|swiftshader|llvmpipe|basic\s*render/i.test(
      raw
    );
  } catch {
    return false;
  }
}

function isElementStickyOrFixed(el) {
  let node = el;
  while (node && node !== document.body) {
    const pos = window.getComputedStyle(node).position;
    if (pos === "sticky" || pos === "fixed") return true;
    node = node.parentElement;
  }
  return false;
}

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

function getWaveTextSignature(
  vw,
  vh,
  cachedNodes,
  modalOpen,
  visibleNodesSet = null,
  heroOnly = false
) {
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
    const isImg = el.tagName === "IMG";
    const isHeroLogo = el.hasAttribute("data-wave-logo");
    const isWhiteWave = el.classList.contains("doom-white-wave-wordmark");
    const isMarquee = el.hasAttribute("data-wave-marquee");
    if (heroOnly && !(isHeroLogo || isWhiteWave || isMarquee)) continue;
    if (isImg && (!el.complete || !el.naturalWidth)) {
      sig += `|img0`;
      continue;
    }
    const cs = window.getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const isHeroFade = isHeroLogo || isWhiteWave || isMarquee;
    const minTopBound = isMarquee ? -40 : isHeroFade ? 8 : 64;
    const maxBottomBound = isMarquee ? vh + 40 : vh - 8;
    const isVisibleAlpha = getEffectiveWaveOpacity(el) > (isHeroFade ? 0.008 : 0.025);
    const inView =
      r.width > 0 &&
      r.height > 0 &&
      r.bottom > minTopBound &&
      r.top < maxBottomBound &&
      isVisibleAlpha &&
      cs.visibility !== "hidden";
    if (!inView) {
      sig += `|0`;
      continue;
    }
    const edgeTag = isMarquee
      ? "m"
      : r.top < 20
        ? `t${Math.floor(r.top / 16)}`
        : r.bottom > vh - 20
          ? `b${Math.floor(r.bottom / 16)}`
          : "f";
    const label = isImg ? el.currentSrc || el.getAttribute("src") || "img" : el.textContent;
    sig += `|1,${edgeTag},${Math.round(r.width / 16)},${Math.round(r.height / 16)}:${label}`;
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
  visibleNodesSet = null,
  heroOnly = false
) {
  const emptyResult = {
    hasText: false,
    bounds: [0, 0, 0, 0],
    anchorEl: null,
    anchorTop: 0,
    isSticky: false,
    canvasH: vh,
    scaleY: 1,
    offsetY: 0,
  };
  if (!ctx) return emptyResult;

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
    return emptyResult;
  }

  // Check if a tall vertical mobile marquee is active so we can paint all its letters in one tall canvas pass
  let activeMarqueeRect = null;
  for (let i = 0; i < cachedNodes.length; i += 1) {
    const el = cachedNodes[i];
    if (!el.isConnected || (visibleNodesSet && !visibleNodesSet.has(el))) continue;
    if (!el.hasAttribute("data-wave-marquee")) continue;
    const cs = window.getComputedStyle(el);
    const mr = el.getBoundingClientRect();
    if (
      mr.width > 0 &&
      mr.height > 0 &&
      mr.bottom > -40 &&
      mr.top < vh + 40 &&
      getEffectiveWaveOpacity(el) > 0.008 &&
      cs.visibility !== "hidden"
    ) {
      activeMarqueeRect = mr;
      break;
    }
  }

  const canvasH = activeMarqueeRect ? Math.max(vh, Math.ceil(activeMarqueeRect.height + 32)) : vh;
  const canvasOriginY = activeMarqueeRect ? activeMarqueeRect.top - 16 : 0;

  const targetW = Math.max(1, Math.round(vw * dpr));
  const targetH = Math.max(1, Math.round(canvasH * dpr));
  if (textCanvas.width !== targetW || textCanvas.height !== targetH) {
    textCanvas.width = targetW;
    textCanvas.height = targetH;
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, targetW, targetH);

  ctx.setTransform(dpr, 0, 0, dpr, 0, -canvasOriginY * dpr);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  let paintedAny = false;
  let minX = vw;
  let minY = canvasH;
  let maxX = 0;
  let maxY = 0;
  let anchorEl = null;
  let anchorTop = 0;
  let anchorSticky = false;

  cachedNodes.forEach((el) => {
    if (!el.isConnected || (visibleNodesSet && !visibleNodesSet.has(el))) {
      if (el.dataset.waveActive) delete el.dataset.waveActive;
      return;
    }
    // Sample native DOM styles cleanly before hiding native ink with data-wave-active
    if (el.dataset.waveActive) delete el.dataset.waveActive;
    const isImg = el.tagName === "IMG";
    const isHeroLogo = el.hasAttribute("data-wave-logo");
    const isWhiteWave = el.classList.contains("doom-white-wave-wordmark");
    const isMarquee = el.hasAttribute("data-wave-marquee");
    const isMetallicTitle = el.classList.contains("page-metallic-title");
    if (heroOnly && !(isHeroLogo || isWhiteWave || isMarquee)) {
      return;
    }
    const cs = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const elAlpha = getEffectiveWaveOpacity(el);
    const isHeroFade = isHeroLogo || isWhiteWave || isMarquee;
    const minTopBound = isMarquee ? -40 : isHeroFade ? 8 : 64;
    const maxBottomBound = isMarquee ? vh + 40 : vh - 8;
    const inView =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > minTopBound &&
      rect.top < maxBottomBound &&
      elAlpha > (isHeroFade ? 0.008 : 0.025) &&
      cs.visibility !== "hidden" &&
      (!isImg || (el.complete && el.naturalWidth > 0));

    if (!inView) {
      return;
    }

    let paintedEl = false;
    if (isImg) {
      const nw = el.naturalWidth || 1;
      const nh = el.naturalHeight || 1;
      const fitScale = Math.min(rect.width / nw, rect.height / nh);
      const drawW = nw * fitScale;
      const drawH = nh * fitScale;
      const drawX = rect.left + (rect.width - drawW) * 0.5;
      const drawY = rect.top + (rect.height - drawH) * 0.5;
      ctx.save();
      ctx.globalAlpha = isHeroFade ? 1 : elAlpha;
      ctx.drawImage(el, drawX, drawY, drawW, drawH);
      ctx.restore();
      const logoPad = 14;
      minX = Math.min(minX, drawX - logoPad);
      minY = Math.min(minY, drawY - canvasOriginY - logoPad);
      maxX = Math.max(maxX, drawX + drawW + logoPad);
      maxY = Math.max(maxY, drawY + drawH - canvasOriginY + logoPad);
      paintedEl = true;
      paintedAny = true;
    } else {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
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
          if (isWhiteWave || isMarquee) {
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
          ctx.globalAlpha = isHeroFade ? 1 : elAlpha;
          ctx.translate(lr.left, baselineY);
          if (scaleX !== 1) ctx.scale(scaleX, 1);
          ctx.fillStyle = fill;
          ctx.fillText(drawText, 0, 0);
          ctx.restore();

          const glowPad = 4;
          minX = Math.min(minX, lr.left - glowPad);
          minY = Math.min(minY, lr.top - canvasOriginY - glowPad);
          maxX = Math.max(maxX, lr.left + lr.width + glowPad);
          maxY = Math.max(maxY, lr.top + lr.height - canvasOriginY + glowPad);
          paintedEl = true;
          paintedAny = true;
        }
      }
    }

    if (paintedEl) {
      el.dataset.waveActive = "1";
      if (!anchorEl) {
        anchorEl = el;
        anchorTop = rect.top;
        anchorSticky = isElementStickyOrFixed(el);
      } else if (!anchorSticky && isElementStickyOrFixed(el)) {
        anchorSticky = true;
      }
    }
  });

  if (!paintedAny) return emptyResult;
  const scaleY = activeMarqueeRect ? vh / canvasH : 1;
  const offsetY = activeMarqueeRect ? 1 - scaleY + canvasOriginY / canvasH : 0;
  return {
    hasText: true,
    bounds: [
      Math.max(0, minX / Math.max(1, vw) - 0.03),
      Math.max(0, 1 - maxY / Math.max(1, canvasH) - 0.03),
      Math.min(1, maxX / Math.max(1, vw) + 0.03),
      Math.min(1, 1 - minY / Math.max(1, canvasH) + 0.03),
    ],
    anchorEl,
    anchorTop,
    isSticky: anchorSticky,
    canvasH,
    scaleY,
    offsetY,
  };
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
      markParticleSceneReady();
      return undefined;
    }

    let fgRenderer = null;
    try {
      fgRenderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
        depth: false,
        stencil: false,
      });
      fgRenderer.setClearColor(0x000000, 0);
    } catch {
      fgRenderer = null;
    }

    let isLowPower = detectLowPowerGpu(bgRenderer);
    if (isLowPower) {
      document.documentElement.dataset.lowPower = "1";
    } else {
      delete document.documentElement.dataset.lowPower;
    }

    const baseDpr = Math.min(window.devicePixelRatio || 1, 1);
    const textDpr = 1;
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
    const createTextTexture = () => {
      const tex = new THREE.CanvasTexture(textCanvas);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      return tex;
    };
    let textTexture = createTextTexture();
    let prevTextCanvasW = 0;
    let prevTextCanvasH = 0;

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
          uTextRefract: { value: 0.085 },
          uWarp: { value: 0 },
          uWarpDrift: { value: 0 },
          uTextScrollOffset: { value: new THREE.Vector2(0, 0) },
          uTextBounds: { value: new THREE.Vector4(0, 0, 0, 0) },
          uTextScaleY: { value: 1 },
          uTextOffsetY: { value: 0 },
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

    let bgScale = isLowPower ? 0.3 : 0.5;
    let curBgW = 0;
    let curBgH = 0;
    let curFgScaledW = 0;
    let curFgScaledH = 0;
    let avgRafMs = 16.7;
    let avgBgWorkMs = 2;
    let lastRafAt = performance.now();
    let lastBgRenderAt = 0;
    let lastScaleAdjustAt = performance.now();
    let fgRippleActiveUntil = 0;

    let cachedWaveNodes = Array.from(document.querySelectorAll("[data-wave-text]"));
    let cachedModalOpen = Boolean(
      document.querySelector('[role="dialog"], [aria-modal="true"]')
    );
    const visibleWaveSet = new Set();
    let waveDirtyUntil = performance.now() + 1200;
    let lastSigCheckAt = -Infinity;
    let bgOccluded = isBgWaveOccluded();
    let rafId = 0;
    let cancelled = false;
    let paused = true;
    let prevTime = performance.now();
    let ambientTimer = 0;
    let lastTextSig = "";
    let cachedHasText = false;
    let paintedScrollY = window.scrollY;
    let paintedInfo = {
      hasText: false,
      bounds: [0, 0, 0, 0],
      anchorEl: null,
      anchorTop: 0,
      isSticky: false,
      canvasH: vh,
      scaleY: 1,
      offsetY: 0,
    };
    let fgWasActive = false;
    let pulseFrames = 0;
    let pendingSettledSigCheck = false;
    let scheduleTick = () => {};

    const isMobileViewport = () => vw < 768;

    const applyBgRenderSize = () => {
      const effectiveScale = isMobileViewport() ? 0.34 : bgScale;
      const targetW = Math.max(1, Math.round(vw * effectiveScale));
      const targetH = Math.max(1, Math.round(vh * effectiveScale));
      if (targetW !== curBgW || targetH !== curBgH) {
        curBgW = targetW;
        curBgH = targetH;
        bgRenderer.setSize(targetW, targetH, false);
      }
    };

    const applyFgRenderSize = () => {
      if (!fgRenderer) return;
      const hasActiveMarquee = Boolean(
        paintedInfo.anchorEl?.isConnected && paintedInfo.anchorEl.hasAttribute("data-wave-marquee")
      );
      const fgScale = isLowPower ? (hasActiveMarquee ? 0.68 : 0.44) : 0.75;
      const targetW = Math.max(1, Math.round(fgW * fgScale));
      const targetH = Math.max(1, Math.round(fgH * fgScale));
      if (targetW !== curFgScaledW || targetH !== curFgScaledH) {
        curFgScaledW = targetW;
        curFgScaledH = targetH;
        fgRenderer.setSize(targetW, targetH, false);
      }
    };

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
                lastSigCheckAt = -Infinity;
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
      cachedWaveNodes.forEach((el) => {
        waveIo.observe(el);
        if (el.tagName === "IMG" && (!el.complete || !el.naturalWidth) && !el.dataset.waveImgBound) {
          el.dataset.waveImgBound = "1";
          el.addEventListener(
            "load",
            () => {
              lastSigCheckAt = -Infinity;
              markWaveDirty(400);
              scheduleTick();
            },
            { once: true }
          );
        }
      });
    };

    const refreshWaveNodes = () => {
      cachedWaveNodes = Array.from(document.querySelectorAll("[data-wave-text]"));
      cachedModalOpen = Boolean(
        document.querySelector('[role="dialog"], [aria-modal="true"]')
      );
      lastSigCheckAt = -Infinity;
      observeWaveNodes();
      markWaveDirty(300);
      scheduleTick();
    };

    const nodeListHasWaveOrDialog = (nodeList) => {
      for (let i = 0; i < nodeList.length; i += 1) {
        const node = nodeList[i];
        if (node.nodeType !== 1) continue;
        if (bgContainer.contains(node) || fgContainer.contains(node)) continue;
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
      if (bgContainer.contains(target) || fgContainer.contains(target)) return false;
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
              if (bgContainer.contains(m.target) || fgContainer.contains(m.target)) {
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
      const nextLowPower = detectLowPowerGpu(bgRenderer);
      if (nextLowPower !== isLowPower) {
        isLowPower = nextLowPower;
        bgScale = isLowPower ? 0.35 : 0.5;
        if (isLowPower) {
          document.documentElement.dataset.lowPower = "1";
        } else {
          delete document.documentElement.dataset.lowPower;
        }
      }
      const aspect = vw / vh;
      applyBgRenderSize();
      bgUniforms.uAspect.value = aspect;
      bgSim.resize(aspect);

      if (fgRenderer && fgSim && fgUniforms) {
        fgW = Math.max(1, fgContainer.clientWidth || vw);
        fgH = Math.max(1, fgContainer.clientHeight || vh);
        const fgAspect = fgW / fgH;
        applyFgRenderSize();
        fgUniforms.uAspect.value = fgAspect;
        fgSim.resize(fgAspect);
      }
      lastSigCheckAt = -Infinity;
      lastTextSig = "";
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
        fgRippleActiveUntil = Math.max(fgRippleActiveUntil, pointer.lastMoveAt + 1600);
        scheduleTick();
      }
    };

    const hasVisibleHeroWave = () => {
      for (const el of visibleWaveSet) {
        if (
          el.hasAttribute("data-wave-logo") ||
          el.classList.contains("doom-white-wave-wordmark") ||
          el.hasAttribute("data-wave-marquee")
        ) {
          return true;
        }
      }
      return false;
    };

    const onScrollUpdate = ({ scrollY }) => {
      fallbackScrollVel = (scrollY - prevScrollY) * 0.45;
      prevScrollY = scrollY;
      if (isMobileViewport()) {
        if (cachedHasText || pointer.textOpacity > 0.005 || hasVisibleHeroWave()) {
          markWaveDirty(220);
          fgRippleActiveUntil = Math.max(fgRippleActiveUntil, performance.now() + 450);
        }
        if (!bgOccluded || cachedHasText || pointer.textOpacity > 0.005) {
          scheduleTick();
        }
        return;
      }
      if (!bgOccluded || cachedHasText || pointer.textOpacity > 0.005 || visibleWaveSet.size > 0) {
        markWaveDirty(280);
        pendingSettledSigCheck = true;
        fgRippleActiveUntil = Math.max(fgRippleActiveUntil, performance.now() + 500);
        scheduleTick();
      }
    };

    const onWavePulse = (e) => {
      const pulse = e?.detail?.pulse;
      if (pulse && !reduced) {
        pulseFrames = Math.max(pulseFrames, Number(pulse) || 26);
        fgRippleActiveUntil = Math.max(fgRippleActiveUntil, performance.now() + 1800);
      }
      lastSigCheckAt = -Infinity;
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

      const rawRafMs = now - lastRafAt;
      lastRafAt = now;
      if (rawRafMs >= 4 && rawRafMs <= 120) {
        avgRafMs = avgRafMs * 0.9 + rawRafMs * 0.1;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;

      let fgDirtyNow = false;
      if (
        fgRenderer &&
        fgSim &&
        fgUniforms &&
        (now <= waveDirtyUntil || lastTextSig === "" || pendingSettledSigCheck)
      ) {
        fgDirtyNow = true;
        const curFgW = Math.max(1, fgContainer.clientWidth || vw);
        const curFgH = Math.max(1, fgContainer.clientHeight || vh);
        if (curFgW !== fgW || curFgH !== fgH) {
          fgW = curFgW;
          fgH = curFgH;
          applyFgRenderSize();
          lastSigCheckAt = -Infinity;
        }
        const heroOnlyWave = isMobileViewport();
        // Throttle signature checks (immediate when acquiring new text during dirty swaps, 40ms dirty, 120ms steady)
        const sigInterval =
          now <= waveDirtyUntil ? (!cachedHasText ? 0 : 40) : 120;
        if (now - lastSigCheckAt >= sigInterval || (pendingSettledSigCheck && now > waveDirtyUntil)) {
          lastSigCheckAt = now;
          if (now > waveDirtyUntil) pendingSettledSigCheck = false;
          const nextSig = getWaveTextSignature(
            fgW,
            fgH,
            cachedWaveNodes,
            cachedModalOpen,
            waveIo ? visibleWaveSet : null,
            heroOnlyWave
          );
          if (nextSig !== lastTextSig) {
            lastTextSig = nextSig;
            paintedInfo = paintWaveTextOverlay(
              textCanvas,
              textCtx,
              fgW,
              fgH,
              textDpr,
              cachedWaveNodes,
              cachedModalOpen,
              waveIo ? visibleWaveSet : null,
              heroOnlyWave
            );
            cachedHasText = paintedInfo.hasText;
            paintedScrollY = window.scrollY;
            if (textCanvas.width !== prevTextCanvasW || textCanvas.height !== prevTextCanvasH) {
              prevTextCanvasW = textCanvas.width;
              prevTextCanvasH = textCanvas.height;
              textTexture.dispose();
              textTexture = createTextTexture();
              fgUniforms.uText.value = textTexture;
            }
            fgUniforms.uTextBounds.value.set(...paintedInfo.bounds);
            fgUniforms.uTextScaleY.value = paintedInfo.scaleY || 1;
            fgUniforms.uTextOffsetY.value = paintedInfo.offsetY || 0;
            fgUniforms.uTextScrollOffset.value.set(0, 0);
            applyFgRenderSize();
            if (cachedHasText) {
              textTexture.needsUpdate = true;
              fgRippleActiveUntil = Math.max(fgRippleActiveUntil, now + 600);
            }
          }
        }
      }

      const lenis = getLenisInstance();
      const scrollVel = lenis ? lenis.velocity : fallbackScrollVel;
      fallbackScrollVel *= Math.exp(-8 * dt);

      const fgActive = Boolean(
        fgRenderer && fgSim && fgUniforms && (cachedHasText || pointer.textOpacity > 0.005)
      );

      if (!bgOccluded || fgActive) {
        const aspect = vw / Math.max(1, vh);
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

        const targetWarp = reduced
          ? 0
          : Math.min(Math.abs(scrollVel) * 0.01 + moveDist * 1.4 + (pulseFrames > 0 ? 0.11 : 0), 0.24);
        pointer.warp += (targetWarp - pointer.warp) * (1 - Math.exp(-10 * dt));

        if (!bgOccluded) {
          const mobileView = isMobileViewport();
          const canRenderBg = !isLowPower || now - lastBgRenderAt >= 32;
          if (canRenderBg) {
            const bgStart = performance.now();
            if (!mobileView || force > 0.002 || now <= fgRippleActiveUntil) {
              bgSim.resize(aspect);
              bgSim.step(pointer.last, pointer.current, force);
            }
            bgUniforms.uRipple.value = bgSim.texture;
            bgUniforms.uTime.value = pointer.flow;
            bgUniforms.uAspect.value = aspect;
            bgUniforms.uWarp.value = Math.max(mobileView ? 0.025 : 0.035, pointer.warp);
            bgUniforms.uWarpDrift.value = pointer.warpDrift;
            bgRenderer.render(bgScene, bgCam);
            lastBgRenderAt = now;

            const bgWorkMs = performance.now() - bgStart;
            avgBgWorkMs = avgBgWorkMs * 0.85 + bgWorkMs * 0.15;

            if (!mobileView && now - lastScaleAdjustAt >= 800) {
              lastScaleAdjustAt = now;
              const minScale = isLowPower ? 0.25 : 0.35;
              const maxScale = isLowPower ? 0.45 : 0.5;
              if (avgRafMs > 26 || avgBgWorkMs > 10) {
                const nextScale = Math.max(minScale, Number((bgScale - 0.05).toFixed(2)));
                if (nextScale !== bgScale) {
                  bgScale = nextScale;
                  applyBgRenderSize();
                }
              } else if (avgRafMs < 19 && avgBgWorkMs < 4) {
                const nextScale = Math.min(maxScale, Number((bgScale + 0.05).toFixed(2)));
                if (nextScale !== bgScale) {
                  bgScale = nextScale;
                  applyBgRenderSize();
                }
              }
            }
          }
        }

        if (fgRenderer && fgSim && fgUniforms) {
          const fgAspect = fgW / Math.max(1, fgH);
          const anchorEl = paintedInfo.anchorEl;
          const isHeroFadeEl = Boolean(
            anchorEl &&
              (anchorEl.hasAttribute("data-wave-logo") ||
                anchorEl.classList.contains("doom-white-wave-wordmark") ||
                anchorEl.hasAttribute("data-wave-marquee"))
          );
          const targetTextOpacity = cachedHasText
            ? isHeroFadeEl
              ? getEffectiveWaveOpacity(anchorEl)
              : 1
            : 0;
          if (isHeroFadeEl && cachedHasText) {
            pointer.textOpacity = targetTextOpacity;
          } else {
            pointer.textOpacity +=
              (targetTextOpacity - pointer.textOpacity) * (1 - Math.exp(-18 * dt));
          }

          if (cachedHasText || pointer.textOpacity > 0.005) {
            fgContainer.style.visibility = "visible";
            if (force > 0.002) {
              fgRippleActiveUntil = Math.max(fgRippleActiveUntil, now + 1600);
            }
            if (paintedInfo.hasText) {
              if (!paintedInfo.isSticky) {
                const dy = -(window.scrollY - paintedScrollY);
                fgUniforms.uTextScrollOffset.value.set(0, dy / Math.max(1, fgH));
              } else if (paintedInfo.anchorEl?.isConnected) {
                const dy = paintedInfo.anchorEl.getBoundingClientRect().top - paintedInfo.anchorTop;
                const refH = Math.max(1, paintedInfo.canvasH || fgH);
                fgUniforms.uTextScrollOffset.value.set(0, dy / refH);
              }
            }
            fgSim.resize(fgAspect);
            fgSim.step(pointer.last, pointer.current, force);
            fgUniforms.uRipple.value = fgSim.texture;
            fgUniforms.uAspect.value = fgAspect;
            fgUniforms.uTextOpacity.value = pointer.textOpacity;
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

      const activeFadeAnchor = paintedInfo.anchorEl;
      const isHeroFadeActive = Boolean(
        cachedHasText &&
          activeFadeAnchor &&
          (activeFadeAnchor.hasAttribute("data-wave-logo") ||
            activeFadeAnchor.classList.contains("doom-white-wave-wordmark") ||
            activeFadeAnchor.hasAttribute("data-wave-marquee"))
      );
      const steadyAlpha = isHeroFadeActive
        ? getEffectiveWaveOpacity(activeFadeAnchor)
        : cachedHasText
          ? 1
          : 0;

      const fgSettling =
        (fgDirtyNow && now < waveDirtyUntil) ||
        isHeroFadeActive ||
        pulseFrames > 0 ||
        Math.abs(steadyAlpha - pointer.textOpacity) > 0.004 ||
        pointer.warp > 0.003 ||
        Math.abs(scrollVel) > 0.05 ||
        Boolean(lenis && lenis.isScrolling) ||
        pointer.target.distanceTo(pointer.current) > 0.0005 ||
        now <= fgRippleActiveUntil;

      if (!bgOccluded || fgSettling) {
        scheduleTick();
      } else {
        if (fgRenderer && fgSim && fgUniforms && cachedHasText) {
          pointer.warp = 0;
          pointer.textOpacity = steadyAlpha;
          fgUniforms.uWarp.value = 0;
          fgUniforms.uTextOpacity.value = steadyAlpha;
          fgRenderer.render(fgScene, fgCam);
        }
        paused = true;
      }
    };

    scheduleTick = () => {
      if (!cancelled && !document.hidden && !reduced && !rafId) {
        if (paused) {
          paused = false;
          prevTime = performance.now();
          lastRafAt = prevTime;
        }
        rafId = requestAnimationFrame(tick);
      }
    };

    observeWaveNodes();

    const onVisibilityChange = () => {
      if (!document.hidden && !reduced) {
        lastSigCheckAt = -Infinity;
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
        const reducedPaint = paintWaveTextOverlay(
          textCanvas,
          textCtx,
          fgW,
          fgH,
          textDpr,
          cachedWaveNodes,
          cachedModalOpen
        );
        if (reducedPaint.hasText) textTexture.needsUpdate = true;
        fgUniforms.uTextBounds.value.set(...reducedPaint.bounds);
        fgUniforms.uTextScaleY.value = reducedPaint.scaleY || 1;
        fgUniforms.uTextOffsetY.value = reducedPaint.offsetY || 0;
        fgUniforms.uTextScrollOffset.value.set(0, 0);
        fgUniforms.uTextOpacity.value = reducedPaint.hasText ? 1 : 0;
        fgContainer.style.visibility = reducedPaint.hasText ? "visible" : "hidden";
        fgRenderer.render(fgScene, fgCam);
      }
    } else {
      scheduleTick();
    }
    markParticleSceneReady();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      waveIo?.disconnect();
      mo?.disconnect();
      unsubScroll();
      unsubOcclusion();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      delete document.documentElement.dataset.crzWave;
      delete document.documentElement.dataset.lowPower;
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
