// @ts-nocheck
// Procedural item icons: fish, crop and treasure drawn in canvas —
// flat warm fills, soft darker underside, bright fleck, sepia ink outline.
// iconCanvas(id) is cached; silhouettes reuse the same drawing.
import {
  FISH,
  CROPS,
  cropById,
  treasureById,
  type CropDef,
  type FishLook,
} from "../data/islandCatalog";

const INK = "#3a2417";

function ensureRoundRect(ctx: CanvasRenderingContext2D) {
  const c = ctx as CanvasRenderingContext2D & {
    roundRect?: (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
    ) => void;
  };
  if (typeof c.roundRect !== "function") {
    c.roundRect = (x, y, w, h, r) => {
      const rr = Math.min(r, w / 2, h / 2);
      c.moveTo(x + rr, y);
      c.arcTo(x + w, y, x + w, y + h, rr);
      c.arcTo(x + w, y + h, x, y + h, rr);
      c.arcTo(x, y + h, x, y, rr);
      c.arcTo(x, y, x + w, y, rr);
      c.closePath();
    };
  }
}

const VB = 100;                 // all painters draw in a 100×100 viewbox

const cache = new Map();

// The cache keeps one painted master per id+size; callers get a fresh copy —
// a canvas element can only live in one place in the DOM, so handing out the
// cached element itself would let one UI silently steal icons from another.
function copyOf(src: HTMLCanvasElement) {
  const c = document.createElement('canvas');
  c.width = c.height = src.width;
  c.getContext('2d')!.drawImage(src, 0, 0);
  return c;
}

function masterIcon(id: string, size: number) {
  const key = id + '@' + size;
  let m = cache.get(key);
  if (!m) {
    m = document.createElement('canvas');
    m.width = m.height = size;
    const ctx = m.getContext('2d')!;
    ctx.scale(size / VB, size / VB);
    ctx.lineJoin = ctx.lineCap = 'round';
    paint(ctx, id);
    recenter(m);
    cache.set(key, m);
  }
  return m;
}

export function iconCanvas(id: string, size = 96) {
  return copyOf(masterIcon(id, size));
}

// A dark "???" shape for undiscovered journal entries.
export function silhouetteCanvas(id: string, size = 96) {
  const key = id + '@sil' + size;
  let m = cache.get(key);
  if (!m) {
    m = document.createElement('canvas');
    m.width = m.height = size;
    const ctx = m.getContext('2d')!;
    ctx.drawImage(masterIcon(id, size), 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = 'rgba(90, 72, 56, 0.55)';
    ctx.fillRect(0, 0, size, size);
    cache.set(key, m);
  }
  return copyOf(m);
}

// Painters compose in the 100-box by eye, and asymmetric shapes drift: a fish
// is all body on the left with thin fins trailing right, so it reads
// off-centre in a cell even when its bounding box is balanced. Re-seat the
// finished drawing so its ALPHA CENTROID — the visual mass — sits in the
// middle of the canvas, clamped so no edge of the drawing ever clips.
function recenter(cvs: HTMLCanvasElement) {
  const s = cvs.width, ctx = cvs.getContext('2d');
  const d = ctx.getImageData(0, 0, s, s).data;
  let x0 = s, x1 = -1, y0 = s, y1 = -1, mx = 0, my = 0, m = 0;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const a = d[(y * s + x) * 4 + 3];
      if (a < 10) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      mx += x * a; my += y * a; m += a;
    }
  }
  if (m <= 0) return;
  const mid = (s - 1) / 2, pad = Math.max(1, Math.round(s * 0.01));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dx = clamp(Math.round(mid - mx / m), -(x0 - pad), s - 1 - pad - x1);
  const dy = clamp(Math.round(mid - my / m), -(y0 - pad), s - 1 - pad - y1);
  if (!dx && !dy) return;
  const snap = copyOf(cvs);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, s, s);
  ctx.drawImage(snap, dx, dy);
  ctx.restore();
}

function paint(ctx: CanvasRenderingContext2D, id: string) {
  if (id === 'coin') return drawCoin(ctx);
  if (id === 'pigboat') return drawPigBoat(ctx);
  if (id === 'pighat') return drawPigHat(ctx);
  if (id === 'pigbow') return drawPigBow(ctx);
  if (id === 'pigscarf') return drawPigScarf(ctx);
  if (id.startsWith('seed_')) { const c = cropById[id.slice(5)]; if (c) return drawSeedPacket(ctx, c); }
  const f = FISH.find(f => f.id === id); if (f) return drawFish(ctx, f.look);
  const c = cropById[id]; if (c) return CROP_PAINTERS[id]?.(ctx, c.look);
  if (treasureById[id]) return TREASURE_PAINTERS[id]?.(ctx);
  drawPouch(ctx);   // gentle fallback
}

