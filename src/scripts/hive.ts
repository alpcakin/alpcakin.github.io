/**
 * The animated hex lattice behind the card (`canvas[data-hive]`, see
 * HiveBackground.astro). One instance for the whole visit: the canvas is
 * `transition:persist`ed, so ClientRouter navigations don't restart it.
 *
 *   - lattice:  pointy-top amber hexes (22px cells) drawn once, slightly
 *               blurred, into an offscreen cache and blitted faintly every
 *               frame onto the pale-yellow ground
 *   - cursor:   a soft circle of stronger lattice and warm haze sits exactly
 *               under the pointer (no lag, no trail); the card's rim
 *               (`[data-rim]`) turns golden nearest the pointer
 *   - glints:   random cells and vertices outside the card glow and fade on
 *               their own, so touch screens (no hover) still see it breathe
 *   - ripple:   a press on the background sends a ring of lit cells outwards
 *
 * `prefers-reduced-motion`: no glints or ripples, and frames are only drawn
 * when the pointer moves.
 */

type Cell = { cx: number; cy: number; life: number };
type Spark = {
  cx: number;
  cy: number;
  gx: number;
  gy: number;
  glint: boolean;
  t0: number;
  dur: number;
  peak: number;
};
type Ripple = { x: number; y: number; t: number };

const CELL_W = 22; // cell width (flat side to flat side)
const SIDE = CELL_W / Math.sqrt(3);
const ROW_H = 1.5 * SIDE;
const BASE_ALPHA = 0.3; // resting lattice: a quiet amber pattern
const SOFTEN = "blur(0.5px)"; // lattice lines are soft, not crisp
const RADIUS = 150; // cursor light
const SPOT_ALPHA = 0.55; // lattice inside the cursor light (drawn over it)
const GLOW_ALPHA = 0.2; // warm haze around the cursor
const CELL_FILL = 0.34; // lit cells (ripples, glints)
const CELL_STROKE = 0.5;
const RIPPLE_WIDTH = 12;
const GLINT_RADIUS = 7;
const CELL_INSET = 1.2; // lit cells sit just inside the lattice lines
// Colours (r,g,b) — on the pale-yellow ground, light reads as warmer and
// more saturated rather than brighter.
const LINE = "rgb(184,142,28)"; // lattice lines
const HAZE = "255,214,72"; // cursor haze
const CELL = "246,204,58"; // lit cell fill
const CELL_EDGE = "190,142,18"; // lit cell outline
const GLINT = "236,180,24"; // vertex glints
const MAX_PIXELS = 6_000_000; // backing-store budget per canvas

