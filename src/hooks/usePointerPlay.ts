import { useCallback, useRef, useState } from "react";
import { translate } from "../lib/i18n";
import type { Lang } from "../lib/types";

interface Props {
  lang: Lang;
  disabled?: boolean;
  onPoke?: () => void;
}

/** Pointer gaze + tap-to-talk. Works with both mouse and touch. */
export function usePointerPlay({ lang, disabled = false, onPoke }: Props) {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [poked, setPoked] = useState(false);
  const [pokeLine, setPokeLine] = useState("");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const tr = useCallback(
    (key: string) => translate(lang, key),
    [lang],
  );

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    setGaze({ x, y });
  }, [disabled]);

  const onPointerLeave = useCallback(() => {
    setGaze({ x: 0, y: 0 });
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Only react to taps on the stage, not on buttons inside
    if ((e.target as HTMLElement).closest("button")) return;
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const side = (e.clientX - r.left) / r.width;
    const line = side < 0.33
      ? tr("poke.left")
      : side > 0.67
        ? tr("poke.right")
        : tr("poke.center");
    setPokeLine(line);
    setPoked(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPoked(false), 900);
    onPoke?.();

    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(line);
        utter.lang = lang === "en" ? "en-US" : "vi-VN";
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      }
    } catch { /* speech is decorative on web */ }
  }, [disabled, lang, onPoke, tr]);

  return {
    stageRef,
    gaze,
    poked,
    pokeLine,
    handlers: { onPointerMove, onPointerLeave, onPointerDown },
  };
}
