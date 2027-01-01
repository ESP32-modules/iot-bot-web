import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Mood } from "../lib/types";

interface Props {
  mood: Mood;
  gazeX: number; // -1..1
  gazeY: number; // -1..1
  poked: boolean;
  reacting: boolean;
  talking?: boolean;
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

export function BotCanvas3D({ mood, gazeX, gazeY, poked, reacting, talking = false, orbitYaw, orbitPitch }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<{
    setMood: (m: Mood) => void;
    setTalking: (v: boolean) => void;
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

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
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

    // Actor carries locomotion (walk left/right, stand up / sit down) while
    // root keeps the user's orbit/gaze rotation untouched.
    const actor = new THREE.Group();
    scene.add(actor);
    const root = new THREE.Group();
    actor.add(root);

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
    const legGroups: THREE.Group[] = [];
    const legHubs: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(sx * 1.17, -1.35, 0.28);
      const track = new THREE.Mesh(extruded(1.22, 1.05, 0.9, 0.28, 0.06), trackMat);
      leg.add(track);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 28), hubMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(0, 0, 0.52);
      leg.add(hub);
      const hubCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xfff4f8, roughness: 0.25 }),
      );
      hubCap.position.set(0, 0, 0.60);
      leg.add(hubCap);
      root.add(leg);
      legGroups.push(leg);
      legHubs.push(hub);
    }

    // Face: glossy anime-style eyes with sparkle highlights, soft brows, cheeks and mouth
    const eyes: THREE.Group[] = [];
    const eyeWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f9ff, emissive: 0x9fc4ff, emissiveIntensity: 0.6,
      roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06,
    });
    const irisMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b2b4a, emissive: 0x35588f, emissiveIntensity: 0.45,
      roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04,
    });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const sx of [-1, 1]) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(sx * 0.56, 0.62, 0.88);

      // Rounded oval sclera (flattened sphere, not a box)
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 18), eyeWhiteMat.clone());
      sclera.scale.set(0.92, 1.04, 0.16);
      eyeGroup.add(sclera);

      // Dark glossy iris/pupil with a subtle highlight
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 16), irisMat.clone());
      iris.scale.set(0.95, 1.0, 0.14);
      iris.position.set(-sx * 0.02, -0.01, 0.045);
      eyeGroup.add(iris);

      // Big sparkle (upper-left) + tiny sparkle (lower-right)
      const glintBig = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), glintMat);
      glintBig.scale.set(1, 1, 0.3);
      glintBig.position.set(-0.065, 0.062, 0.072);
      eyeGroup.add(glintBig);
      const glintSmall = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), glintMat);
      glintSmall.scale.set(1, 1, 0.3);
      glintSmall.position.set(0.06, -0.055, 0.072);
      eyeGroup.add(glintSmall);

      root.add(eyeGroup);
      eyes.push(eyeGroup);
    }

    // Closed eyes for sleep only — soft curved lids
    const sleepEyes: THREE.Mesh[] = [];
    const closedMat = new THREE.MeshStandardMaterial({
      color: 0xeaf3ff, emissive: 0x9fc4ff, emissiveIntensity: 0.75, roughness: 0.25,
    });
    for (const sx of [-1, 1]) {
      const lid = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.032, 8, 16, Math.PI),
        closedMat,
      );
      lid.rotation.z = Math.PI;
      lid.position.set(sx * 0.56, 0.68, 0.89);
      lid.visible = false;
      root.add(lid);
      sleepEyes.push(lid);
    }

    // Soft rounded brow arcs instead of straight bars
    const browMat = new THREE.MeshStandardMaterial({
      color: 0xffb8d6, emissive: 0xff8fbe, emissiveIntensity: 0.5, roughness: 0.4,
    });
    const brows: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 16, Math.PI * 0.78), browMat);
      brow.rotation.z = Math.PI * 0.11;
      brow.position.set(sx * 0.56, 1.03, 0.89);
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
    // Talking mouth — soft open smile (smile arc + subtle lower lip), never a round "O"
    const mouthTalk = new THREE.Group();
    const talkArc = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 10, 24, Math.PI), mouthMat);
    talkArc.rotation.z = Math.PI;
    mouthTalk.add(talkArc);
    const talkFill = new THREE.Mesh(
      new THREE.CircleGeometry(0.13, 20, Math.PI, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xff6da8, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    );
    talkFill.position.y = -0.01;
    mouthTalk.add(talkFill);
    mouthTalk.position.set(0, 0.28, 0.89);
    mouthTalk.visible = false;
    root.add(mouthTalk);
    // Pouting mouth for angry mood — inverted small arc + tiny lower lip
    const mouthPout = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 20, Math.PI), mouthMat);
    mouthPout.position.set(0, 0.20, 0.89);
    mouthPout.visible = false;
    root.add(mouthPout);
    // Tiny flat mouth (thinking / listening / sleepy)
    const mouthFlat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.03), mouthMat);
    mouthFlat.position.set(0, 0.25, 0.89);
    mouthFlat.visible = false;
    root.add(mouthFlat);

    // ---- Mood effects (3D, no emoji) ----
    // Floating hearts for happy / full / charging
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xff7eb6, emissive: 0xff5da3, emissiveIntensity: 0.9, roughness: 0.35,
    });
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.10);
    heartShape.bezierCurveTo(-0.16, 0.24, -0.28, 0.04, 0, -0.14);
    heartShape.bezierCurveTo(0.28, 0.04, 0.16, 0.24, 0, 0.10);
    const heartGeo = new THREE.ShapeGeometry(heartShape, 10);
    const hearts: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i += 1) {
      const h = new THREE.Mesh(heartGeo, sparkMat);
      h.position.set(-0.9 + i * 0.9, 1.25 + (i % 2) * 0.2, 1.05);
      h.visible = false;
      root.add(h);
      hearts.push(h);
    }
    // "Zzz" bars for sleep — three small bars ascending, staggered
    const zzzMat = new THREE.MeshStandardMaterial({
      color: 0x9fc4ff, emissive: 0x7aa8ff, emissiveIntensity: 0.85, roughness: 0.3,
    });
    const zzz: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i += 1) {
      const g = new THREE.Group();
      const size = 0.16 + i * 0.06;
      const bar1 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.035, 0.02), zzzMat);
      const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, size, 0.02), zzzMat);
      const bar3 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.035, 0.02), zzzMat);
      bar1.position.set(0, size / 2, 0);
      bar2.rotation.z = Math.PI / 4;
      bar3.position.set(0, -size / 2, 0);
      g.add(bar1, bar2, bar3);
      g.position.set(1.1 + i * 0.28, 1.2 + i * 0.25, 1.05);
      g.visible = false;
      root.add(g);
      zzz.push(g as unknown as THREE.Mesh);
    }
    // Thinking dots above head
    const thinkMat = new THREE.MeshStandardMaterial({
      color: 0xffd6a8, emissive: 0xffb36b, emissiveIntensity: 0.85, roughness: 0.3,
    });
    const thinkDots: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i += 1) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06 + i * 0.022, 12, 10), thinkMat);
      dot.position.set(0.9 + i * 0.22, 1.55, 1.0);
      dot.visible = false;
      root.add(dot);
      thinkDots.push(dot);
    }
    // Sound rings while speaking / listening
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff9ec4, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false,
    });
    const soundRings: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.10, 0.13, 24), ringMat.clone());
      ring.position.set(sx * 1.35, 0.55, 0.95);
      ring.visible = false;
      root.add(ring);
      soundRings.push(ring);
    }

    // Charging: slim rounded energy bar that fills in a loop + tiny ascending sparks
    const chargeGroup = new THREE.Group();
    const chargeTrack = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 1.35, 4, 12),
      new THREE.MeshBasicMaterial({ color: 0x35507a, transparent: true, opacity: 0.55 }),
    );
    chargeTrack.rotation.z = Math.PI / 2;
    chargeGroup.add(chargeTrack);
    const chargeFill = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.62, 4, 12),
      new THREE.MeshStandardMaterial({ color: 0x8ef2c0, emissive: 0x4ade9a, emissiveIntensity: 1.1, roughness: 0.25 }),
    );
    chargeFill.rotation.z = Math.PI / 2;
    chargeGroup.add(chargeFill);
    chargeGroup.position.set(0, -1.78, 0.92);
    chargeGroup.visible = false;
    root.add(chargeGroup);

    const chargeSparks: THREE.Mesh[] = [];
    const chargeSparkMat = new THREE.MeshStandardMaterial({
      color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 1.0, roughness: 0.3, transparent: true,
    });
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), chargeSparkMat);
      sp.visible = false;
      root.add(sp);
      chargeSparks.push(sp);
    }

    // Exhausted: tiny sweat drop + droopy spark dimming
    const sweatMat = new THREE.MeshStandardMaterial({
      color: 0xa8d4ff, emissive: 0x6ea8ff, emissiveIntensity: 0.8, roughness: 0.2, transparent: true,
    });
    const sweat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), sweatMat);
    sweat.scale.set(0.7, 1.3, 0.6);
    sweat.position.set(1.22, 1.05, 0.95);
    sweat.visible = false;
    root.add(sweat);

    // Angry puff clouds — two small round puffs rising beside the head
    const puffMat = new THREE.MeshStandardMaterial({
      color: 0xffb3b3, emissive: 0xff6b6b, emissiveIntensity: 0.7, roughness: 0.4, transparent: true,
    });
    const puffs: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), puffMat);
      puff.position.set(sx * 1.35, 1.35, 1.0);
      puff.visible = false;
      root.add(puff);
      puffs.push(puff);
    }

    // Ears reference for idle twitch
    const ears: THREE.Mesh[] = [];
    root.children.forEach((c) => {
      if (c instanceof THREE.Mesh && c.geometry instanceof THREE.ConeGeometry) ears.push(c);
    });

    const state = {
      mood: "offline" as Mood,
      talking: false,
      gazeX: 0, gazeY: 0,
      poke: 0, react: 0,
      orbitYaw: 0, orbitPitch: 0,
      yaw: 0, pitch: 0,
      theme: "midnight",
      accentCurrent: 0x6ea8ff,
    };

    apiRef.current = {
      setMood: (m) => { state.mood = m; },
      setTalking: (v: boolean) => { state.talking = v; },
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
    const MOOD_EXPRESSION: Record<Mood, { eyes: "open" | "happy" | "sleep" | "think" | "angry" | "exhausted" | "cuddle"; mouth: "smile" | "o" | "flat" | "pout" }> = {
      idle:     { eyes: "open",  mouth: "smile" },
      happy:    { eyes: "happy", mouth: "smile" },
      full:     { eyes: "happy", mouth: "smile" },
      low:      { eyes: "think", mouth: "flat" },
      empty:    { eyes: "sleep", mouth: "flat" },
      charging: { eyes: "cuddle", mouth: "smile" },
      think:    { eyes: "think", mouth: "flat" },
      listen:   { eyes: "open",  mouth: "o" },
      speak:    { eyes: "open",  mouth: "o" },
      schedule: { eyes: "happy", mouth: "smile" },
      update:   { eyes: "think", mouth: "o" },
      sleep:    { eyes: "sleep", mouth: "flat" },
      angry:    { eyes: "angry", mouth: "pout" },
      pout:     { eyes: "think", mouth: "pout" },
      cuddle:   { eyes: "cuddle", mouth: "smile" },
      exhausted:{ eyes: "exhausted", mouth: "flat" },
      offline:  { eyes: "open",  mouth: "smile" },
    };
    // Autonomous "living" micro-motion targets refreshed every few seconds
    let nextAutonomy = 1.5;
    let autoHeadY = 0, autoHeadZ = 0, autoGazeX = 0, autoGazeY = 0, autoBounce = 0;
    let doubleBlinkAt = -1;

    // Game-like companion locomotion: patrol left/right, stand up & sit down.
    let patrolDir = 1;
    let patrolTarget = 0.9;
    let patrolPhase: "stand" | "walk" | "sit" = "stand";
    let nextPatrol = 2.2;
    let gait = 0;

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
      const isExhausted = state.mood === "exhausted";
      const isCharging = state.mood === "charging";
      const idleFactor = state.mood === "sleep" || state.mood === "empty" ? 0.2 : isCharging ? 0.15 : isExhausted ? 0.35 : 1;
      const isJoy = state.mood === "happy" || state.mood === "cuddle" || state.poke > 0.35;
      // Autonomous leg motion: gentle alternating step in place, livelier when
      // happy/talking, resting when asleep / tired / recharging.
      const restingLegs = state.mood === "sleep" || state.mood === "empty"
        || isCharging || isExhausted || state.mood === "cuddle";
      const legLiveliness = restingLegs ? 0
        : state.mood === "happy" || state.mood === "full" || state.mood === "angry" || state.talking
          ? 1.0 : 0.55;
      const legSpeed = state.mood === "angry" ? 6.5 : state.talking ? 4.8 : 3.2;


      const breathe = Math.sin(t * (isCharging ? 1.0 : isExhausted ? 0.85 : 1.6)) * (isCharging ? 0.028 : isExhausted ? 0.055 : 0.035);

      // Patrol state machine: stand → walk → sit/bob → walk back → stand …
      const canMove = !restingLegs && idleFactor > 0.3;
      if (canMove && t >= nextPatrol) {
        if (patrolPhase === "stand") {
          patrolPhase = "walk";
          patrolDir = patrolTarget > 0 ? -1 : 1;
          patrolTarget = patrolDir * (0.7 + Math.random() * 0.75);
          nextPatrol = t + 2.6 + Math.random() * 1.8;
        } else if (patrolPhase === "walk") {
          patrolPhase = Math.random() < 0.55 ? "sit" : "stand";
          nextPatrol = t + 1.1 + Math.random() * 1.4;
        } else {
          patrolPhase = "walk";
          patrolDir = patrolTarget > 0 ? -1 : 1;
          patrolTarget = patrolDir * (0.55 + Math.random() * 0.9);
          nextPatrol = t + 2.4 + Math.random() * 1.6;
        }
      }
      if (!canMove) {
        patrolPhase = "sit";
        patrolTarget = 0;
        nextPatrol = t + 1.5;
      }

      const dx = patrolTarget - actor.position.x;
      const walking = canMove && patrolPhase === "walk" && Math.abs(dx) > 0.06;
      if (walking) {
        actor.position.x = smooth(actor.position.x, patrolTarget, 2.6, dt);
        gait += dt * (state.mood === "angry" ? 10 : 8.2);
      } else {
        gait += dt * 1.5;
      }
      // Sitting lowers the whole bot; a little spring on stand-up & poke.
      const sitAmount = patrolPhase === "sit" && canMove ? 0.28 : restingLegs ? 0.42 : 0;
      const stepBob = walking ? Math.abs(Math.sin(gait)) * 0.13 : 0;
      const joyHop = isJoy ? Math.abs(Math.sin(t * 5.2)) * 0.12 : 0;
      actor.position.y = smooth(actor.position.y, -sitAmount + stepBob + joyHop, 9, dt);

      legGroups.forEach((leg, i) => {
        const phase = (walking ? gait : t * legSpeed * 0.6) + i * Math.PI;
        const amp = walking ? 0.34 : 0.16 * legLiveliness;
        const step = Math.sin(phase) * amp + state.poke * (i === 0 ? 0.12 : -0.12);
        leg.position.y = smooth(leg.position.y, -1.35 + Math.max(0, step) * 0.55, 12, dt);
        leg.rotation.x = smooth(leg.rotation.x, Math.cos(phase) * 0.13 * legLiveliness, 10, dt);
        leg.rotation.z = smooth(leg.rotation.z, Math.sin(phase) * 0.045 * legLiveliness, 10, dt);
        // Spin the hub around its own axle (local Y before the X tilt).
        // Spin the hub around its own axle (local Y before the X tilt).
        legHubs[i].rotation.order = "YXZ";
        legHubs[i].rotation.y = smooth(legHubs[i].rotation.y, walking ? gait * 1.6 : t * (restingLegs ? 0.08 : 1.2) * legLiveliness, 8, dt);
      });

      // Turn toward walking direction, blended with user's orbit.
      const walkYaw = walking ? patrolDir * 0.42 : 0;
      const walkLean = walking ? -patrolDir * 0.08 : 0;

      const targetY = state.orbitYaw + walkYaw + (state.gazeX * 0.16 + autoGazeX * 0.14 * idleFactor);
      const targetX = state.orbitPitch - state.gazeY * 0.08 + autoHeadY * idleFactor;
      root.rotation.y = smooth(root.rotation.y, targetY, 9, dt);
      root.rotation.x = smooth(root.rotation.x, targetX + (patrolPhase === "sit" ? 0.1 : 0), 9, dt);
      root.rotation.z = smooth(root.rotation.z, (state.mood === "cuddle" ? 0.12 : autoHeadZ * idleFactor) + walkLean + Math.sin(t * 0.9) * 0.015, 8, dt);
      root.position.y = smooth(root.position.y, breathe + state.poke * 0.11 + autoBounce * idleFactor, 10, dt);
      const s = smooth(root.scale.x, 1 + state.poke * 0.05 + autoBounce * 0.12 * idleFactor, 12, dt);
      root.scale.set(s, s, s);

      // Ear twitch when poked or during idle curiosity
      ears.forEach((ear, i) => {
        const baseZ = (i === 0 ? 0.22 : -0.22);
        ear.rotation.z = smooth(ear.rotation.z, baseZ + Math.sin(t * 1.3 + i * 2) * 0.03 * idleFactor + state.poke * 0.12, 10, dt);
      });

      const expr = MOOD_EXPRESSION[state.mood] ?? MOOD_EXPRESSION.idle;
      const sleeping = expr.eyes === "sleep";
      // Happy expression keeps eyes OPEN; only a brief playful squint on poke
      const happy = expr.eyes === "happy";
      const squint = state.poke > 0.45 && !sleeping && expr.eyes !== "think";
      const thinking = expr.eyes === "think";
      const angry = expr.eyes === "angry";
      const cuddle = expr.eyes === "cuddle";
      const pout = state.mood === "pout";
      const exhausted = expr.eyes === "exhausted";

      for (const lid of sleepEyes) lid.visible = sleeping || cuddle;

      // Blink curve: short natural blinks, never stuck closed
      const blinkPhase = (t + 1.7) % 4.2;
      let blink = blinkPhase < 0.14 ? 1 - 0.92 * Math.sin((blinkPhase / 0.14) * Math.PI) : 1;
      if (doubleBlinkAt > 0 && t >= doubleBlinkAt && t < doubleBlinkAt + 0.28) {
        blink = Math.min(blink, 1 - 0.9 * Math.sin(((t - doubleBlinkAt) / 0.28) * Math.PI));
      }
      // Sleepy slow blink, otherwise always open
      if (sleeping) blink = 0.96 - 0.06 * Math.sin(t * 1.1);
      if (squint) blink *= 0.28;
      const eyeH = sleeping ? 0.48 : exhausted ? 0.30 : angry ? 0.42 : thinking ? 0.36 : state.mood === "listen" ? 0.54 : happy ? 0.52 : 0.48;
      const targetEyeScale = (eyeH * blink) / 0.48;
      for (const eye of eyes) {
        eye.visible = !sleeping;
        eye.scale.y = smooth(eye.scale.y, targetEyeScale, 20, dt);
        const sclera = eye.children[0] as THREE.Mesh;
        const eMat = sclera.material as THREE.MeshPhysicalMaterial;
        eMat.emissiveIntensity = smooth(
          eMat.emissiveIntensity,
          exhausted ? 0.18 : state.mood === "listen" || state.mood === "speak" ? 0.9 : happy ? 0.8 : 0.55,
          8, dt,
        );
        const targetColor = (state.mood === "full" || state.mood === "charging") ? 0xdcffec : 0xf4f9ff;
        eMat.color.lerp(tmpColor.setHex(targetColor), 1 - Math.exp(-8 * dt));
        // Move iris + sparkles gently with gaze
        for (let i = 1; i <= 3; i += 1) {
          const part = eye.children[i];
          const base = (part.userData.baseX ??= part.position.x) as number;
          part.position.x = smooth(part.position.x, base + (state.gazeX * 0.045 + autoGazeX * 0.03 * idleFactor), 10, dt);
          part.position.y = smooth(part.position.y, (part.userData.baseY ??= part.position.y) - (state.gazeY * 0.03 + autoGazeY * 0.02 * idleFactor), 10, dt);
        }
      }
      // Brows: cheerful lift when happy, curious tilt when thinking, relaxed when asleep
      brows.forEach((b, i) => {
        const sx = i === 0 ? -1 : 1;
        b.position.y = smooth(b.position.y, angry ? 0.93 : pout ? 0.92 : exhausted ? 0.90 : cuddle ? 1.12 : isJoy ? 1.10 : thinking ? 0.96 : sleeping ? 0.94 : 1.02, 10, dt);
        b.rotation.z = smooth(b.rotation.z, Math.PI * 0.11 + (angry ? sx * 0.42 : pout ? -sx * 0.18 : exhausted ? -sx * 0.28 : thinking ? -sx * 0.22 : isJoy ? sx * 0.12 : 0), 10, dt);
      });
      // Mouth variants
      const isTalking = state.talking || expr.mouth === "o";
      mouth.visible = expr.mouth === "smile" && !state.talking;
      mouthTalk.visible = isTalking;
      mouthFlat.visible = expr.mouth === "flat" && !state.talking;
      mouthPout.visible = expr.mouth === "pout" && !state.talking;
      if (mouthTalk.visible) {
        // Natural syllable rhythm: ~2.4 gentle flaps/s with clear open-close range.
        const flap = 0.5 + 0.5 * Math.sin(t * 7.2) * (0.7 + 0.3 * Math.sin(t * 2.3));
        const targetY = 0.72 + flap * 0.78;
        mouthTalk.scale.set(
          smooth(mouthTalk.scale.x, 1 + flap * 0.06, 9, dt),
          smooth(mouthTalk.scale.y, targetY, 10, dt),
          1,
        );
      }
      if (mouth.visible) {
        mouth.scale.set(smooth(mouth.scale.x, isJoy ? 1.22 : 1, 10, dt),
                        smooth(mouth.scale.y, isJoy ? 1.15 : 1, 10, dt), 1);
      }
      mouthMat.emissiveIntensity = smooth(mouthMat.emissiveIntensity, exhausted ? 0.12 : expr.mouth === "o" ? 0.9 : isJoy ? 0.75 : 0.45, 8, dt);
      for (const c of cheeks) c.visible = isJoy || angry || pout || state.mood === "full" || state.mood === "offline" || state.poke > 0.1;
      for (const c of cheeks) {
        (c.material as THREE.MeshStandardMaterial).color.lerp(
          tmpColor.setHex(angry ? 0xff6b7a : 0xff9ec4), 1 - Math.exp(-10 * dt),
        );
      }
      chargeGroup.visible = isCharging;
      if (isCharging) {
        const phase = (t * 0.45) % 1;
        chargeFill.scale.x = 0.15 + phase * 0.85;
        chargeFill.position.x = -0.62 + phase * 0.62;
        (chargeFill.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7 + 0.6 * Math.sin(t * 5);
      }
      chargeSparks.forEach((sp, i) => {
        sp.visible = isCharging;
        if (!sp.visible) return;
        const phase = (t * 0.65 + i * 0.25) % 1;
        const sx = i % 2 === 0 ? -1 : 1;
        sp.position.set(sx * (1.1 + Math.sin(t * 2 + i) * 0.12), 0.6 + phase * 1.45, 1.0);
        sp.rotation.y = t * 2.2 + i;
        sp.scale.setScalar(0.5 + Math.sin(phase * Math.PI) * 0.7);
        chargeSparkMat.opacity = Math.sin(phase * Math.PI);
      });

      sweat.visible = exhausted;
      if (exhausted) {
        sweat.position.y = 1.02 + Math.sin(t * 2.2) * 0.06;
        sweatMat.opacity = 0.55 + 0.35 * Math.sin(t * 2.2);
      }
      puffs.forEach((p, i) => {
        p.visible = angry;
        if (!p.visible) return;
        const phase = (t * 0.8 + i * 0.5) % 1;
        const sx = i === 0 ? -1 : 1;
        p.position.set(sx * (1.25 + phase * 0.28), 1.15 + phase * 0.85, 1.0);
        const sc = (0.6 + Math.sin(phase * Math.PI) * 0.7) * (1 + Math.sin(t * 7 + i) * 0.08);
        p.scale.setScalar(sc);
        (p.material as THREE.MeshStandardMaterial).opacity = angry ? Math.sin(phase * Math.PI) : 0;
      });

      // ---- Animated mood effects ----
      // Happy: floating hearts rising and pulsing
      hearts.forEach((h, i) => {
        h.visible = (cuddle || isJoy) && !sleeping;
        if (!h.visible) return;
        const phase = (t * 0.55 + i * 0.33) % 1;
        h.position.y = 1.12 + phase * 0.95;
        h.position.x = -0.85 + i * 0.85 + Math.sin(t * 1.8 + i * 2) * 0.12;
        h.position.z = 1.05;
        const sc = (cuddle ? 0.85 : 0.55) + Math.sin(phase * Math.PI) * 0.55 * (1 + state.poke * 0.3);
        h.scale.set(sc, sc, 1);
        (h.material as THREE.MeshStandardMaterial).opacity = Math.sin(phase * Math.PI);
      });
      (sparkMat as THREE.MeshStandardMaterial & { transparent?: boolean }).transparent = true;

      // Sleep: gentle rising "Zzz" bars
      zzz.forEach((z, i) => {
        z.visible = sleeping;
        if (!z.visible) return;
        const phase = (t * 0.38 + i * 0.32) % 1;
        z.position.y = 1.05 + phase * 1.05;
        z.position.x = 0.95 + i * 0.25 + Math.sin(t * 1.1 + i) * 0.06;
        const sc = 0.6 + Math.sin(phase * Math.PI) * 0.5;
        z.scale.set(sc, sc, sc);
      });

      // Thinking: sequential pulsing dots
      thinkDots.forEach((d, i) => {
        d.visible = thinking;
        if (!d.visible) return;
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.5 - i * 1.2);
        d.scale.setScalar(0.65 + pulse * 0.6);
        d.position.y = 1.5 + pulse * 0.08;
      });

      // Speak / listen: soft expanding sound rings on both sides
      const vocal = state.talking || state.mood === "speak" || state.mood === "listen";
      soundRings.forEach((r, i) => {
        r.visible = vocal;
        if (!vocal) return;
        const phase = (t * 1.5 + i * 0.5) % 1;
        const sc = 0.7 + phase * 1.5;
        r.scale.set(sc, sc, 1);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - phase);
      });

      const ledHex = state.mood === "full" || state.mood === "charging" ? 0x5ee0a4
        : state.mood === "low" || state.mood === "empty" ? 0xff9f43
        : state.mood === "listen" || state.mood === "speak" ? 0xff8fbe
        : sleeping ? 0x5b73a8
        : state.accentCurrent;
      backLedMat.color.lerp(tmpColor.setHex(ledHex), 1 - Math.exp(-6 * dt));
      backLedMat.emissive.copy(backLedMat.color);
      backLedMat.emissiveIntensity = sleeping ? 0.35 + Math.sin(t * 0.9) * 0.1 : 0.85 + Math.sin(t * 2.2) * 0.2;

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
  useEffect(() => { apiRef.current?.setTalking(talking); }, [talking]);
  useEffect(() => { apiRef.current?.setGaze(gazeX, gazeY); }, [gazeX, gazeY]);
  useEffect(() => { apiRef.current?.setPoke(poked); }, [poked, reacting]);
  useEffect(() => { apiRef.current?.setOrbit(orbitYaw, orbitPitch); }, [orbitYaw, orbitPitch]);
  useEffect(() => {
    const name = document.documentElement.dataset.theme || "midnight";
    apiRef.current?.setTheme(name);
  }, []);

  return <div className="bot-canvas-3d" ref={mountRef} aria-hidden="true" />;
}