// ---- coin: warm gold, stamped with a little snout -------------------
function drawCoin(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath(); ctx.arc(50, 50, 31, 0, 7); ctx.fill(); ink(ctx);
  ctx.fillStyle = '#f2ce62';                            // raised face of the coin
  ctx.beginPath(); ctx.arc(50, 50, 24, 0, 7); ctx.fill(); ink(ctx, 2.6, 0.45);
  // two perky ears peeking over the snout
  ctx.fillStyle = '#d19a26';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(50 + sx * 6, 38);
    ctx.quadraticCurveTo(50 + sx * 13, 30, 50 + sx * 15, 39);
    ctx.quadraticCurveTo(50 + sx * 11, 42, 50 + sx * 6, 41);
    ctx.closePath(); ctx.fill(); ink(ctx, 2.6, 0.7);
  }
  // the snout stamp
  ctx.fillStyle = '#d19a26';
  ctx.beginPath(); ctx.ellipse(50, 54, 12.5, 9, 0, 0, 7); ctx.fill(); ink(ctx, 3, 0.75);
  ctx.fillStyle = '#8a5a14';
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(50 + sx * 4.6, 54, 2.3, 3.3, 0, 0, 7); ctx.fill();
  }
  fleck(ctx, 36, 38);
}

// ---- pig tub-boat, drawn bow-right ------------------
function drawPigBoat(ctx: CanvasRenderingContext2D) {
  // a sliver of sea under the hull
  ctx.fillStyle = 'rgba(94, 196, 205, 0.85)';
  ctx.beginPath(); ctx.ellipse(50, 74, 35, 6.5, 0, 0, 7); ctx.fill();
  // the plump pink tub, cut level at the rim
  ctx.fillStyle = '#f0a3b0';
  ctx.beginPath();
  ctx.moveTo(21, 42);
  ctx.quadraticCurveTo(17, 74, 50, 77);
  ctx.quadraticCurveTo(83, 74, 79, 42);
  ctx.closePath(); ctx.fill(); ink(ctx);
  // cream cushion peeking over the opening
  ctx.fillStyle = '#fff1d8';
  ctx.beginPath(); ctx.ellipse(50, 42, 29, 7, 0, 0, 7); ctx.fill(); ink(ctx, 3, 0.55);
  // the wooden hoop
  ctx.strokeStyle = '#9a6738'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.ellipse(50, 44, 29.5, 7.5, 0, 0, Math.PI); ctx.stroke();
  // one round floppy ear at the bow (never pointy — Mochi's rule)
  ctx.fillStyle = '#e2889c';
  ctx.beginPath(); ctx.ellipse(72, 36, 7.5, 5.5, 0.45, 0, 7); ctx.fill(); ink(ctx, 3, 0.7);
  // …the snout sniffing ahead…
  ctx.fillStyle = '#e2889c';
  ctx.beginPath(); ctx.ellipse(80, 52, 7.5, 8.5, 0.2, 0, 7); ctx.fill(); ink(ctx, 3.4, 0.8);
  ctx.fillStyle = '#9c5f66';
  for (const dy of [-3.4, 3.4]) {
    ctx.beginPath(); ctx.ellipse(81.5, 52 + dy, 2.0, 2.6, 0.2, 0, 7); ctx.fill();
  }
  // …and the curly tail trailing astern
  ctx.strokeStyle = '#e2889c'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.arc(17, 47, 5.5, -0.6, 4.2); ctx.stroke();
  fleck(ctx, 38, 58, 4);
}

