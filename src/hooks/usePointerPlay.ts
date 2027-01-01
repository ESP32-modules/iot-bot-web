import { useCallback, useRef, useState } from "react";
import { translate } from "../lib/i18n";
import { speakText } from "../lib/speech";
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

  const tr = useCallback((key: string) => translate(lang, key), [lang]);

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
      d.pitch = Math.max(-0.55, Math.min(0.55, d.pitch + d.vy));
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
      const line = side < 0.33 ? tr("poke.left") : side > 0.67 ? tr("poke.right") : tr("poke.center");
      setPokeLine(line);
      setPoked(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setPoked(false), 900);
      onPoke?.();
      speakText(line, lang);
      return;
    }

    // Drag -> coast with inertia, then settle
    let yaw = d.yaw, pitch = d.pitch, vx = d.vx, vy = d.vy;
    const step = () => {
      vx *= 0.92;
      vy *= 0.92;
      yaw += vx;
      pitch = Math.max(-0.55, Math.min(0.55, pitch + vy));
      setOrbit({ yaw, pitch });
      if (Math.abs(vx) > 0.001 || Math.abs(vy) > 0.001) {
        inertia.current = window.setTimeout(step, 16);
      } else {
        // Snap gently back to front so the face is always ready
        const snap = () => {
          const cur = orbitRef.current;
          const norm = Math.atan2(Math.sin(cur.yaw), Math.cos(cur.yaw));
          const ny = norm * 0.82;
          const np = cur.pitch * 0.82;
          setOrbit({ yaw: ny, pitch: np });
          if (Math.abs(ny) > 0.005 || Math.abs(np) > 0.005) {
            inertia.current = window.setTimeout(snap, 16);
          }
        };
        snap();
      }
    };
    step();
  }, [lang, onPoke, tr]);

  const spin = useCallback(() => {
    window.clearTimeout(inertia.current);
    const start = orbitRef.current.yaw;
    const t0 = Date.now();
    const dur = 1100;
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      setOrbit({ yaw: start + Math.PI * 2 * ease, pitch: 0 });
      if (p < 1) inertia.current = window.setTimeout(tick, 16);
      else setOrbit({ yaw: 0, pitch: 0 });
    };
    tick();
  }, []);

  return {
    stageRef,
    gaze,
    orbit,
    poked,
    pokeLine,
    spin,
    handlers: { onPointerMove, onPointerLeave, onPointerDown, onPointerUp },
  };
}
