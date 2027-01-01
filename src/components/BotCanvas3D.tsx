import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Mood } from "../lib/types";

interface Props {
  mood: Mood;
  gazeX: number; // -1..1
  gazeY: number; // -1..1
  poked: boolean;
  reacting: boolean;
  orbitYaw: number;
  orbitPitch: number;
}

/** Rounded box silhouette via extruded rounded rectangle. */
function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function extruded(w: number, h: number, d: number, r: number, bevel = 0.05): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
    depth: d,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  g.center();
  return g;
}

const COLORS: Record<string, { bg: number; accent: number; warm: number; ink: number }> = {
  light: { bg: 0xffffff, accent: 0x1f78ff, warm: 0xff8fbe, ink: 0x151515 },
  dark: { bg: 0x101010, accent: 0x5ea2ff, warm: 0xff8fbe, ink: 0xf5f5f5 },
  blue: { bg: 0xeaf1fe, accent: 0x2563eb, warm: 0xff8fbe, ink: 0x102a52 },
  midnight: { bg: 0x070b16, accent: 0x6ea8ff, warm: 0xff8fbe, ink: 0xe8efff },
};

export function BotCanvas3D({ mood, gazeX, gazeY, poked, reacting, orbitYaw, orbitPitch }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<{
    setMood: (m: Mood) => void;
    setGaze: (x: number, y: number) => void;
    setPoke: (p: boolean) => void;
    setOrbit: (yaw: number, pitch: number) => void;
    setTheme: (name: string) => void;
  } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.35, 9.2);
    camera.lookAt(0, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);

    // Lighting — key from upper-left, cool rim from right, soft fill
    const hemi = new THREE.HemisphereLight(0xffffff, 0x303a5a, 1.35);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-3.5, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8db4ff, 1.4);
    rim.position.set(4.5, 2, -3);
    scene.add(rim);
    const warmFill = new THREE.PointLight(0xffa8ce, 1.1, 12);
    warmFill.position.set(-2, -1, 4);
    scene.add(warmFill);

    const root = new THREE.Group();
    scene.add(root);

    // Chassis — pink glossy rounded box with real depth (1.35 units)
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xffa6ca, roughness: 0.28, metalness: 0.05,
      clearcoat: 0.9, clearcoatRoughness: 0.18,
    });
    const shell = new THREE.Mesh(extruded(3.5, 2.9, 1.25, 0.62, 0.09), shellMat);
    shell.position.set(0, 0.35, 0);
    root.add(shell);

    // Cream front bezel surrounding the OLED face
    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff4f8, roughness: 0.35, clearcoat: 0.6,
    });
    const bezel = new THREE.Mesh(extruded(2.85, 2.0, 0.10, 0.38, 0.04), bezelMat);
    bezel.position.set(0, 0.42, 0.76);
    root.add(bezel);

    // Black glossy OLED face
    const screenMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0e18, roughness: 0.12, metalness: 0.15,
      clearcoat: 1, clearcoatRoughness: 0.08,
    });
    const screen = new THREE.Mesh(extruded(2.42, 1.62, 0.06, 0.28, 0.02), screenMat);
    screen.position.set(0, 0.42, 0.83);
    root.add(screen);

    // ---- Back side: real depth, sculpted rear panel + hardware details ----
    const backPlateMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd0e2, roughness: 0.34, metalness: 0.04,
      clearcoat: 0.7, clearcoatRoughness: 0.2,
    });
    // Slightly curved rear cover (sphere slice scaled to an oval dome)
    const backDome = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      backPlateMat,
    );
    backDome.scale.set(1.42, 1.05, 0.34);
    backDome.rotation.x = Math.PI / 2;
    backDome.position.set(0, 0.35, -0.68);
    root.add(backDome);

    // Recessed cream service panel on the back
    const backPanelMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff4f8, roughness: 0.42, metalness: 0.03, clearcoat: 0.4,
    });
    const backPanel = new THREE.Mesh(extruded(2.15, 1.52, 0.08, 0.3, 0.03), backPanelMat);
    backPanel.position.set(0, 0.35, -1.0);
    root.add(backPanel);

    // Ventilation slots (6 dark angled grooves)
    const ventMat = new THREE.MeshStandardMaterial({ color: 0x2a3346, roughness: 0.8, metalness: 0.2 });
    for (let i = 0; i < 6; i += 1) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.065, 0.05), ventMat);
      vent.position.set(0, 0.78 - i * 0.135, -1.06);
      root.add(vent);
    }

    // Battery hatch with recessed seam + small screw caps
    const hatch = new THREE.Mesh(
      extruded(1.12, 0.42, 0.05, 0.12, 0.02),
      new THREE.MeshPhysicalMaterial({ color: 0xffd9e8, roughness: 0.38, clearcoat: 0.5 }),
    );
    hatch.position.set(0, -0.12, -1.06);
    root.add(hatch);
    const screwMat = new THREE.MeshStandardMaterial({ color: 0x9aa8c0, metalness: 0.7, roughness: 0.35 });
    for (const sx of [-1, 1]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), screwMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(sx * 0.78, -0.12, -1.07);
      root.add(screw);
    }

    // USB-C charging port at lower back
    const port = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.12, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x151b2a, roughness: 0.6, metalness: 0.5 }),
    );
    port.position.set(0, -0.48, -1.06);
    root.add(port);
    const portInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.045, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x6b7893, metalness: 0.6, roughness: 0.4 }),
    );
    portInner.position.set(0, -0.48, -1.09);
    root.add(portInner);

    // Soft LED status strip on the back, follows mood color
    const backLedMat = new THREE.MeshStandardMaterial({
      color: 0x6ea8ff, emissive: 0x6ea8ff, emissiveIntensity: 1.1, roughness: 0.25,
    });
    const backLed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.055, 0.04), backLedMat);
    backLed.position.set(0, 1.31, -0.92);
    root.add(backLed);

    // Two small rear bumpers/side rails for silhouette depth
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(
        extruded(0.22, 1.15, 0.3, 0.1, 0.03),
        new THREE.MeshPhysicalMaterial({ color: 0xfff0f6, roughness: 0.3, clearcoat: 0.6 }),
      );
      rail.position.set(sx * 1.62, 0.3, -0.62);
      root.add(rail);
    }

    // Cat ears on top
    const earMat = new THREE.MeshPhysicalMaterial({
      color: 0xffa6ca, roughness: 0.3, clearcoat: 0.8,
    });
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 4), earMat);
      ear.position.set(sx * 1.12, 2.08, 0.05);
      ear.rotation.z = sx * -0.22;
      ear.rotation.y = Math.PI / 4;
      root.add(ear);
      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.42, 4),
        new THREE.MeshStandardMaterial({ color: 0xffd5e6, roughness: 0.5 }),
      );
      inner.position.set(sx * 1.12, 2.05, 0.24);
      inner.rotation.z = sx * -0.22;
      inner.rotation.y = Math.PI / 4;
      root.add(inner);
    }

    // Side "arms" / rails
    const sideMat = new THREE.MeshPhysicalMaterial({ color: 0xfff6fa, roughness: 0.28, clearcoat: 0.8 });
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(extruded(0.32, 1.5, 0.42, 0.15, 0.04), sideMat);
      arm.position.set(sx * 1.9, 0.36, 0.42);
      root.add(arm);
    }

    // Tank tracks — two wide rounded tread blocks with pink hub wheels
    const trackMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe5f2, roughness: 0.42, metalness: 0.18, clearcoat: 0.4,
    });
    const hubMat = new THREE.MeshPhysicalMaterial({
      color: 0xff8fbe, roughness: 0.24, metalness: 0.1, clearcoat: 0.9,
    });
    for (const sx of [-1, 1]) {
      const track = new THREE.Mesh(extruded(1.22, 1.05, 0.9, 0.28, 0.06), trackMat);
      track.position.set(sx * 1.17, -1.35, 0.28);
      root.add(track);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 28), hubMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(sx * 1.17, -1.35, 0.8);
      root.add(hub);
      const hubCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xfff4f8, roughness: 0.25 }),
      );
      hubCap.position.set(sx * 1.17, -1.35, 0.88);
      root.add(hubCap);
    }

    // Face: expressive eyes, brows, cheeks and mouth on the OLED plane (z = 0.88)
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xeaf3ff, emissive: 0x9fc4ff, emissiveIntensity: 0.9, roughness: 0.2,
    });
    const eyes: THREE.Mesh[] = [];
    const happyEyes: THREE.Mesh[] = [];
    const closedMat = new THREE.MeshStandardMaterial({
      color: 0xeaf3ff, emissive: 0x9fc4ff, emissiveIntensity: 0.9, roughness: 0.25,
    });
    for (const sx of [-1, 1]) {
      // Open eye (rounded rectangle)
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.04), eyeMat.clone());
      eye.position.set(sx * 0.56, 0.62, 0.88);
      root.add(eye);
      eyes.push(eye);

      // Smiling "^" eye — two angled bars forming a caret
      const arc = new THREE.Group();
      for (const side of [-1, 1]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.07, 0.04), closedMat);
        bar.rotation.z = side * 0.55;
        bar.position.set(side * 0.11, 0, 0);
        arc.add(bar);
      }
      arc.position.set(sx * 0.56, 0.64, 0.89);
      arc.visible = false;
      root.add(arc);
      happyEyes.push(arc as unknown as THREE.Mesh);
    }
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupils: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), pupilMat);
      p.position.set(sx * 0.56 - 0.09, 0.76, 0.91);
      root.add(p);
      pupils.push(p);
    }
    const browMat = new THREE.MeshStandardMaterial({
      color: 0xffa6ca, emissive: 0xff8fbe, emissiveIntensity: 0.55, roughness: 0.4,
    });
    const brows: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.03), browMat);
      brow.position.set(sx * 0.56, 1.02, 0.89);
      root.add(brow);
      brows.push(brow);
    }
    const cheekMat = new THREE.MeshStandardMaterial({
      color: 0xff9ec4, emissive: 0xff6da8, emissiveIntensity: 0.35, roughness: 0.6,
    });
    const cheeks: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), cheekMat);
      cheek.scale.set(1.5, 0.6, 0.4);
      cheek.position.set(sx * 0.85, 0.25, 0.88);
      root.add(cheek);
      cheeks.push(cheek);
    }
    const mouthMat = new THREE.MeshStandardMaterial({
      color: 0xff9ec4, emissive: 0xff6da8, emissiveIntensity: 0.5, roughness: 0.4,
    });
    // Happy smile (arc)
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 24, Math.PI), mouthMat);
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, 0.24, 0.89);
    root.add(mouth);
    // Talking "O" mouth
    const mouthO = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.035, 10, 24), mouthMat);
    mouthO.position.set(0, 0.25, 0.89);
    mouthO.visible = false;
    root.add(mouthO);
    // Tiny flat mouth (thinking / listening / sleepy)
    const mouthFlat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.03), mouthMat);
    mouthFlat.position.set(0, 0.25, 0.89);
    mouthFlat.visible = false;
    root.add(mouthFlat);

    // Ears reference for idle twitch
    const ears: THREE.Mesh[] = [];
    root.children.forEach((c) => {
      if (c instanceof THREE.Mesh && c.geometry instanceof THREE.ConeGeometry) ears.push(c);
    });

    // Ground shadow — soft radial blob right under the tracks (no visible plane edge)
    const shCanvas = document.createElement("canvas");
    shCanvas.width = shCanvas.height = 128;
    const ctx = shCanvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
    grad.addColorStop(0, "rgba(0,0,0,0.34)");
    grad.addColorStop(0.65, "rgba(0,0,0,0.12)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.75),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shCanvas), transparent: true,
        depthWrite: false, depthTest: false, opacity: 0.9,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -1.90, 0.28);
    shadow.renderOrder = -1;
    root.add(shadow);

    const state = {
      mood: "offline" as Mood,
      gazeX: 0, gazeY: 0,
      poke: 0, react: 0,
      orbitYaw: 0, orbitPitch: 0,
      yaw: 0, pitch: 0,
      theme: "midnight",
      accentCurrent: 0x6ea8ff,
    };

    apiRef.current = {
      setMood: (m) => { state.mood = m; },
      setGaze: (x, y) => { state.gazeX = x; state.gazeY = y; },
      setPoke: (p) => { if (p) state.poke = 1; },
      setOrbit: (yaw, pitch) => { state.orbitYaw = yaw; state.orbitPitch = pitch; },
      setTheme: (name) => {
        state.theme = name;
        const c = COLORS[name] || COLORS.midnight;
        shellMat.color.setHex(c.warm);
        earMat.color.setHex(c.warm);
        bezelMat.color.setHex(0xfff4f8);
        rim.color.setHex(c.accent);
        state.accentCurrent = c.accent;
      },
    };

    const resize = () => {
      const w = mount.clientWidth || 360;
      const h = mount.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    let last = performance.now();
    const clock = new THREE.Clock();
    const smooth = (cur: number, target: number, rate: number, dt: number) =>
      cur + (target - cur) * (1 - Math.exp(-rate * dt));
    const tmpColor = new THREE.Color();
    const MOOD_EXPRESSION: Record<Mood, { eyes: "open" | "happy" | "sleep" | "think"; mouth: "smile" | "o" | "flat" }> = {
      idle:     { eyes: "open",  mouth: "smile" },
      happy:    { eyes: "happy", mouth: "smile" },
      full:     { eyes: "happy", mouth: "smile" },
      low:      { eyes: "think", mouth: "flat" },
      empty:    { eyes: "sleep", mouth: "flat" },
      charging: { eyes: "happy", mouth: "smile" },
      think:    { eyes: "think", mouth: "flat" },
      listen:   { eyes: "open",  mouth: "o" },
      speak:    { eyes: "open",  mouth: "o" },
      schedule: { eyes: "happy", mouth: "smile" },
      update:   { eyes: "think", mouth: "o" },
      sleep:    { eyes: "sleep", mouth: "flat" },
      offline:  { eyes: "open",  mouth: "smile" },
    };
    // Autonomous "living" micro-motion targets refreshed every few seconds
    let nextAutonomy = 1.5;
    let autoHeadY = 0, autoHeadZ = 0, autoGazeX = 0, autoGazeY = 0, autoBounce = 0;
    let doubleBlinkAt = -1;

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const t = clock.getElapsedTime();
      state.poke *= Math.exp(-5.5 * dt);

      // Autonomous personality: occasional curious tilt, glance, shrug and double-blink
      if (t >= nextAutonomy) {
        nextAutonomy = t + 1.8 + Math.random() * 2.8;
        autoHeadY = (Math.random() - 0.5) * 0.14;
        autoHeadZ = (Math.random() - 0.5) * 0.09;
        autoGazeX = (Math.random() - 0.5) * 0.42;
        autoGazeY = (Math.random() - 0.5) * 0.25;
        autoBounce = Math.random() < 0.35 ? 0.08 : 0;
        if (Math.random() < 0.28) doubleBlinkAt = t + 0.35;
      }
      const idleFactor = state.mood === "sleep" || state.mood === "empty" ? 0.2 : 1;
      const breathe = Math.sin(t * 1.6) * 0.035;

      const targetY = state.orbitYaw + (state.gazeX * 0.16 + autoGazeX * 0.14 * idleFactor);
      const targetX = state.orbitPitch - state.gazeY * 0.08 + autoHeadY * idleFactor;
      root.rotation.y = smooth(root.rotation.y, targetY, 9, dt);
      root.rotation.x = smooth(root.rotation.x, targetX, 9, dt);
      root.rotation.z = smooth(root.rotation.z, autoHeadZ * idleFactor + Math.sin(t * 0.9) * 0.015, 8, dt);
      root.position.y = smooth(root.position.y, breathe + state.poke * 0.11 + autoBounce * idleFactor, 10, dt);
      const s = smooth(root.scale.x, 1 + state.poke * 0.05 + autoBounce * 0.12 * idleFactor, 12, dt);
      root.scale.set(s, s, s);

      // Ear twitch when poked or during idle curiosity
      ears.forEach((ear, i) => {
        const baseZ = (i === 0 ? 0.22 : -0.22);
        ear.rotation.z = smooth(ear.rotation.z, baseZ + Math.sin(t * 1.3 + i * 2) * 0.03 * idleFactor + state.poke * 0.12, 10, dt);
      });

      const expr = MOOD_EXPRESSION[state.mood] ?? MOOD_EXPRESSION.idle;
      const happy = expr.eyes === "happy" || state.poke > 0.25;
      const sleeping = expr.eyes === "sleep" || state.mood === "sleep";
      const thinking = expr.eyes === "think" || state.mood === "think" || state.mood === "low";
      for (const h of happyEyes) h.visible = happy && !sleeping;

      // Blink curve: smooth periodic blink + occasional double-blink
      const blinkPhase = (t + 1.7) % 4.6;
      let blink = blinkPhase < 0.16 ? 1 - 0.9 * Math.sin((blinkPhase / 0.16) * Math.PI) : 1;
      if (doubleBlinkAt > 0 && t >= doubleBlinkAt && t < doubleBlinkAt + 0.3) {
        blink = Math.min(blink, 1 - 0.88 * Math.sin(((t - doubleBlinkAt) / 0.3) * Math.PI));
      }
      if (sleeping) blink = 0.08;
      const eyeH = sleeping ? 0.08 : thinking ? 0.34 : state.mood === "listen" ? 0.54 : 0.48;
      const targetEyeScale = (eyeH * blink) / 0.48;
      for (const eye of eyes) {
        eye.visible = !happy && !sleeping;
        eye.scale.y = smooth(eye.scale.y, targetEyeScale, 18, dt);
        const eMat = eye.material as THREE.MeshStandardMaterial;
        eMat.emissiveIntensity = smooth(
          eMat.emissiveIntensity,
          state.mood === "listen" || state.mood === "speak" ? 1.3 : 0.85,
          8, dt,
        );
        const targetColor = (state.mood === "full" || state.mood === "charging") ? 0x7cf5b3 : 0xeaf3ff;
        eMat.color.lerp(tmpColor.setHex(targetColor), 1 - Math.exp(-8 * dt));
      }
      // Brows lift when happy/speaking, tilt inward when thinking
      brows.forEach((b, i) => {
        const sx = i === 0 ? -1 : 1;
        b.position.y = smooth(b.position.y, happy ? 1.09 : thinking ? 0.96 : sleeping ? 0.94 : 1.02, 10, dt);
        b.rotation.z = smooth(b.rotation.z, thinking ? -sx * 0.28 : happy ? sx * 0.1 : 0, 10, dt);
      });
      for (const p of pupils) {
        const baseX = (p.userData.baseX ??= p.position.x) as number;
        p.visible = !happy && !sleeping;
        p.position.x = smooth(p.position.x, baseX + (state.gazeX * 0.12 + autoGazeX * 0.08 * idleFactor), 12, dt);
        p.position.y = smooth(p.position.y, 0.76 - state.gazeY * 0.05 - autoGazeY * 0.04 * idleFactor, 12, dt);
      }

      // Mouth variants
      mouth.visible = expr.mouth === "smile" || (state.poke > 0.25 && expr.mouth !== "o");
      mouthO.visible = expr.mouth === "o";
      mouthFlat.visible = expr.mouth === "flat";
      const talking = state.mood === "speak" ? 0.8 + Math.sin(t * 11) * 0.25 : state.mood === "listen" ? 0.9 : 0.6;
      if (mouthO.visible) {
        const os = 0.9 + talking * 0.55;
        mouthO.scale.set(smooth(mouthO.scale.x, os, 14, dt), smooth(mouthO.scale.y, os, 14, dt), 1);
      }
      mouthMat.emissiveIntensity = smooth(mouthMat.emissiveIntensity, expr.mouth === "o" ? 0.9 : 0.45, 8, dt);
      for (const c of cheeks) c.visible = happy || state.mood === "full" || state.mood === "offline" || state.poke > 0.1;
      const ledHex = state.mood === "full" || state.mood === "charging" ? 0x5ee0a4
        : state.mood === "low" || state.mood === "empty" ? 0xff9f43
        : state.mood === "listen" || state.mood === "speak" ? 0xff8fbe
        : state.accentCurrent;
      backLedMat.color.lerp(tmpColor.setHex(ledHex), 1 - Math.exp(-6 * dt));
      backLedMat.emissive.copy(backLedMat.color);
      backLedMat.emissiveIntensity = 0.85 + Math.sin(t * 2.2) * 0.2;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      apiRef.current = null;
    };
  }, []);

  useEffect(() => { apiRef.current?.setMood(mood); }, [mood]);
  useEffect(() => { apiRef.current?.setGaze(gazeX, gazeY); }, [gazeX, gazeY]);
  useEffect(() => { apiRef.current?.setPoke(poked); }, [poked, reacting]);
  useEffect(() => { apiRef.current?.setOrbit(orbitYaw, orbitPitch); }, [orbitYaw, orbitPitch]);
  useEffect(() => {
    const name = document.documentElement.dataset.theme || "midnight";
    apiRef.current?.setTheme(name);
  }, []);

  return <div className="bot-canvas-3d" ref={mountRef} aria-hidden="true" />;
}
