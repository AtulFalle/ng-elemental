/** Points that drift, wrap at the edges, and are joined by a line when close. */

const MAX_PARTICLES = 160;
/** One particle per this many square px at density 1. */
const AREA = 9000;
const LINK = 110;
const REPEL = 120;
/** Links are drawn in this many opacity steps, one stroke call each. */
const STEPS = 4;

interface Particle {
  x: number;
  y: number;
  readonly vx: number;
  readonly vy: number;
  readonly radius: number;
}

export interface ElBackgroundPointer {
  readonly x: number;
  readonly y: number;
}

/** Same sequence on every load, so the pattern does not change between visits or snapshots. */
function sequence(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

export class ElParticleField {
  private particles: Particle[] = [];
  private width = 0;
  private height = 0;
  private grid = new Map<number, Particle[]>();

  get count(): number {
    return this.particles.length;
  }

  /** Fits the field to a new size. Points keep their relative place. */
  resize(width: number, height: number, density: number): void {
    const count = Math.min(
      MAX_PARTICLES,
      Math.round(((width * height) / AREA) * Math.max(density, 0)),
    );
    if (count !== this.particles.length) {
      const next = sequence(7);
      this.particles = Array.from({ length: count }, () => {
        const angle = next() * Math.PI * 2;
        const speed = 6 + next() * 10;
        return {
          x: next() * width,
          y: next() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1 + next() * 1.2,
        };
      });
    } else if (this.width && this.height) {
      for (const p of this.particles) {
        p.x *= width / this.width;
        p.y *= height / this.height;
      }
    }
    this.width = width;
    this.height = height;
  }

  /** Moves every point by `dt` ms; `pointer` pushes nearby ones away. */
  step(dt: number, speed: number, pointer: ElBackgroundPointer | null): void {
    const t = (Math.min(dt, 64) / 1000) * speed;
    const { width, height } = this;
    for (const p of this.particles) {
      p.x += p.vx * t;
      p.y += p.vy * t;
      if (pointer) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < REPEL) {
          const push = ((1 - d / REPEL) * dt * 0.12) / d;
          p.x += dx * push;
          p.y += dy * push;
        }
      }
      p.x = p.x < 0 ? p.x + width : p.x > width ? p.x - width : p.x;
      p.y = p.y < 0 ? p.y + height : p.y > height ? p.y - height : p.y;
    }
  }

  draw(ctx: CanvasRenderingContext2D, color: string, links: boolean): void {
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    if (links) {
      this.drawLinks(ctx);
    }
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (const p of this.particles) {
      ctx.moveTo(p.x + p.radius, p.y);
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** A grid of link-sized cells, so each point is compared with its neighbours only. */
  private drawLinks(ctx: CanvasRenderingContext2D): void {
    const columns = Math.ceil(this.width / LINK) + 1;
    this.grid.clear();
    const paths = Array.from({ length: STEPS }, () => new Path2D());
    for (const p of this.particles) {
      const column = Math.floor(p.x / LINK);
      const row = Math.floor(p.y / LINK);
      // Points already placed only, so each pair is seen once.
      for (let r = Math.max(row - 1, 0); r <= row + 1; r++) {
        for (let c = Math.max(column - 1, 0); c <= column + 1; c++) {
          for (const q of this.grid.get(r * columns + c) ?? []) {
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < LINK) {
              const path = paths[Math.floor((1 - d / LINK) * STEPS)];
              path?.moveTo(p.x, p.y);
              path?.lineTo(q.x, q.y);
            }
          }
        }
      }
      const key = row * columns + column;
      const cell = this.grid.get(key);
      if (cell) {
        cell.push(p);
      } else {
        this.grid.set(key, [p]);
      }
    }
    ctx.lineWidth = 1;
    paths.forEach((path, i) => {
      ctx.globalAlpha = ((i + 0.5) / STEPS) * 0.35;
      ctx.stroke(path);
    });
  }
}