// ---- Mochi's wardrobe (the shop's coming-soon shelf) --------------------------
// A pig-sized straw hat: warm dome, coral band, generous brim.
function drawPigHat(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#e8c27a';
  ctx.beginPath(); ctx.ellipse(50, 62, 33, 10.5, 0, 0, 7); ctx.fill(); ink(ctx);   // brim
  ctx.beginPath();                                                                 // crown dome
  ctx.moveTo(31, 60);
  ctx.quadraticCurveTo(30, 34, 50, 33);
  ctx.quadraticCurveTo(70, 34, 69, 60);
  ctx.closePath(); ctx.fill(); ink(ctx);
  ctx.fillStyle = '#d9503f';                                                       // the band
  ctx.beginPath();
  ctx.moveTo(30.6, 57);
  ctx.quadraticCurveTo(50, 63.5, 69.4, 57);
  ctx.lineTo(69, 50.5); ctx.quadraticCurveTo(50, 56.5, 31, 50.5);
  ctx.closePath(); ctx.fill(); ink(ctx, 3, 0.6);
  fleck(ctx, 42, 41);
}
// A big soft ribbon bow, coral-red with cream dots.
function drawPigBow(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#d9503f';
  for (const sx of [-1, 1]) {                                                      // two loops
    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.quadraticCurveTo(50 + sx * 30, 30, 50 + sx * 33, 44);
    ctx.quadraticCurveTo(50 + sx * 33, 58, 50, 52);
    ctx.closePath(); ctx.fill(); ink(ctx);
  }
  for (const sx of [-1, 1]) {                                                      // trailing tails
    ctx.beginPath();
    ctx.moveTo(50 + sx * 3, 54);
    ctx.quadraticCurveTo(50 + sx * 14, 64, 50 + sx * 10, 73);
    ctx.lineTo(50 + sx * 2, 66);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.4, 0.75);
  }
  ctx.fillStyle = '#e0563e';                                                       // the knot
  ctx.beginPath(); ctx.ellipse(50, 49, 7.5, 8, 0, 0, 7); ctx.fill(); ink(ctx, 3.6, 0.85);
  fleck(ctx, 34, 40, 2.8); fleck(ctx, 66, 44, 2.4);
}
// A cozy teal scarf: snug wrap, one tail flying with a fringe.
function drawPigScarf(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#2fa3b0';
  ctx.beginPath(); ctx.ellipse(50, 42, 25, 12, 0, 0, 7); ctx.fill(); ink(ctx);     // the wrap
  ctx.fillStyle = '#49c2b6';
  ctx.beginPath();                                                                 // the tail, hanging straight
  ctx.moveTo(60, 48);
  ctx.quadraticCurveTo(66, 62, 63, 77);
  ctx.lineTo(47, 77);
  ctx.quadraticCurveTo(48, 62, 44, 51);
  ctx.closePath(); ctx.fill(); ink(ctx);
  ctx.strokeStyle = '#8ce0cc'; ctx.lineWidth = 3.2;                                // knit stripes
  ctx.beginPath(); ctx.moveTo(30, 37); ctx.quadraticCurveTo(50, 45, 70, 37); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(50, 58); ctx.lineTo(59, 58); ctx.stroke();
  ctx.strokeStyle = 'rgba(58,36,23,0.8)'; ctx.lineWidth = 3;                       // the fringe
  for (const fx of [50, 55, 60]) {
    ctx.beginPath(); ctx.moveTo(fx, 78); ctx.lineTo(fx - 1, 85); ctx.stroke();
  }
  fleck(ctx, 40, 38);
}

// ---- shared strokes ----------------------------------------------------------
function ink(ctx: CanvasRenderingContext2D, w = 4.2, alpha = 0.9) {
  ctx.lineWidth = w;
  ctx.strokeStyle = `rgba(58, 36, 23, ${alpha})`;
  ctx.stroke();
}
function fleck(ctx: CanvasRenderingContext2D, x: number, y: number, r = 3.4) {          // one warm highlight dot — the speckle language
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = 'rgba(255, 250, 236, 0.85)'; ctx.fill();
}
function shade(hex: string, k = 0.82) {               // simple darker variant of a hex fill
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) * k | 0, g = ((n >> 8) & 255) * k | 0, b = (n & 255) * k | 0;
  return `rgb(${r},${g},${b})`;
}

// ---- fish (parametric: one painter, twelve personalities) --------------------
// Fish face LEFT. Body is a Path2D so patterns can clip inside it.
function fishBody(look: FishLook) {
  const p = new Path2D();
  switch (look.shape) {
    case 'slim':
      p.moveTo(12, 50);
      p.bezierCurveTo(22, 36, 48, 33, 66, 42);
      p.bezierCurveTo(72, 45, 74, 47, 76, 50);
      p.bezierCurveTo(74, 53, 72, 55, 66, 58);
      p.bezierCurveTo(48, 67, 22, 64, 12, 50);
      break;
    case 'flat':
      p.moveTo(12, 52);
      p.bezierCurveTo(20, 30, 52, 26, 68, 38);
      p.bezierCurveTo(76, 44, 78, 50, 76, 54);
      p.bezierCurveTo(70, 66, 34, 72, 20, 62);
      p.bezierCurveTo(15, 58, 13, 56, 12, 52);
      break;
    case 'eel':
      p.moveTo(10, 42);
      p.bezierCurveTo(26, 30, 44, 52, 58, 46);
      p.bezierCurveTo(70, 41, 78, 46, 86, 56);
      p.bezierCurveTo(87, 59, 86, 62, 83, 62);
      p.bezierCurveTo(72, 60, 66, 56, 56, 58);
      p.bezierCurveTo(40, 62, 22, 56, 12, 48);
      p.bezierCurveTo(10, 46, 9, 44, 10, 42);
      break;
    case 'fancy':
      p.moveTo(13, 52);
      p.bezierCurveTo(20, 34, 44, 28, 60, 38);
      p.bezierCurveTo(68, 43, 70, 48, 70, 51);
      p.bezierCurveTo(70, 55, 66, 61, 58, 64);
      p.bezierCurveTo(42, 70, 20, 66, 13, 52);
      break;
    default: // round
      p.moveTo(13, 52);
      p.bezierCurveTo(18, 32, 46, 26, 62, 36);
      p.bezierCurveTo(72, 42, 75, 48, 74, 51);
      p.bezierCurveTo(73, 56, 66, 64, 54, 68);
      p.bezierCurveTo(38, 72, 17, 66, 13, 52);
  }
  p.closePath();
  return p;
}

