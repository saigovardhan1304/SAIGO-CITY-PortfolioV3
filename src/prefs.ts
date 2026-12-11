import { useCallback, useEffect, useRef, useState } from "react";
import type { Quality, Theme } from "./atlas";
export function read(key: string) {
  try {
    return localStorage.getItem("saigo:" + key);
  } catch {
    return null;
  }
}
export function save(key: string, v: string) {
  try {
    localStorage.setItem("saigo:" + key, v);
  } catch {
    /* private browsing */
  }
}
export function useSettings() {
  const [quality, updateQuality] = useState<Quality>("balanced"),
    [theme, updateTheme] = useState<Theme>("dusk"),
    [paused, updatePaused] = useState(false),
    [reduce, setReducedMotion] = useState(false),
    [sound, updateSound] = useState(false),
    [volume, updateVolume] = useState(0.24);
  const audio = useRef<AudioContext | null>(null),
    gain = useRef<GainNode | null>(null);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)"),
      change = () => setReducedMotion(m.matches);
    change();
    m.addEventListener("change", change);
    const q = read("quality");
    updateQuality(
      (["low", "balanced", "high", "2d"].includes(q ?? "")
        ? q
        : window.innerWidth < 700 || navigator.hardwareConcurrency <= 4
          ? "low"
          : "balanced") as Quality,
    );
    updateTheme(read("theme") === "night" ? "night" : "dusk");
    updatePaused(read("paused") === "true");
    const v = read("volume");
    if (v !== null && Number.isFinite(+v))
      updateVolume(Math.min(1, Math.max(0, +v)));
    return () => m.removeEventListener("change", change);
  }, []);
  const setQuality = (v: Quality) => {
    updateQuality(v);
    save("quality", v);
  };
  const setTheme = (v: Theme) => {
    updateTheme(v);
    save("theme", v);
  };
  const setPaused = (v: boolean) => {
    updatePaused(v);
    save("paused", String(v));
  };
  const setVolume = (v: number) => {
    updateVolume(v);
    save("volume", String(v));
  };
  const setSound = useCallback(async (v: boolean) => {
    if (!v) {
      updateSound(false);
      if (audio.current && audio.current.state !== "closed")
        await audio.current.suspend().catch(() => {});
      return;
    }
    try {
      if (!audio.current) {
        const a = new AudioContext();
        audio.current = a;
        gain.current = a.createGain();
        gain.current.gain.value = 0.014;
        gain.current.connect(a.destination);
        for (const f of [110, 164.81, 220.5]) {
          const o = a.createOscillator();
          o.type = "sine";
          o.frequency.value = f;
          o.connect(gain.current);
          o.start();
        }
      }
      await audio.current.resume();
      updateSound(true);
    } catch {
      updateSound(false);
    }
  }, []);
  useEffect(() => {
    if (gain.current && audio.current)
      gain.current.gain.setTargetAtTime(
        volume * 0.055,
        audio.current.currentTime,
        0.08,
      );
  }, [volume, sound]);
  useEffect(() => {
    const onVisibility = () => {
      const a = audio.current;
      if (a && sound) {
        if (document.hidden) void a.suspend().catch(() => {});
        else void a.resume().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [sound]);
  useEffect(
    () => () => {
      void audio.current?.close().catch(() => {});
    },
    [],
  );
  return {
    quality,
    setQuality,
    theme,
    setTheme,
    paused,
    setPaused,
    reduce,
    sound,
    setSound,
    volume,
    setVolume,
  };
}
export type Settings = ReturnType<typeof useSettings>;
