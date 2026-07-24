import * as THREE from "three";

/** Radial-gradient disc canvas texture (campfire glow / smoke style). */
export function discTexture(
  stops: [number, string][],
  size = 128,
): THREE.CanvasTexture {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = size;
  const ctx = cvs.getContext("2d")!;
  const half = size / 2;
  const grd = ctx.createRadialGradient(half, half, size * 0.03, half, half, half * 0.97);
  for (const [o, c] of stops) grd.addColorStop(o, c);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function zzzTexture(size = 96): THREE.CanvasTexture {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = size;
  const c = cvs.getContext("2d")!;
  c.font = `700 ${Math.round(size * 0.667)}px Fredoka, "Trebuchet MS", sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineWidth = Math.max(6, size * 0.1);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = "rgba(58,36,23,.85)";
  c.strokeText("z", size / 2, size * 0.54);
  c.fillStyle = "#fff2d8";
  c.fillText("z", size / 2, size * 0.54);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Cel sun face. */
export function drawSunFace(g: CanvasRenderingContext2D, size: number) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.3;
  g.clearRect(0, 0, size, size);

  const glow = g.createRadialGradient(cx, cy, R * 0.7, cx, cy, size * 0.5);
  glow.addColorStop(0.0, "rgba(255,210,120,0.45)");
  glow.addColorStop(0.45, "rgba(255,186,94,0.15)");
  glow.addColorStop(1.0, "rgba(255,172,80,0.0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);

  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();

  const body = g.createRadialGradient(
    cx,
    cy - R * 0.05,
    R * 0.12,
    cx,
    cy,
    R * 1.12,
  );
  body.addColorStop(0.0, "#fff4cf");
  body.addColorStop(0.48, "#ffe293");
  body.addColorStop(0.8, "#ffcb5c");
  body.addColorStop(0.85, "#f7bd48");
  body.addColorStop(1.0, "#f0ad35");
  g.fillStyle = body;
  g.fillRect(0, 0, size, size);

  const spots: [number, number, number, string][] = [
    [cx - R * 0.28, cy - R * 0.22, R * 0.3, "rgba(255,248,214,0.22)"],
    [cx + R * 0.3, cy + R * 0.1, R * 0.26, "rgba(233,158,58,0.16)"],
    [cx + R * 0.1, cy - R * 0.34, R * 0.18, "rgba(255,250,220,0.18)"],
    [cx - R * 0.14, cy + R * 0.32, R * 0.2, "rgba(230,150,52,0.14)"],
    [cx + R * 0.4, cy - R * 0.14, R * 0.14, "rgba(255,246,206,0.15)"],
  ];
  for (const [sx, sy, sr, col] of spots) {
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
    sg.addColorStop(0.0, col);
    sg.addColorStop(1.0, col.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = sg;
    g.beginPath();
    g.arc(sx, sy, sr, 0, Math.PI * 2);
    g.fill();
  }

  const rim = g.createRadialGradient(cx, cy, R * 0.84, cx, cy, R * 1.04);
  rim.addColorStop(0.0, "rgba(255,244,196,0)");
  rim.addColorStop(0.72, "rgba(255,244,196,0)");
  rim.addColorStop(1.0, "rgba(255,240,180,0.5)");
  g.fillStyle = rim;
  g.fillRect(0, 0, size, size);
  g.restore();
}

export function sunFaceTexture(size = 256): THREE.CanvasTexture {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = size;
  drawSunFace(cvs.getContext("2d")!, size);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Cel moon face with phase. */
export function drawMoonFace(
  g: CanvasRenderingContext2D,
  size: number,
  illum: number,
  waxing: boolean,
) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.3;
  g.clearRect(0, 0, size, size);

  const glow = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, size * 0.5);
  glow.addColorStop(0.0, "rgba(150,180,232,0.38)");
  glow.addColorStop(0.45, "rgba(140,172,228,0.11)");
  glow.addColorStop(1.0, "rgba(135,168,225,0.0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);

  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();

  const body = g.createRadialGradient(
    cx,
    cy - R * 0.12,
    R * 0.15,
    cx,
    cy,
    R * 1.15,
  );
  body.addColorStop(0.0, "#d3ddee");
  body.addColorStop(0.6, "#c0cee6");
  body.addColorStop(1.0, "#a6bad9");
  g.fillStyle = body;
  g.fillRect(0, 0, size, size);

  const maria: [number, number, number, number][] = [
    [cx + R * 0.3, cy + R * 0.3, R * 0.36, 0.26],
    [cx + R * 0.02, cy + R * 0.46, R * 0.24, 0.22],
    [cx - R * 0.32, cy + R * 0.16, R * 0.22, 0.2],
    [cx + R * 0.44, cy - R * 0.06, R * 0.17, 0.18],
    [cx - R * 0.12, cy - R * 0.3, R * 0.15, 0.14],
    [cx + R * 0.2, cy - R * 0.02, R * 0.12, 0.13],
  ];
  for (const [mx, my, mr, a] of maria) {
    const mg = g.createRadialGradient(mx, my, 0, mx, my, mr);
    mg.addColorStop(0.0, `rgba(96,120,168,${a})`);
    mg.addColorStop(1.0, "rgba(96,120,168,0)");
    g.fillStyle = mg;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();
  }

  const sgn = waxing ? 1 : -1;
  const rim = g.createRadialGradient(
    cx + sgn * R * 0.75,
    cy - R * 0.2,
    R * 0.55,
    cx + sgn * R * 0.75,
    cy - R * 0.2,
    R * 1.35,
  );
  rim.addColorStop(0.0, "rgba(244,249,255,0)");
  rim.addColorStop(0.78, "rgba(244,249,255,0)");
  rim.addColorStop(1.0, "rgba(244,249,255,0.5)");
  g.fillStyle = rim;
  g.fillRect(0, 0, size, size);

  if (illum < 0.985) {
    const a = R * Math.abs(2 * illum - 1);
    const bigShadow = illum < 0.5;
    g.save();
    if (!waxing) {
      g.translate(cx, 0);
      g.scale(-1, 1);
      g.translate(-cx, 0);
    }
    g.beginPath();
    g.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, true);
    g.ellipse(cx, cy, a, R, 0, Math.PI / 2, -Math.PI / 2, bigShadow);
    g.closePath();
    g.fillStyle = "rgba(26,34,66,0.68)";
    g.fill();
    g.restore();
  }
  g.restore();
}

export function moonFaceTexture(
  size = 256,
  illum = 1,
  waxing = true,
): THREE.CanvasTexture {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = size;
  drawMoonFace(cvs.getContext("2d")!, size, illum, waxing);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