function drawFish(ctx: CanvasRenderingContext2D, look: FishLook) {
  const eel = look.shape === 'eel', flat = look.shape === 'flat';
  const tailX = eel ? 86 : (look.shape === 'slim' ? 75 : 71);
  const tailY = eel ? 58 : 50;

  // tail fin(s) first, tucked behind the body
  ctx.fillStyle = look.fin;
  if (look.shape === 'fancy') {
    const L = look.longTail ? 1.35 : 1.0;      // comet koi trails a bigger veil
    for (const [dy, ry] of [[-7, -20 * L], [7, 20 * L]]) {
      ctx.beginPath();
      ctx.moveTo(tailX - 3, tailY + dy * 0.3);
      ctx.quadraticCurveTo(tailX + 16 * L, tailY + dy + ry * 0.25, tailX + 20 * L, tailY + ry * 0.55);
      ctx.quadraticCurveTo(tailX + 10 * L, tailY + dy * 1.6, tailX - 3, tailY + dy);
      ctx.closePath(); ctx.fill(); ink(ctx, 3.6);
    }
  } else if (!eel) {
    ctx.beginPath();
    ctx.moveTo(tailX - 2, tailY - 3);
    ctx.quadraticCurveTo(tailX + 14, tailY - 14, tailX + 15, tailY - 10);
    ctx.quadraticCurveTo(tailX + 9, tailY, tailX + 15, tailY + 10);
    ctx.quadraticCurveTo(tailX + 14, tailY + 14, tailX - 2, tailY + 3);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.6);
  } else {
    ctx.beginPath();                            // eel: a soft paddle tip
    ctx.moveTo(83, 54);
    ctx.quadraticCurveTo(93, 56, 92, 61);
    ctx.quadraticCurveTo(90, 66, 82, 63);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.4);
  }

  // dorsal fin
  if (!eel && !flat) {
    ctx.fillStyle = look.fin;
    ctx.beginPath();
    ctx.moveTo(38, 33);
    ctx.quadraticCurveTo(46, 20, 56, 26);
    ctx.quadraticCurveTo(52, 32, 50, 36);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.6);
  }

  // body
  const body = fishBody(look);
  ctx.fillStyle = look.body;
  ctx.fill(body);

  // inside the body: belly, patterns, then the gill curve
  ctx.save();
  ctx.clip(body);
  ctx.fillStyle = look.belly;                  // lighter belly along the lower half
  ctx.beginPath();
  if (eel) { ctx.rect(0, 50, VB, 50); }
  else { ctx.ellipse(44, 66, 34, 18, 0, 0, 7); }
  ctx.fill();

  const pat = look.pattern;
  if (pat === 'stripes') {
    ctx.strokeStyle = shade(look.body, 0.72); ctx.lineWidth = 5;
    for (const x of eel ? [30, 48, 66] : [40, 52]) {
      ctx.beginPath(); ctx.moveTo(x, eel ? 30 : 28); ctx.lineTo(x - 8, 74); ctx.stroke();
    }
  } else if (pat === 'speckles') {
    ctx.fillStyle = shade(look.body, 0.68);
    for (const [x, y, r] of [[30, 44, 2.6], [44, 38, 3.2], [56, 46, 2.4], [38, 54, 2.2], [52, 58, 2.8]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  } else if (pat === 'patches') {
    ctx.fillStyle = look.accent;
    ctx.beginPath(); ctx.ellipse(36, 40, 10, 7, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(56, 52, 8, 6, 0.5, 0, 7); ctx.fill();
  } else if (pat === 'glow') {
    ctx.fillStyle = look.accent;
    for (const [x, y, r] of [[30, 38, 2.2], [42, 34, 2.8], [54, 38, 2.2], [62, 44, 1.8]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  // gill curve
  ctx.beginPath(); ctx.moveTo(26, 40); ctx.quadraticCurveTo(31, 50, 26, 60);
  ink(ctx, 3, 0.45);
  ctx.restore();

  ink2(ctx, body);

  // mouth / whiskers / pectoral, on top
  if (look.bigMouth) {
    ctx.beginPath(); ctx.moveTo(13, 47); ctx.quadraticCurveTo(20, 52, 14, 57);
    ink(ctx, 3.4, 0.8);
  }
  if (look.whiskers) {
    ctx.beginPath(); ctx.moveTo(13, 46); ctx.quadraticCurveTo(6, 44, 4, 38);
    ctx.moveTo(14, 52); ctx.quadraticCurveTo(7, 54, 5, 60);
    ink(ctx, 2.6, 0.8);
  }
  if (!eel && !flat) {
    ctx.fillStyle = look.fin;
    ctx.beginPath();
    ctx.moveTo(36, 52);
    ctx.quadraticCurveTo(44, 54, 44, 62);
    ctx.quadraticCurveTo(37, 62, 34, 56);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.2);
  }
  if (flat) {                                   // dab: a fringe fin along the top
    ctx.beginPath();
    ctx.moveTo(22, 36); ctx.quadraticCurveTo(34, 26, 50, 28); ctx.quadraticCurveTo(62, 29, 68, 36);
    ink(ctx, 3, 0.5);
  }
  fleck(ctx, 24, 38);
}
// stroke helper for Path2D (ink() strokes the current path only)
function ink2(ctx: CanvasRenderingContext2D, path: Path2D, w = 4.2, alpha = 0.9) {
  ctx.lineWidth = w; ctx.strokeStyle = `rgba(58,36,23,${alpha})`; ctx.stroke(path);
}

// ---- crops -------------------------------------------------------------------
function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, len: number, wid: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, 0);
  ctx.closePath(); ctx.fill(); ink(ctx, 3.4);
  ctx.restore();
}

const CROP_PAINTERS: Record<string, (ctx: CanvasRenderingContext2D, look: CropDef["look"]) => void> = {
  turnip(ctx, look) {
    leaf(ctx, 44, 40, -0.5, 26, 9, look.leaf);
    leaf(ctx, 56, 40, 0.5, 26, 9, look.leaf);
    leaf(ctx, 50, 38, 0, 30, 9, shade(look.leaf, 1.08));
    ctx.fillStyle = look.main;
    ctx.beginPath(); ctx.ellipse(50, 62, 22, 20, 0, 0, 7); ctx.fill(); ink(ctx);
    ctx.fillStyle = look.accent;                       // dusty violet base
    ctx.beginPath(); ctx.ellipse(50, 74, 12, 7, 0, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.moveTo(50, 81); ctx.quadraticCurveTo(48, 88, 52, 91); ink(ctx, 3.2);
    fleck(ctx, 42, 54);
  },
  carrot(ctx, look) {
    leaf(ctx, 44, 30, -0.55, 22, 7, look.leaf);
    leaf(ctx, 56, 30, 0.55, 22, 7, look.leaf);
    leaf(ctx, 50, 28, 0, 25, 7, shade(look.leaf, 1.1));
    ctx.fillStyle = look.main;
    ctx.beginPath();
    ctx.moveTo(38, 34);
    ctx.quadraticCurveTo(64, 34, 60, 46);
    ctx.quadraticCurveTo(56, 66, 50, 86);
    ctx.quadraticCurveTo(42, 62, 39, 46);
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(look.main, 0.8); ctx.lineWidth = 3;
    for (const y of [46, 56, 66]) { ctx.beginPath(); ctx.moveTo(43 + (y - 46) * 0.12, y); ctx.lineTo(57 - (y - 46) * 0.2, y - 2); ctx.stroke(); }
    fleck(ctx, 45, 42);
  },
  sunberry(ctx, look) {
    ctx.beginPath(); ctx.moveTo(50, 26); ctx.quadraticCurveTo(52, 36, 50, 44); ink(ctx, 3.4);
    leaf(ctx, 50, 30, 0.9, 18, 7, look.leaf);
    for (const [x, y, r] of [[38, 56, 13], [62, 56, 13], [50, 70, 14]]) {
      ctx.fillStyle = look.main;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ink(ctx);
      ctx.fillStyle = look.accent;
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); ctx.fill();
    }
  },
  moonbell(ctx, look) {
    ctx.beginPath(); ctx.moveTo(42, 90); ctx.quadraticCurveTo(40, 56, 56, 22); ink(ctx, 3.8);
    leaf(ctx, 41, 74, -0.95, 20, 7, look.leaf);
    leaf(ctx, 42, 64, 0.95, 18, 7, look.leaf);
    // three plump bells hanging off the stalk on little stems
    for (const [sx, sy, x, y, s, a] of [
      [56, 24, 68, 34, 1.15, 0.5], [50, 38, 60, 50, 1.0, 0.45], [45, 52, 54, 64, 0.85, 0.4],
    ]) {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + x) / 2 + 2, (sy + y) / 2 - 3, x, y - 8 * s);
      ink(ctx, 2.8, 0.8);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
      ctx.fillStyle = look.main;
      ctx.beginPath();                          // a chunky bell with a flared skirt
      ctx.moveTo(-9, -8);
      ctx.quadraticCurveTo(-11, 4, -14, 9);
      ctx.quadraticCurveTo(-7, 15, 0, 15);
      ctx.quadraticCurveTo(7, 15, 14, 9);
      ctx.quadraticCurveTo(11, 4, 9, -8);
      ctx.quadraticCurveTo(0, -13, -9, -8);
      ctx.closePath(); ctx.fill(); ink(ctx, 3.6);
      ctx.fillStyle = look.accent;              // the little glow at the bell mouth
      ctx.beginPath(); ctx.arc(0, 14, 3.2, 0, 7); ctx.fill(); ink(ctx, 2.4, 0.7);
      ctx.restore();
    }
    fleck(ctx, 62, 30, 2.4);
  },
  pumpkin(ctx, look) {
    ctx.fillStyle = shade(look.main, 0.9);
    ctx.beginPath(); ctx.ellipse(50, 60, 30, 24, 0, 0, 7); ctx.fill(); ink(ctx);
    ctx.fillStyle = look.main;                          // middle rib reads as volume
    ctx.beginPath(); ctx.ellipse(50, 60, 13, 24, 0, 0, 7); ctx.fill(); ink(ctx, 3.2, 0.55);
    ctx.beginPath(); ctx.ellipse(50, 60, 22, 24, 0, 0, 7); ink(ctx, 3.2, 0.4);
    ctx.fillStyle = '#5e6e3a';                          // stem + curly vine
    ctx.beginPath();
    ctx.moveTo(45, 36); ctx.quadraticCurveTo(44, 26, 50, 24);
    ctx.quadraticCurveTo(56, 26, 55, 36);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.4);
    ctx.beginPath(); ctx.moveTo(56, 30); ctx.quadraticCurveTo(68, 24, 66, 32); ctx.quadraticCurveTo(64, 38, 70, 36);
    ink(ctx, 2.6, 0.8);
    fleck(ctx, 38, 48);
  },
};