class Hive {
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private grid: HTMLCanvasElement | null = null;
  private gridH = 0;
  private spot = document.createElement("canvas");
  private W = 0;
  private H = 0;
  private dpr = 1;
  private cells = new Map<string, Cell>();
  private sparks: Spark[] = [];
  private ripples: Ripple[] = [];
  private ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false, amt: 0 };
  private nextSpark = 0;
  private lastTime = 0;
  private lastDraw = 0;
  private raf = 0;
  private rim: HTMLElement | null = null;
  private reduce: MediaQueryList;

  constructor(canvas: HTMLCanvasElement) {
    this.cv = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.refreshPage();
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.listen();
    if (!this.reduce.matches)
      this.ripples.push({
        x: this.W * 0.1,
        y: Math.min(this.H, 900) * 0.42,
        t: performance.now() + 600,
      });
    this.reduce.addEventListener("change", () => this.kick());
    this.kick();
  }

  /** Elements that belong to the current page (replaced on navigation). */
  refreshPage() {
    this.rim = document.querySelector<HTMLElement>("[data-rim]");
  }

  private kick() {
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (t: number) => {
    this.raf = 0;
    const idle =
      !this.ptr.on && this.ptr.amt < 0.01 && this.ripples.length === 0;
    // Without a pointer the glints don't need 60fps.
    if (idle && t - this.lastDraw < 32) {
      this.kick();
      return;
    }
    this.draw(t);
    this.lastDraw = t;
    if (!this.reduce.matches || this.ptr.amt > 0.01) this.kick();
  };

  private resize() {
    const w = this.cv.clientWidth;
    const h = this.cv.clientHeight;
    if (!w || !h) return;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * dpr * dpr > MAX_PIXELS) dpr = Math.sqrt(MAX_PIXELS / (w * h));
    const rebuild = w !== this.W || dpr !== this.dpr || h > this.gridH;
    this.W = w;
    this.H = h;
    this.dpr = dpr;
    this.cv.width = Math.round(w * dpr);
    this.cv.height = Math.round(h * dpr);
    if (rebuild) this.buildGrid();
    this.spot.width = this.spot.height = Math.ceil(2 * RADIUS * dpr);
    this.kick();
  }

  /** The lattice, drawn once. A little taller than needed so mobile toolbar
   *  show/hide (small height changes) doesn't force a rebuild. */
  private buildGrid() {
    const { W, dpr } = this;
    const h = this.H + 200;
    const g = document.createElement("canvas");
    g.width = Math.round(W * dpr);
    g.height = Math.round(h * dpr);
    const gx = g.getContext("2d")!;
    gx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if ("filter" in gx) gx.filter = SOFTEN;
    gx.strokeStyle = LINE;
    gx.lineWidth = 1;
    gx.beginPath();
    const rows = Math.ceil(h / ROW_H) + 2;
    const cols = Math.ceil(W / CELL_W) + 2;
    for (let r = -1; r < rows; r++)
      for (let q = -1; q < cols; q++)
        hexPath(gx, q * CELL_W + (r & 1 ? CELL_W / 2 : 0), r * ROW_H, SIDE);
    gx.stroke();
    this.grid = g;
    this.gridH = h;
  }

  private listen() {
    const toCanvas = (e: PointerEvent | MouseEvent) => {
      const b = this.cv.getBoundingClientRect();
      const k = this.W / (b.width || 1);
      return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
    };

    document.addEventListener(
      "pointermove",
      e => {
        if (e.pointerType === "touch") return;
        const p = this.ptr;
        const { x, y } = toCanvas(e);
        p.tx = x;
        p.ty = y;
        if (!p.on && p.amt < 0.05) {
          p.x = x;
          p.y = y;
        }
        p.on = true;
        this.moveRim(e);
        this.kick();
      },
      { passive: true }
    );

    const leave = () => {
      this.ptr.on = false;
      this.rim?.style.setProperty("--rim-on", "0");
      this.kick();
    };
    document.addEventListener("mouseout", e => {
      if (!e.relatedTarget) leave();
    });
    window.addEventListener("blur", leave);

    document.addEventListener(
      "pointerdown",
      e => {
        if (this.reduce.matches) return;
        const target = e.target as Element | null;
        if (target?.closest("[data-card], a, button, dialog")) return;
        this.ripples.push({ ...toCanvas(e), t: performance.now() });
        this.kick();
      },
      { passive: true }
    );
  }

  private moveRim(e: PointerEvent) {
    const rim = this.rim;
    const host = rim?.parentElement;
    if (!rim || !host) return;
    const r = host.getBoundingClientRect();
    rim.style.setProperty("--cx", `${(e.clientX - r.left).toFixed(1)}px`);
    rim.style.setProperty("--cy", `${(e.clientY - r.top).toFixed(1)}px`);
    rim.style.setProperty("--rim-on", "1");
  }

  /** Cells whose centre is within `rad` of (x, y). */
  private near(
    x: number,
    y: number,
    rad: number,
    fn: (q: number, r: number, cx: number, cy: number, d: number) => void
  ) {
    const r0 = Math.floor((y - rad) / ROW_H) - 1;
    const r1 = Math.ceil((y + rad) / ROW_H) + 1;
    for (let r = r0; r <= r1; r++) {
      const off = r & 1 ? CELL_W / 2 : 0;
      const q0 = Math.floor((x - rad - off) / CELL_W) - 1;
      const q1 = Math.ceil((x + rad - off) / CELL_W) + 1;
      for (let q = q0; q <= q1; q++) {
        const cx = q * CELL_W + off;
        const cy = r * ROW_H;
        const d = Math.hypot(cx - x, cy - y);
        if (d <= rad) fn(q, r, cx, cy, d);
      }
    }
  }

  private light(q: number, r: number, cx: number, cy: number, v: number) {
    const key = `${q},${r}`;
    const cur = this.cells.get(key);
    if (!cur) this.cells.set(key, { cx, cy, life: v });
    else if (cur.life < v) cur.life = v;
  }

  private cardRect() {
    const card = document.querySelector("[data-card]");
    if (!card) return null;
    const a = card.getBoundingClientRect();
    const b = this.cv.getBoundingClientRect();
    const k = this.W / (b.width || 1);
    return {
      l: (a.left - b.left) * k,
      t: (a.top - b.top) * k,
      r: (a.right - b.left) * k,
      b: (a.bottom - b.top) * k,
    };
  }

  /** A glint somewhere outside the card. */
  private spawn(t: number) {
    const card = this.cardRect();
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * this.W;
      const y = Math.random() * this.H;
      if (
        card &&
        x > card.l - 8 &&
        x < card.r + 8 &&
        y > card.t - 8 &&
        y < card.b + 8
      )
        continue;
      const r = Math.round(y / ROW_H);
      const off = r & 1 ? CELL_W / 2 : 0;
      const q = Math.round((x - off) / CELL_W);
      const cx = q * CELL_W + off;
      const cy = r * ROW_H;
      const a = (Math.PI / 180) * (60 * Math.floor(Math.random() * 6) - 90);
      this.sparks.push({
        cx,
        cy,
        gx: cx + SIDE * Math.cos(a),
        gy: cy + SIDE * Math.sin(a),
        glint: Math.random() < 0.5,
        t0: t,
        dur: 1600 + Math.random() * 1800,
        peak: 0.3 + Math.random() * 0.35,
      });
      return;
    }
  }

  private draw(t: number) {
    const { ctx, cv, dpr, ptr: p, grid } = this;
    if (!grid || !this.W) return;
    const dt = this.lastTime ? Math.min(0.05, (t - this.lastTime) / 1000) : 0;
    this.lastTime = t;
    const still = this.reduce.matches;

    // The light sits exactly under the cursor; only its strength eases.
    if (p.on) {
      p.x = p.tx;
      p.y = p.ty;
    }
    const target = p.on ? 1 : 0;
    p.amt = still
      ? target
      : p.amt + (target - p.amt) * Math.min(1, dt * (p.on ? 5 : 2.2));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = BASE_ALPHA;
    ctx.drawImage(grid, 0, 0);
    ctx.globalAlpha = 1;

    if (p.amt > 0.01) this.drawSpot();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (p.amt > 0.01) {
      const glow = ctx.createRadialGradient(
        p.x,
        p.y,
        0,
        p.x,
        p.y,
        RADIUS * 1.6
      );
      glow.addColorStop(0, `rgba(${HAZE},${(GLOW_ALPHA * p.amt).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${HAZE},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(
        p.x - RADIUS * 1.6,
        p.y - RADIUS * 1.6,
        RADIUS * 3.2,
        RADIUS * 3.2
      );
    }

    if (!still) {
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        const age = (t - rp.t) / 1000;
        if (age < 0) continue;
        const rad = age * 520;
        const maxR = 640;
        if (rad > maxR) {
          this.ripples.splice(i, 1);
          continue;
        }
        const strength = 0.85 * (1 - rad / maxR);
        this.near(rp.x, rp.y, rad + RIPPLE_WIDTH, (q, r, cx, cy, d) => {
          const off = Math.abs(d - rad);
          if (off < RIPPLE_WIDTH)
            this.light(q, r, cx, cy, strength * (1 - off / RIPPLE_WIDTH));
        });
      }

      if (t > this.nextSpark) {
        if (this.sparks.length < 48) this.spawn(t);
        this.nextSpark = t + (this.W < 700 ? 200 : 120) + Math.random() * 240;
      }
    }

    // Lit cells (ripples) fade out.
    const decay = dt * 0.9;
    ctx.lineWidth = 1;
    this.cells.forEach((c, key) => {
      c.life -= decay;
      if (c.life <= 0) {
        this.cells.delete(key);
        return;
      }
      ctx.beginPath();
      hexPath(ctx, c.cx, c.cy, SIDE - CELL_INSET);
      ctx.fillStyle = `rgba(${CELL},${(CELL_FILL * c.life).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${CELL_EDGE},${(CELL_STROKE * c.life).toFixed(3)})`;
      ctx.stroke();
    });

    for (let j = this.sparks.length - 1; j >= 0; j--) {
      const s = this.sparks[j];
      const k = (t - s.t0) / s.dur;
      if (k >= 1 || still) {
        this.sparks.splice(j, 1);
        continue;
      }
      const a = s.peak * Math.sin(Math.PI * k) ** 2;
      if (s.glint) {
        const g = ctx.createRadialGradient(
          s.gx,
          s.gy,
          0,
          s.gx,
          s.gy,
          GLINT_RADIUS
        );
        g.addColorStop(0, `rgba(${GLINT},${a.toFixed(3)})`);
        g.addColorStop(0.3, `rgba(${GLINT},${(a * 0.4).toFixed(3)})`);
        g.addColorStop(1, `rgba(${GLINT},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(
          s.gx - GLINT_RADIUS,
          s.gy - GLINT_RADIUS,
          2 * GLINT_RADIUS,
          2 * GLINT_RADIUS
        );
      } else {
        ctx.beginPath();
        hexPath(ctx, s.cx, s.cy, SIDE - CELL_INSET);
        ctx.fillStyle = `rgba(${CELL},${(CELL_FILL * a).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${CELL_EDGE},${(CELL_STROKE * a).toFixed(3)})`;
        ctx.stroke();
      }
    }
  }

  /** Brighter lattice inside a soft circle around the cursor. */
  private drawSpot() {
    const { ctx, dpr, ptr: p, grid, spot } = this;
    if (!grid) return;
    const sc = spot.getContext("2d")!;
    const Z = spot.width;
    const ox = Math.round((p.x - RADIUS) * dpr);
    const oy = Math.round((p.y - RADIUS) * dpr);

    // Copy the part of the cache under the circle (clamped: some engines
    // don't draw at all when the source rectangle leaves the image).
    const sx = Math.max(0, ox);
    const sy = Math.max(0, oy);
    const sw = Math.min(grid.width, ox + Z) - sx;
    const sh = Math.min(grid.height, oy + Z) - sy;
    sc.globalCompositeOperation = "source-over";
    sc.clearRect(0, 0, Z, Z);
    if (sw <= 0 || sh <= 0) return;
    sc.drawImage(grid, sx, sy, sw, sh, sx - ox, sy - oy, sw, sh);

    sc.globalCompositeOperation = "destination-in";
    const m = sc.createRadialGradient(Z / 2, Z / 2, 0, Z / 2, Z / 2, Z / 2);
    m.addColorStop(0, "rgba(0,0,0,1)");
    m.addColorStop(0.42, "rgba(0,0,0,0.5)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    sc.fillStyle = m;
    sc.fillRect(0, 0, Z, Z);

    ctx.globalAlpha = SPOT_ALPHA * p.amt;
    ctx.drawImage(spot, ox, oy);
    ctx.globalAlpha = 1;
  }
}

function hexPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number
) {
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 90);
    const x = cx + s * Math.cos(a);
    const y = cy + s * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

let hive: Hive | null = null;

document.addEventListener("astro:page-load", () => {
  if (hive) {
    hive.refreshPage();
    return;
  }
  const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-hive]");
  if (canvas && canvas.getContext("2d")) hive = new Hive(canvas);
});
