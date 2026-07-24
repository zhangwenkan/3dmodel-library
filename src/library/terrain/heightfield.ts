/** Procedural island heightfield — shared by terrain mesh, grass, props. */

export type IslandOptions = {
  /** Coast base radius. */
  radius?: number;
  /** Garden plateau (mown clearing). Pass null to disable. */
  garden?: { x: number; z: number; r: number; band: number } | null;
  /** Secondary sand islet. Pass null to disable. */
  islet?: { x: number; z: number; r: number } | null;
};

const DEFAULTS: Required<IslandOptions> = {
  radius: 32,
  garden: { x: -24.5, z: 12, r: 5.4, band: 3.5 },
  islet: { x: 16, z: 42, r: 10 },
};

export function createHeightfield(opts: IslandOptions = {}) {
  const radius = opts.radius ?? DEFAULTS.radius;
  const garden = opts.garden === undefined ? DEFAULTS.garden : opts.garden;
  const islet = opts.islet === undefined ? DEFAULTS.islet : opts.islet;

  function coastR(a: number) {
    return (
      radius +
      Math.sin(a * 3.0) * 5.0 +
      Math.sin(a * 5.0 + 1.3) * 3.0 +
      Math.cos(a * 2.0 + 0.5) * 3.0
    );
  }

  function rawHeightAt(x: number, z: number) {
    const d = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const island = (coastR(a) - d) / 14.0;
    const isl = Math.max(Math.min(island, 1.0), -0.6);
    const n =
      Math.sin(x * 0.11) * Math.cos(z * 0.1) * 1.4 +
      Math.sin(x * 0.24 + 1.3) * Math.cos(z * 0.21 + 0.7) * 0.8;
    const hill = Math.exp(-(x * x + z * z) / 300) * 3.4;
    return isl * 4.2 + hill + n * Math.max(isl, 0);
  }

  const gardenH = garden ? rawHeightAt(garden.x, garden.z) : 0;

  function isletHeightAt(x: number, z: number) {
    if (!islet) return -Infinity;
    const d = Math.hypot(x - islet.x, z - islet.z);
    if (d >= islet.r) return -Infinity;
    const t = 1 - d / islet.r;
    const s = t * t * (3 - 2 * t);
    const m = s * 1.78;
    const cap = 1.02;
    const k = 0.12;
    const h =
      Math.abs(m - cap) < k
        ? Math.min(m, cap) - (k - Math.abs(m - cap)) ** 2 / (4 * k)
        : Math.min(m, cap);
    const dune = Math.sin(x * 0.31) * Math.cos(z * 0.27) * 0.08 * s;
    return -2.8 + 4.0 * h + dune;
  }

  function heightAt(x: number, z: number) {
    const h = rawHeightAt(x, z);
    let out = h;
    if (garden) {
      const d = Math.hypot(x - garden.x, z - garden.z);
      if (d < garden.r + garden.band) {
        const t = Math.min(Math.max((d - garden.r) / garden.band, 0), 1);
        const k = 1 - t * t * (3 - 2 * t);
        out = h + (gardenH - h) * k;
      }
    }
    return Math.max(out, isletHeightAt(x, z));
  }

  function slopeAt(x: number, z: number, e = 0.6) {
    const hx = heightAt(x + e, z) - heightAt(x - e, z);
    const hz = heightAt(x, z + e) - heightAt(x, z - e);
    return Math.hypot(hx, hz) / (2 * e);
  }

  return { coastR, heightAt, slopeAt, garden, islet, radius };
}

export type Heightfield = ReturnType<typeof createHeightfield>;

/** Shared default field for demos / single-island scenes. */
export const defaultHeightfield = createHeightfield();