// ---- the seed packet: kraft paper + a little portrait of what's inside --------
function drawSeedPacket(ctx: CanvasRenderingContext2D, crop: CropDef) {
  ctx.save();
  ctx.translate(50, 52); ctx.rotate(-0.08);
  ctx.fillStyle = '#e8d9b8';
  const r = 8;
  ctx.beginPath();
  ctx.roundRect(-26, -34, 52, 68, r);
  ctx.fill(); ink(ctx);
  ctx.fillStyle = '#f6ecd4';                            // label panel
  ctx.beginPath(); ctx.roundRect(-19, -20, 38, 40, 6); ctx.fill(); ink(ctx, 3, 0.5);
  // pinked top edge
  ctx.fillStyle = '#d9c69e';
  ctx.beginPath();
  ctx.moveTo(-26, -28);
  for (let i = 0; i < 6; i++) { ctx.lineTo(-26 + 8.7 * i + 4.3, -34); ctx.lineTo(-26 + 8.7 * (i + 1), -28); }
  ctx.closePath(); ctx.fill(); ink(ctx, 2.6, 0.6);
  ctx.restore();
  // the crop's own portrait on the label
  ctx.save();
  ctx.translate(30, 34); ctx.scale(0.4, 0.4);
  CROP_PAINTERS[crop.id]?.(ctx, crop.look);
  ctx.restore();
  // three seeds at the bottom of the label
  ctx.fillStyle = '#8a6a44';
  for (const [x, y] of [[42, 74], [50, 76], [58, 74]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 3.4, 2.4, 0.3, 0, 7); ctx.fill(); ink(ctx, 2, 0.7);
  }
}

