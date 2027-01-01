import { useEffect } from "react";

/** Keeps the fixed app shell locked to the visible viewport on mobile browsers. */
export function useStableViewport(): void {
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const vv = window.visualViewport;
      const h = vv ? vv.height : window.innerHeight;
      root.style.setProperty("--app-height", `${Math.round(h)}px`);
      if (vv) root.style.setProperty("--app-offset-top", `${Math.round(vv.offsetTop)}px`);
    };
    apply();
    window.addEventListener("resize", apply, { passive: true });
    window.addEventListener("orientationchange", apply, { passive: true });
    window.visualViewport?.addEventListener("resize", apply, { passive: true });
    window.visualViewport?.addEventListener("scroll", apply, { passive: true });
    return () => {
      window.removeEventListener("resize", apply);
      window.removeEventListener("orientationchange", apply);
      window.visualViewport?.removeEventListener("resize", apply);
      window.visualViewport?.removeEventListener("scroll", apply);
    };
  }, []);
}
