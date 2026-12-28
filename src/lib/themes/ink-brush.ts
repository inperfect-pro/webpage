/**
 * A small brush. Marks are worked out pixel by pixel from noise, so that bristles
 * run dry, edges bleed and ink pools where the brush rests. The same seed always
 * gives the same mark, and each mark can be painted a little at a time.
 */
export const PAPER = '#e6e9e6';
export type Rgb = [number, number, number];
export const SUMI: Rgb = [20, 24, 28];
export const INDIGO: Rgb = [43, 74, 111];
export const VERMILION: Rgb = [213, 50, 31];

/** x, y and how hard the brush is pressed, where 1 is its full width. */
export type Point = [number, number, number?];

export function random(seed: number) {
	let a = (seed * 2654435761) >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const table = new Float32Array(65536);
{
	const next = random(11);
	for (let i = 0; i < table.length; i++) table[i] = next();
}

/** Smooth noise from 0 to 1. */
export function noise(x: number, y: number) {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	let fx = x - xi;
	let fy = y - yi;
	fx *= fx * (3 - 2 * fx);
	fy *= fy * (3 - 2 * fy);
	const row = (yi & 255) << 8;
	const below = ((yi + 1) & 255) << 8;
	const l = xi & 255;
	const r = (xi + 1) & 255;
	const a = table[row + l];
	const c = table[below + l];
	const top = a + (table[row + r] - a) * fx;
	return top + (c + (table[below + r] - c) * fx - top) * fy;
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

/** Something that can be painted up to a point between 0 and 1. */
export interface Mark {
	/** When it is painted, as a share of the whole painting. */
	from: number;
	to: number;
	/** Paints on, until `until` (a performance.now time) at the latest. Returns how far it got. */
	advance(k: number, scale: number, until: number): number;
	draw(ctx: CanvasRenderingContext2D): void;
	/** Lets go of its own canvas once it has been copied to the painting. */
	release(): void;
}

/** A canvas of its own for one mark, holding a single colour in many strengths. */
class Sheet {
	readonly canvas = document.createElement('canvas');
	private ctx: CanvasRenderingContext2D;
	readonly data: Uint8ClampedArray;
	private image: ImageData;
	readonly w: number;
	readonly h: number;
	private dirty = [Infinity, Infinity, -1, -1];

	constructor(
		readonly x: number,
		readonly y: number,
		w: number,
		h: number,
		readonly scale: number,
		color: Rgb
	) {
		this.w = this.canvas.width = Math.max(1, Math.ceil(w * scale));
		this.h = this.canvas.height = Math.max(1, Math.ceil(h * scale));
		this.ctx = this.canvas.getContext('2d')!;
		this.image = this.ctx.createImageData(this.w, this.h);
		this.data = this.image.data;
		for (let i = 0; i < this.data.length; i += 4) {
			this.data[i] = color[0];
			this.data[i + 1] = color[1];
			this.data[i + 2] = color[2];
		}
	}

	/** Ink never gets lighter where a brush passes twice within one stroke. */
	put(ix: number, iy: number, strength: number) {
		const i = (iy * this.w + ix) * 4 + 3;
		const v = strength * 255;
		if (v > this.data[i]) this.data[i] = v;
	}
	touch(x0: number, y0: number, x1: number, y1: number) {
		const d = this.dirty;
		if (x0 < d[0]) d[0] = x0;
		if (y0 < d[1]) d[1] = y0;
		if (x1 > d[2]) d[2] = x1;
		if (y1 > d[3]) d[3] = y1;
	}
	flush() {
		const x = Math.max(0, Math.floor(this.dirty[0]));
		const y = Math.max(0, Math.floor(this.dirty[1]));
		const w = Math.min(this.w, Math.ceil(this.dirty[2]) + 1) - x;
		const h = Math.min(this.h, Math.ceil(this.dirty[3]) + 1) - y;
		if (w > 0 && h > 0) this.ctx.putImageData(this.image, 0, 0, x, y, w, h);
		this.dirty = [Infinity, Infinity, -1, -1];
	}
}

export interface Brush {
	/** Width in pixels at full pressure. */
	width: number;
	seed: number;
	color?: Rgb;
	/** Strength of the ink, 0 to 1. */
	ink?: number;
	/** 0 is a loaded brush, 1 one that has nearly run out. */
	dry?: number;
	/** How far the edges bleed into the paper, 0 to 1. */
	wet?: number;
	from?: number;
	to?: number;
}

/** One pull of the brush. */
export class Stroke implements Mark {
	from: number;
	to: number;
	readonly length: number;
	private xs: number[] = [];
	private ys: number[] = [];
	private ps: number[] = [];
	/** Direction and tightness of the turn at every sample. */
	private tx: number[] = [];
	private ty: number[] = [];
	private turn: number[] = [];
	private box: [number, number, number, number];
	private sheet?: Sheet;
	/** Distance painted so far. */
	private s = 0;
	private static readonly GAP = 2;

	constructor(
		points: Point[],
		private o: Brush
	) {
		this.from = o.from ?? 0;
		this.to = o.to ?? 1;
		// A smooth curve through the points, cut into even pieces.
		const G = Stroke.GAP;
		let carry = 0;
		let total = 0;
		let [px, py, pp] = [points[0][0], points[0][1], points[0][2] ?? 1];
		this.push(px, py, pp);
		for (let i = 0; i < points.length - 1; i++) {
			const a = points[Math.max(0, i - 1)];
			const b = points[i];
			const c = points[i + 1];
			const d = points[Math.min(points.length - 1, i + 2)];
			const n = Math.max(6, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
			for (let k = 1; k <= n; k++) {
				const t = k / n;
				const curve = (p0: number, p1: number, p2: number, p3: number) =>
					0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
				const x = curve(a[0], b[0], c[0], d[0]);
				const y = curve(a[1], b[1], c[1], d[1]);
				const e = t * t * (3 - 2 * t);
				const p = (b[2] ?? 1) + ((c[2] ?? 1) - (b[2] ?? 1)) * e;
				const leg = Math.hypot(x - px, y - py);
				let at = G - carry;
				while (at <= leg) {
					const f = at / leg;
					this.push(px + (x - px) * f, py + (y - py) * f, pp + (p - pp) * f);
					at += G;
				}
				carry = leg - (at - G);
				total += leg;
				[px, py, pp] = [x, y, p];
			}
		}
		this.push(px, py, pp);
		this.length = total;
		// The hand is never quite steady.
		const sway = Math.min(2.5, o.width * 0.06);
		for (let i = 0; i < this.xs.length; i++) {
			this.xs[i] += (noise(i / 14, o.seed * 3.7) - 0.5) * 2 * sway;
			this.ys[i] += (noise(i / 14, o.seed * 5.1 + 40) - 0.5) * 2 * sway;
		}
		const last = this.xs.length - 1;
		for (let i = 0; i <= last; i++) {
			const [b, a] = [Math.max(0, i - 3), Math.min(last, i + 3)];
			const [dx, dy] = [this.xs[a] - this.xs[b], this.ys[a] - this.ys[b]];
			const l = Math.hypot(dx, dy) || 1;
			this.tx.push(dx / l);
			this.ty.push(dy / l);
		}
		for (let i = 0; i <= last; i++) {
			const [b, a] = [Math.max(0, i - 1), Math.min(last, i + 1)];
			this.turn.push(Math.abs(this.tx[b] * this.ty[a] - this.ty[b] * this.tx[a]) / ((a - b || 1) * G));
		}
		const pad = (o.width / 2) * 1.6 + 4;
		const [x0, y0] = [Math.min(...this.xs) - pad, Math.min(...this.ys) - pad];
		this.box = [x0, y0, Math.max(...this.xs) + pad - x0, Math.max(...this.ys) + pad - y0];
	}

	private push(x: number, y: number, p: number) {
		this.xs.push(x);
		this.ys.push(y);
		this.ps.push(p);
	}

	advance(k: number, scale: number, until: number) {
		const { o } = this;
		const [bx, by, bw, bh] = this.box;
		const sheet = (this.sheet ??= new Sheet(bx, by, bw, bh, scale, o.color ?? SUMI));
		const { ink = 0.9, dry = 0.3, wet = 0.2, seed } = o;
		const L = this.length;
		const end = L * k;
		const half = o.width / 2;
		const bleed = 0.12 + wet * 0.4;
		const last = this.xs.length - 1;
		const ox = seed * 13.7;
		const blunt = this.ps[last] > 0.3;
		const soft = 0.55 / scale + wet * 0.8;
		let turns = 0;
		while (this.s < end) {
			if ((++turns & 31) === 0 && performance.now() > until) break;
			const s = this.s;
			const f = Math.min(last - 1e-6, s / Stroke.GAP);
			const i = Math.floor(f);
			const t = f - i;
			const cx = this.xs[i] + (this.xs[i + 1] - this.xs[i]) * t;
			const cy = this.ys[i] + (this.ys[i + 1] - this.ys[i]) * t;
			let tx = this.tx[i] + (this.tx[i + 1] - this.tx[i]) * t;
			let ty = this.ty[i] + (this.ty[i + 1] - this.ty[i]) * t;
			const tl = Math.hypot(tx, ty) || 1;
			tx /= tl;
			ty /= tl;
			const turn = Math.max(this.turn[i], this.turn[i + 1]);

			const p = this.ps[i] + (this.ps[i + 1] - this.ps[i]) * t;
			let hw = half * p * (0.9 + 0.2 * noise(s / 24, ox));
			const cap = Math.max(1, hw * 0.75);
			if (s < cap && this.ps[0] > 0.3) hw *= Math.sqrt(1 - (1 - s / cap) ** 2);
			hw = Math.max(0.4, hw);
			const reach = hw * (1 + bleed) + 1;
			const n = Math.ceil((2 * reach * scale) / 0.7);
			// How much ink the brush still carries here.
			const load = 1.3 - dry * (0.45 + 0.75 * (s / L)) + (p - 0.8) * 0.25;
			const pool = 1 + 0.25 * Math.exp(-s / (half + 4)) + (blunt ? 0.2 * Math.exp((s - L) / (half * 0.6 + 2)) : 0);
			for (let j = 0; j <= n; j++) {
				const off = -reach + (2 * reach * j) / n;
				const ix = Math.floor((cx - ty * off - bx) * scale);
				const iy = Math.floor((cy + tx * off - by) * scale);
				if (ix < 0 || iy < 0 || ix >= sheet.w || iy >= sheet.h) continue;
				// Measure from the middle of the pixel, which keeps thin lines smooth.
				const dx = (ix + 0.5) / scale + bx - cx;
				const dy = (iy + 0.5) / scale + by - cy;
				// Where this pixel is on the sheet, for whatever belongs to the paper and not to the brush
				const gx = ix / scale + bx;
				const gy = iy / scale + by;
				const v = (dy * tx - dx * ty) / hw;
				const ss = s + dx * tx + dy * ty;
				const av = v < 0 ? -v : v;
				const side = v < 0 ? 0 : 50;
				const rough = 0.97 - (0.08 + dry * 0.13) * noise(gx / 6 + ox, gy / 6 + side) - Math.min(0.12, 0.9 / hw) * noise(gx * 0.7, gy * 0.7);
				const inside = clamp(((rough - av) * hw) / soft + 0.5);
				let a = 0;
				if (inside > 0) {
					const bristle = noise((v * hw) / 1.35 + ox, ss / (46 + half * 2.5) + seed);
					const tooth = noise(gx * 0.75, gy * 0.75);
					const m = ((dry > 0.05 ? bristle * 0.7 : 0.3) + tooth * 0.3 - 0.5) * 1.55 + 0.5;
					let held = load;
					// Bristles leave the paper one by one at the end.
					if (blunt) held -= clamp((ss - L + hw * (0.3 + 1.1 * noise(v * hw * 0.5 + ox, seed))) / (hw * 0.5 + 1)) * 1.6;
					const cover = clamp((held - m) / 0.24);
					const rim = clamp((av - 0.66) / 0.3) * (0.1 + wet * 0.3);
					const cloud = 0.7 + 0.5 * noise(ss / 60 + ox, v * 1.3 + seed) - 0.1 * bristle;
					a = ink * inside * cover * cloud * pool * (1 + rim);
				}
				// A pale halo where water has carried the ink into the paper.
				if (wet > 0 && av > rough - 0.1) {
					const h = clamp(1 - (av - rough) / bleed);
					a = Math.max(a, ink * wet * 0.34 * h * h * (0.4 + noise(gx / 8 + ox, gy / 8)) * clamp(load));
				}
				if (a > 0.004) sheet.put(ix, iy, a > 1 ? 1 : a);
			}
			sheet.touch((cx - reach - bx) * scale - 1, (cy - reach - by) * scale - 1, (cx + reach - bx) * scale + 1, (cy + reach - by) * scale + 1);
			this.s += 0.72 / scale / (1 + hw * turn);
		}
		sheet.flush();
		return this.s >= L ? 1 : this.s / L;
	}

	draw(ctx: CanvasRenderingContext2D) {
		const s = this.sheet;
		if (s) ctx.drawImage(s.canvas, s.x, s.y, s.w / s.scale, s.h / s.scale);
	}
	release() {
		this.sheet = undefined;
	}
}

/** An area of wash. `tone` gives its strength at a point, and it is laid on sideways. */
export class Field implements Mark {
	from: number;
	to: number;
	private sheet?: Sheet;
	private col = 0;
	constructor(
		private box: [number, number, number, number],
		private tone: (x: number, y: number) => number,
		private o: { color?: Rgb; from?: number; to?: number; leftwards?: boolean; coarse?: number } = {}
	) {
		this.from = o.from ?? 0;
		this.to = o.to ?? 1;
	}

	advance(k: number, scale: number, until: number) {
		const [x, y, w, h] = this.box;
		// Washes are soft, so they don't need every pixel of a dense screen.
		const sheet = (this.sheet ??= new Sheet(x, y, w, h, Math.min(scale, this.o.coarse ?? 1), this.o.color ?? SUMI));
		const end = Math.ceil(sheet.w * k);
		const start = this.col;
		while (this.col < end) {
			if ((this.col & 7) === 0 && performance.now() > until) break;
			const ix = this.o.leftwards ? sheet.w - 1 - this.col : this.col;
			const cx = x + (ix + 0.5) / sheet.scale;
			for (let iy = 0; iy < sheet.h; iy++) {
				const a = this.tone(cx, y + (iy + 0.5) / sheet.scale);
				if (a > 0.004) sheet.put(ix, iy, a > 1 ? 1 : a);
			}
			this.col++;
		}
		if (this.col > start) {
			const [a, b] = this.o.leftwards ? [sheet.w - this.col, sheet.w - start] : [start, this.col];
			sheet.touch(a, 0, b, sheet.h);
			sheet.flush();
		}
		return this.col / sheet.w;
	}

	draw(ctx: CanvasRenderingContext2D) {
		const s = this.sheet;
		if (!s || !this.col) return;
		const slice = (from: number, n: number) => {
			const sx = this.o.leftwards ? s.w - from - n : from;
			if (n > 0) ctx.drawImage(s.canvas, sx, 0, n, s.h, s.x + sx / s.scale, s.y, n / s.scale, s.h / s.scale);
		};
		if (this.col >= s.w) return slice(0, s.w);
		// The wet front fades out instead of ending in a straight line.
		const steps = 16;
		const n = Math.min(12, Math.ceil(this.col / steps));
		const solid = Math.max(0, this.col - n * steps);
		slice(0, solid);
		const alpha = ctx.globalAlpha;
		for (let i = 0; i < steps; i++) {
			ctx.globalAlpha = alpha * (1 - (i + 1) / (steps + 1));
			slice(solid + i * n, Math.min(n, this.col - solid - i * n));
		}
		ctx.globalAlpha = alpha;
	}
	release() {
		this.sheet = undefined;
	}
}

/** A drop of ink: a round pool with frayed edges, and specks thrown around it. */
export function blot(
	x: number,
	y: number,
	r: number,
	o: { seed: number; ink?: number; color?: Rgb; from?: number; to?: number; splash?: number; fray?: number; flat?: number }
) {
	const { seed, ink = 0.9, splash = 0, fray = 0.3, flat = 1 } = o;
	const next = random(seed);
	const specks = Array.from({ length: splash }, () => {
		const a = next() * Math.PI * 2;
		const d = r * (1.05 + next() * 0.75);
		return [x + Math.cos(a) * d, y + Math.sin(a) * d * flat, r * (0.02 + next() ** 3 * 0.13)];
	});
	const m = splash ? 2 : 1.5;
	return new Field(
		[x - r * m, y - r * m * flat, r * 2 * m, r * 2 * m * flat],
		(px, py) => {
			const dx = px - x;
			const dy = (py - y) / flat;
			const d = Math.hypot(dx, dy) || 1e-6;
			const [c, s] = [dx / d, dy / d];
			const edge = r * (1 - fray * 0.6 + fray * noise(c * 1.6 + seed * 7, s * 1.6 + 30) + fray * 0.35 * noise(c * 7 + seed, s * 7 + 60));
			let a = 0;
			const inside = clamp((edge - d) / 1.2 + 0.5);
			if (inside > 0) {
				const rim = Math.exp((d - edge) / (r * 0.07 + 1)) * 0.22;
				a = ink * inside * (0.74 + 0.3 * noise(px / (r * 0.5) + seed, py / (r * 0.5)) + rim);
			}
			a = Math.max(a, ink * 0.25 * clamp(1 - (d - edge) / (r * 0.16)) ** 2 * (0.3 + noise(px / 5, py / 5)));
			for (const q of specks) {
				const g = q[2] - Math.hypot(px - q[0], py - q[1]);
				if (g > -0.7) a = Math.max(a, ink * clamp(g + 0.7));
			}
			return a;
		},
		{ color: o.color, from: o.from, to: o.to, coarse: 2 }
	);
}

/**
 * Hills in mist: strongest along the ridge and gone by the foot.
 * `rock` adds the chopped marks that give a near mountain its faces.
 */
export function hills(
	x0: number,
	x1: number,
	ridge: (x: number) => number,
	o: { ink: number; depth: number; seed: number; rock?: number; /** Width over which both ends thin out */ feather?: number; color?: Rgb; from?: number; to?: number; leftwards?: boolean }
) {
	const { ink, depth, seed, rock = 0, feather = 60 } = o;
	let top = Infinity;
	let low = -Infinity;
	for (let x = x0; x <= x1; x += 3) {
		const y = ridge(x);
		top = Math.min(top, y);
		low = Math.max(low, y);
	}
	// The ridge is asked for column by column, so one value is enough to remember.
	let at = NaN;
	let y0 = 0;
	let lean = 0;
	let ends = 1;
	return new Field(
		[x0, top - 3, x1 - x0, low - top + depth * 2.6],
		(x, y) => {
			if (x !== at) {
				at = x;
				y0 = ridge(x);
				lean = clamp((ridge(x + 16) - ridge(x - 16)) / 46, -1, 1);
				const e = clamp(Math.min(x - x0, x1 - x) / feather);
				ends = e * e * (3 - 2 * e);
			}
			const d = y - y0;
			if (d < -1) return 0;
			const fall = Math.exp(-d / depth) * clamp(1.6 - d / (depth * 1.6));
			let a = ink * fall * (0.6 + 0.65 * noise(x / 85 + seed, y / 55) + 0.12 * noise(x / 1.6, y / 1.6)) * (1 + lean * 0.3 * (rock ? 1 : 0.4));
			a += ink * 0.42 * Math.exp(-d / 2.4) * noise(x / 26 + seed, 7);
			if (rock) {
				// Short slanted cuts, thicker on the side away from the light
				const bent = noise(x / 34 + seed, y / 34) * 26;
				const cut = noise((x + d * 0.22 + bent) / 5.5 + seed, (d + bent) / 17) * 0.6 + noise((x - d * 0.16) / 2.4, d / 9 + seed) * 0.4;
				const face = noise(x / 30 + seed * 3, y / 46);
				a += rock * fall * clamp((cut - 0.6 + face * 0.2 + lean * 0.1) * 4.5) * (0.5 + lean * 0.35) * 0.85;
			}
			return a * clamp(d + 1) * ends;
		},
		o
	);
}

/** Peaks as x, height above the base, and width. Steep, the way old scrolls like them. */
export const ridge = (base: number, peaks: [number, number, number][], rough: number, seed: number) => (x: number) => {
	let up = 0;
	// Ledges: the slope stops and starts on its way down.
	const step = (noise(x / 15, seed + 5) - 0.5) * 0.24 + (noise(x / 5, seed + 25) - 0.5) * 0.06;
	for (const [px, h, w] of peaks) {
		const t = Math.abs(Math.abs(x - px) / w + step * Math.min(1, Math.abs(x - px) / (w * 0.4)));
		up = Math.max(up, h / (1 + t ** 2.2 * 1.6));
	}
	return base - up - (noise(x / 46, seed) - 0.5) * rough * 1.6 - (noise(x / 13, seed + 9) - 0.5) * rough * 0.6 - (noise(x / 4, seed + 17) - 0.5) * rough * 0.14;
};

/** Many fine pointed lines at once, such as needles and grass: start, bend and tip. */
export class Hairs implements Mark {
	from: number;
	to: number;
	private k = 0;
	constructor(
		private lines: [number, number, number, number, number, number][],
		private o: { width: number; ink: number; color?: Rgb; from?: number; to?: number }
	) {
		this.from = o.from ?? 0;
		this.to = o.to ?? 1;
	}
	advance(k: number) {
		return (this.k = Math.max(k, this.k));
	}
	draw(ctx: CanvasRenderingContext2D) {
		const { width, ink, color = SUMI } = this.o;
		const n = this.k * this.lines.length;
		ctx.fillStyle = `rgb(${color.join(' ')} / ${ink})`;
		for (let i = 0; i < n; i++) {
			const [x, y, mx, my, tx, ty] = this.lines[i];
			const l = Math.hypot(tx - x, ty - y) || 1;
			const half = width * (0.35 + 0.3 * table[(i * 97) & 65535]);
			const nx = (-(ty - y) / l) * half;
			const ny = ((tx - x) / l) * half;
			ctx.beginPath();
			ctx.moveTo(x + nx * 0.6, y + ny * 0.6);
			ctx.quadraticCurveTo(mx + nx, my + ny, tx, ty);
			ctx.quadraticCurveTo(mx - nx, my - ny, x - nx * 0.6, y - ny * 0.6);
			ctx.fill();
		}
	}
	release() {}
}

/** Marks in order, with everything that has dried kept on one canvas. */
export class Painting {
	private dry = document.createElement('canvas');
	private ctx: CanvasRenderingContext2D;
	private waiting: Mark[];
	private active: Mark[] = [];
	private ended = false;

	constructor(
		marks: Mark[],
		private w: number,
		private h: number,
		private scale = Math.min(2, devicePixelRatio || 1)
	) {
		this.dry.width = Math.max(1, Math.round(w * scale));
		this.dry.height = Math.max(1, Math.round(h * scale));
		this.ctx = this.dry.getContext('2d')!;
		this.ctx.scale(scale, scale);
		this.waiting = [...marks].sort((a, b) => a.from - b.from);
	}

	get done() {
		return this.ended;
	}

	/** Paints up to `p` (0 to 1) but stops after `budget` milliseconds. True if anything changed. */
	advance(p: number, budget = 9) {
		if (this.ended) return false;
		const until = performance.now() + budget;
		while (this.waiting.length && this.waiting[0].from < p) this.active.push(this.waiting.shift()!);
		if (!this.active.length) return false;
		this.active = this.active.filter((m) => {
			if (performance.now() > until) return true;
			const k = clamp((p - m.from) / (m.to - m.from || 1e-6));
			if (m.advance(k, this.scale, until) < 1) return true;
			m.draw(this.ctx);
			m.release();
			return false;
		});
		this.ended = !this.active.length && !this.waiting.length;
		return true;
	}

	draw(ctx: CanvasRenderingContext2D) {
		ctx.drawImage(this.dry, 0, 0, this.w, this.h);
		for (const m of this.active) m.draw(ctx);
	}
}