// ---- treasures -----------------------------------------------------------------
const TREASURE_PAINTERS: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  acorn(ctx) {
    ctx.fillStyle = '#c98a4e';                          // the nut
    ctx.beginPath();
    ctx.moveTo(32, 46);
    ctx.quadraticCurveTo(32, 74, 50, 82);
    ctx.quadraticCurveTo(68, 74, 68, 46);
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#7a5638';                          // the little hat
    ctx.beginPath();
    ctx.ellipse(50, 44, 22, 12, 0, Math.PI, 0);
    ctx.quadraticCurveTo(72, 50, 50, 52);
    ctx.quadraticCurveTo(28, 50, 28, 44);
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.beginPath(); ctx.moveTo(50, 32); ctx.quadraticCurveTo(54, 24, 60, 24); ink(ctx, 3.6);
    fleck(ctx, 42, 62);
  },
  twig(ctx) {
    ctx.strokeStyle = '#8a5f38'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(24, 80); ctx.quadraticCurveTo(46, 56, 66, 28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, 52); ctx.quadraticCurveTo(58, 48, 68, 50); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(24, 80); ctx.quadraticCurveTo(46, 56, 66, 28);
    ctx.moveTo(48, 52); ctx.quadraticCurveTo(58, 48, 68, 50); ctx.stroke();
    leaf(ctx, 70, 50, 1.2, 14, 5.5, '#c23a22');         // one last autumn leaf
  },
  crabapple(ctx) {
    ctx.fillStyle = '#d94f3a';
    ctx.beginPath(); ctx.arc(46, 58, 20, 0, 7); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#e2694f';
    ctx.beginPath(); ctx.arc(60, 60, 16, 0, 7); ctx.fill(); ink(ctx);
    ctx.beginPath(); ctx.moveTo(54, 40); ctx.quadraticCurveTo(52, 30, 56, 26); ink(ctx, 3.6);
    leaf(ctx, 57, 30, 0.9, 16, 6, '#4f7a2e');
    fleck(ctx, 40, 50);
  },
  coconut(ctx) {
    ctx.fillStyle = '#7a5a34';                          // the shaggy nut
    ctx.beginPath(); ctx.ellipse(50, 56, 23, 26, 0, 0, 7); ctx.fill(); ink(ctx);
    ctx.strokeStyle = '#5e4226'; ctx.lineWidth = 3;     // husk fuzz at the crown
    for (const [ax, bx] of [[32, 26], [42, 38], [60, 64], [69, 75]]) {
      ctx.beginPath(); ctx.moveTo(ax, 37); ctx.quadraticCurveTo((ax + bx) / 2, 27, bx, 31); ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.7;
    for (const [ax, bx] of [[32, 26], [42, 38], [60, 64], [69, 75]]) {
      ctx.beginPath(); ctx.moveTo(ax, 37); ctx.quadraticCurveTo((ax + bx) / 2, 27, bx, 31); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#4a3520';                          // the three little dots
    for (const [dx, dy] of [[-8, -7], [8, -7], [0, 5]]) {
      ctx.beginPath(); ctx.arc(50 + dx, 46 + dy, 4.4, 0, 7); ctx.fill();
    }
    fleck(ctx, 62, 66);
  },
  fiber(ctx) {
    ctx.strokeStyle = '#c9a95e'; ctx.lineWidth = 6;
    for (const [x0, x1, bow] of [[36, 34, -8], [44, 44, -12], [52, 54, -9], [60, 62, -13]]) {
      ctx.beginPath(); ctx.moveTo(x0, 24); ctx.quadraticCurveTo(x0 + bow * 0.3, 52, x1, 80); ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.75;
    for (const [x0, x1, bow] of [[36, 34, -8], [44, 44, -12], [52, 54, -9], [60, 62, -13]]) {
      ctx.beginPath(); ctx.moveTo(x0, 24); ctx.quadraticCurveTo(x0 + bow * 0.3, 52, x1, 80); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#b07a48';                          // the tie around the middle
    ctx.beginPath(); ctx.roundRect(30, 46, 38, 11, 5); ctx.fill(); ink(ctx, 3.2);
    fleck(ctx, 38, 51, 2.2);
  },
  clover(ctx) {
    ctx.beginPath(); ctx.moveTo(52, 60); ctx.quadraticCurveTo(48, 76, 44, 84); ink(ctx, 3.6);
    for (const a of [0, 1, 2, 3]) {
      const ang = a * Math.PI / 2 + Math.PI / 4;
      const x = 50 + Math.cos(ang) * 13, y = 46 + Math.sin(ang) * 13;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2);
      ctx.fillStyle = a === 3 ? '#6f9a40' : '#5f8a3c';
      ctx.beginPath();                                   // heart-shaped leaflet
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-12, -4, -6, -14, 0, -7);
      ctx.bezierCurveTo(6, -14, 12, -4, 0, 6);
      ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.restore();
    }
    fleck(ctx, 44, 38, 2.4);
  },
  shell(ctx) {
    ctx.save(); ctx.translate(50, 56); ctx.rotate(-0.1);
    ctx.fillStyle = '#f0cfa6';
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(-30, 12, -24, -12);
    ctx.quadraticCurveTo(-14, -30, 0, -30);
    ctx.quadraticCurveTo(14, -30, 24, -12);
    ctx.quadraticCurveTo(30, 12, 0, 24);
    ctx.closePath(); ctx.fill(); ink(ctx);
    for (const k of [-2, -1, 0, 1, 2]) {                 // scallop ridges
      ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(k * 12, -2, k * 9, -27 + Math.abs(k) * 3);
      ink(ctx, 2.6, 0.45);
    }
    ctx.fillStyle = '#d9a06a';
    ctx.beginPath(); ctx.ellipse(0, 24, 8, 5, 0, 0, 7); ctx.fill(); ink(ctx, 3);
    ctx.restore();
    fleck(ctx, 38, 40);
  },
  seaglass(ctx) {
    ctx.fillStyle = '#8ce0cc';
    ctx.beginPath();                                     // softly rounded nugget
    ctx.moveTo(34, 34);
    ctx.quadraticCurveTo(56, 24, 68, 38);
    ctx.quadraticCurveTo(78, 52, 64, 68);
    ctx.quadraticCurveTo(48, 80, 36, 68);
    ctx.quadraticCurveTo(24, 54, 34, 34);
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';            // frosted glint band
    ctx.beginPath(); ctx.ellipse(46, 44, 12, 6, -0.6, 0, 7); ctx.fill();
    fleck(ctx, 58, 56, 2.6);
  },
  starshell(ctx) {
    ctx.save(); ctx.translate(50, 54); ctx.rotate(-0.15);
    ctx.fillStyle = '#f2b8a0';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 30 : 14;
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#e2937a';
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * 16, Math.sin(ang) * 16, 2.6, 0, 7); ctx.fill();
    }
    ctx.restore();
    fleck(ctx, 44, 42, 2.6);
  },
  sunstar(ctx) {                                       // Shark Cove's golden sunbather
    ctx.save(); ctx.translate(50, 52); ctx.rotate(0.12);
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 31 : 16;
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#f2ce62';                          // sun-warmed middle
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill(); ink(ctx, 2.6, 0.5);
    ctx.fillStyle = '#d19a26';                          // freckles down each arm
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * 19, Math.sin(ang) * 19, 2.4, 0, 7); ctx.fill();
    }
    ctx.restore();
    fleck(ctx, 42, 40, 2.6);
  },
  pearl(ctx) {                                         // a moonlit drop in a half shell
    ctx.fillStyle = '#d9a06a';                          // the shell seat
    ctx.beginPath();
    ctx.moveTo(22, 62);
    ctx.quadraticCurveTo(50, 84, 78, 62);
    ctx.quadraticCurveTo(66, 76, 50, 77);
    ctx.quadraticCurveTo(34, 76, 22, 62);
    ctx.closePath(); ctx.fill(); ink(ctx, 3.4);
    ctx.fillStyle = '#f2e6ea';                          // the pearl
    ctx.beginPath(); ctx.arc(50, 48, 19, 0, 7); ctx.fill(); ink(ctx);
    ctx.fillStyle = 'rgba(214, 194, 226, 0.55)';        // a lilac sheen
    ctx.beginPath(); ctx.ellipse(55, 54, 10, 7, 0.5, 0, 7); ctx.fill();
    fleck(ctx, 43, 40, 3.6);
    fleck(ctx, 60, 44, 1.8);
  },
  icecream(ctx) {                                      // Finn's triple scoop
    ctx.fillStyle = '#e8c27a';                          // waffle cone
    ctx.beginPath();
    ctx.moveTo(36, 52); ctx.lineTo(64, 52); ctx.lineTo(50, 86);
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.beginPath();                                    // waffle weave
    ctx.moveTo(40, 60); ctx.lineTo(60, 60);
    ctx.moveTo(44, 69); ctx.lineTo(56, 69);
    ctx.moveTo(44, 54); ctx.lineTo(52, 74);
    ctx.moveTo(56, 54); ctx.lineTo(48, 74);
    ink(ctx, 2.2, 0.4);
    const scoops = [['#8ce0cc', 50, 24, 11], ['#fff2da', 41, 38, 10.5], ['#f6b8c4', 59, 38, 10.5]];
    for (const [col, x, y, r] of scoops) {              // mint up top, cream + sunberry below
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ink(ctx);
    }
    ctx.fillStyle = '#f6b8c4';                          // a happy little drip
    ctx.beginPath(); ctx.ellipse(58, 50, 3, 4.4, 0.2, 0, 7); ctx.fill(); ink(ctx, 2.2, 0.6);
    fleck(ctx, 46, 30, 2.6);
  },
};

function drawPouch(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#d9b98a';
  ctx.beginPath();
  ctx.moveTo(30, 42);
  ctx.quadraticCurveTo(18, 74, 50, 80);
  ctx.quadraticCurveTo(82, 74, 70, 42);
  ctx.closePath(); ctx.fill(); ink(ctx);
  ctx.beginPath(); ctx.moveTo(30, 42); ctx.quadraticCurveTo(50, 52, 70, 42); ink(ctx, 3.2);
  ctx.fillStyle = '#b07a48';
  ctx.beginPath(); ctx.roundRect(40, 30, 20, 12, 5); ctx.fill(); ink(ctx, 3.2);
}
