import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useSiteAssets } from "../hooks/useSiteAssets";

const MusicContext = createContext(null);

const DEFAULT_AUDIO_PATH = import.meta.env.VITE_BG_MUSIC_URL || "/audio/doomsday-theme.mp3";
const SESSION_KEY_ENABLED = "vb27_music_enabled";
const SESSION_KEY_VOLUME = "vb27_music_volume";

export function MusicProvider({ children }) {
  const assets = useSiteAssets();
  const audioRef = useRef(null);
  const webAudioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(() => {
    if (typeof window === "undefined") return 0.35;
    const saved = Number(window.sessionStorage.getItem(SESSION_KEY_VOLUME));
    return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.35;
  });
  const [usingSynthFallback, setUsingSynthFallback] = useState(false);

  const audioSrc = assets?.["bg-music"] || DEFAULT_AUDIO_PATH;

  const stopSynth = useCallback(() => {
    const synth = webAudioRef.current;
    if (!synth) return;
    try {
      synth.master.gain.setTargetAtTime(0.0001, synth.ctx.currentTime, 0.25);
      setTimeout(() => {
        synth.oscs.forEach((osc) => {
          try { osc.stop(); } catch { /* noop */ }
        });
        synth.ctx.close().catch(() => {});
      }, 320);
    } catch {
      // ignore cleanup errors
    }
    webAudioRef.current = null;
  }, []);

  const startSynth = useCallback((vol) => {
    if (typeof window === "undefined") return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    stopSynth();

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.setTargetAtTime(Math.max(0.02, vol * 0.22), ctx.currentTime, 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    filter.Q.setValueAtTime(2.5, ctx.currentTime);

    filter.connect(master);
    master.connect(ctx.destination);

    // Dark D-minor cinematic drone: D1 (36.7Hz), D2 (73.4Hz), A2 (110Hz), F3 (174.6Hz)
    const freqs = [
      { f: 36.71, type: "sawtooth", gain: 0.35 },
      { f: 73.42, type: "triangle", gain: 0.45 },
      { f: 110.0, type: "sine", gain: 0.28 },
      { f: 174.61, type: "sine", gain: 0.12 },
    ];
    const oscs = freqs.map((item) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = item.type;
      osc.frequency.setValueAtTime(item.f, ctx.currentTime);
      g.gain.setValueAtTime(item.gain, ctx.currentTime);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    // Slow atmospheric filter sweep LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    oscs.push(lfo);

    webAudioRef.current = { ctx, master, oscs };
    setUsingSynthFallback(true);
    return true;
  }, [stopSynth]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const audio = new Audio();
    audio.loop = true;
    audio.preload = "none";
    audio.volume = volume;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
      stopSynth();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setVolume = useCallback((nextVol) => {
    const clamped = Math.min(1, Math.max(0, Number(nextVol)));
    setVolumeState(clamped);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(SESSION_KEY_VOLUME, String(clamped));
    }
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
    if (webAudioRef.current) {
      const { ctx, master } = webAudioRef.current;
      master.gain.setTargetAtTime(Math.max(0.001, clamped * 0.22), ctx.currentTime, 0.15);
    }
  }, []);

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      stopSynth();
      setIsPlaying(false);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SESSION_KEY_ENABLED, "false");
      }
      return;
    }

    const audio = audioRef.current;
    let started = false;
    if (audio && audioSrc) {
      try {
        if (audio.src !== new URL(audioSrc, window.location.origin).href) {
          audio.src = audioSrc;
        }
        audio.volume = volume;
        await audio.play();
        setUsingSynthFallback(false);
        started = true;
      } catch {
        started = startSynth(volume);
      }
    } else {
      started = startSynth(volume);
    }

    if (started) {
      setIsPlaying(true);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SESSION_KEY_ENABLED, "true");
      }
    }
  }, [isPlaying, audioSrc, volume, startSynth, stopSynth]);

  return (
    <MusicContext.Provider
      value={{
        isPlaying,
        volume,
        setVolume,
        togglePlay,
        usingSynthFallback,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error("useMusic must be used inside MusicProvider");
  }
  return ctx;
}
