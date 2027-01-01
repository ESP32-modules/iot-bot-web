import { useCallback, useRef, useState } from "react";
import { pokePool, translate } from "../lib/i18n";
import { hasVoiceFor, speakText } from "../lib/speech";
import type { Lang } from "../lib/types";

interface Props {
  lang: Lang;
  disabled?: boolean;
  onPoke?: () => void;
}

/** Full 360° orbit drag + gaze + tap-to-talk. Works with mouse and touch. */
export function usePointerPlay({ lang, disabled = false, onPoke }: Props) {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [orbit, setOrbit] = useState({ yaw: 0, pitch: 0 });
  const [poked, setPoked] = useState(false);
  const [pokeLine, setPokeLine] = useState("");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const drag = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    total: number;
    yaw: number;
    pitch: number;
    vx: number;
    vy: number;
  }>({ active: false, startX: 0, startY: 0, lastX: 0, lastY: 0, total: 0, yaw: 0, pitch: 0, vx: 0, vy: 0 });
  const inertia = useRef<number | undefined>(undefined);
  const orbitRef = useRef(orbit);
  orbitRef.current = orbit;

  const recent = useRef<string[]>([]);
  const tr = useCallback((key: string) => translate(lang, key), [lang]);

  const randomLine = useCallback(() => {
    const pool = pokePool(lang);
    const choices = pool.filter((x) => !recent.current.includes(x));
    const source = choices.length ? choices : pool;
    const line = source[Math.floor(Math.random() * source.length)] || tr("poke.center");
    recent.current = [line, ...recent.current].slice(0, Math.min(5, pool.length - 1));
    return line;
  }, [lang, tr]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));

    const d = drag.current;
    if (d.active) {
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.total += Math.abs(dx) + Math.abs(dy);
      d.vx = dx * 0.012;
      d.vy = dy * 0.006;
      d.yaw += d.vx;
      d.pitch = Math.max(-1.15, Math.min(1.15, d.pitch + d.vy));
      setOrbit({ yaw: d.yaw, pitch: d.pitch });
      setGaze({ x: 0, y: 0 });
      return;
    }
    setGaze({ x, y });
  }, [disabled]);

  const onPointerLeave = useCallback(() => {
    if (!drag.current.active) setGaze({ x: 0, y: 0 });
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if ((e.target as HTMLElement).closest("button")) return;
    window.clearTimeout(inertia.current);
    const d = drag.current;
    d.active = true;
    d.startX = d.lastX = e.clientX;
    d.startY = d.lastY = e.clientY;
    d.total = 0;
    d.yaw = orbitRef.current.yaw;
    d.pitch = orbitRef.current.pitch;
    d.vx = d.vy = 0;
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }, [disabled]);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* ignore */ }

    // Tap (small movement) -> bot speaks
    if (d.total < 10) {
      const el = stageRef.current;
      const r = el?.getBoundingClientRect();
      const side = r && r.width > 0 ? (e.clientX - r.left) / r.width : 0.5;
      const line = randomLine();
      void side;
      setPokeLine(line);
      setPoked(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => { setPoked(false); setPokeLine(""); }, 5000);
      onPoke?.();
      if (lang === "vi" && !hasVoiceFor("vi")) {
        const viIdx = pokePool("vi").indexOf(line);
        const enLine = pokePool("en")[viIdx] || translate("en", "poke.center");
        setPokeLine(enLine);
        speakText(enLine, "en");
      } else {
        speakText(line, lang);
      }
      return;
    }

    // Drag -> coast with smooth rAF inertia. Angle stays locked where the user leaves it.
    const coaster = (fromYaw: number, fromPitch: number, vx0: number, vy0: number) => {
      let yaw = fromYaw, pitch = fromPitch, vx = vx0, vy = vy0;
      let lastT = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        const damp = Math.exp(-4.8 * dt);
        yaw += vx * dt * 60;
        pitch = Math.max(-1.15, Math.min(1.15, pitch + vy * dt * 60));
        vx *= damp; vy *= damp;
        setOrbit({ yaw, pitch });
        if (Math.hypot(vx, vy) > 0.002) {
          inertia.current = window.setTimeout(() => requestAnimationFrame(step), 16);
        }
      };
      requestAnimationFrame(step);
    };
    coaster(d.yaw, d.pitch, d.vx, d.vy);
  }, [lang, onPoke, randomLine]);

  /** Reset the locked orientation back to front. */
  const resetView = useCallback(() => {
    window.clearTimeout(inertia.current);
    const from = orbitRef.current;
    const t0 = performance.now();
    const dur = 650;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const dy = Math.atan2(Math.sin(from.yaw), Math.cos(from.yaw));
      setOrbit({ yaw: from.yaw - dy * ease, pitch: from.pitch * (1 - ease) });
      if (p < 1) inertia.current = window.setTimeout(() => requestAnimationFrame(tick), 16);
      else setOrbit({ yaw: 0, pitch: 0 });
    };
    requestAnimationFrame(tick);
  }, []);

  return {
    stageRef,
    gaze,
    orbit,
    poked,
    pokeLine,
    spin: resetView,
    handlers: { onPointerMove, onPointerLeave, onPointerDown, onPointerUp },
  };
}
