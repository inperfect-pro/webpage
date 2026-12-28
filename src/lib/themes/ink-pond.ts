import type { Point as Spot } from '../fireworks/layout.ts';
import { Field, Hairs, INDIGO, noise, Painting, random, Stroke, type Mark, type Point } from './ink-brush.ts';
import { MapStage } from './mapstage.ts';
import type { Link, Track } from './stage.ts';

const WATER = '#dbe1e3';
const INK = '#14181c';
const RED = '#d5321f';
const TAU = Math.PI * 2;

/** A mark on a canvas of its own, so that it can be faded and drawn again cheaply. */
class Kept {
	private far = 0;
	/** False when there was no time to paint as far as asked. */
	ready = true;
	constructor(
		private mark: Mark,
		private scale: number
	) {}
	draw(ctx: CanvasRenderingContext2D, k: number, alpha: number) {
		if (this.far < k) this.far = this.mark.advance(k, this.scale, performance.now() + 6);
		this.ready = this.far >= k;
		ctx.globalAlpha = alpha;
		this.mark.draw(ctx);
		ctx.globalAlpha = 1;
	}
}

/** A pond. Brush circles are the technologies, and koi carry the data along the strokes between them. */
export class InkPond extends MapStage {
	private pool?: Painting;
	private lanes: Kept[] = [];
	private rings = new Map<string, Kept>();
	private filled = 0;
	private queued = 0;
	private fresh = true;
	protected override largest = 38;

	protected override landscape() {
		const { w, h, r } = this;
		const scale = Math.min(2, devicePixelRatio || 1);
		this.lanes = this.tracks.map((t, i) => {
			const from = r * 1.25;
			const to = Math.max(from + 8, t.length - r * 1.35);
			const points = Array.from({ length: 9 }, (_, k): Point => {
				const p = t.at(from + ((to - from) * k) / 8);
				return [p.x, p.y, k === 8 ? 0.12 : 1 - k * 0.055];
			});
			return new Kept(new Stroke(points, { width: Math.max(8, r * 0.36), seed: 20 + i, ink: 0.85, dry: 0.66, wet: 0.08 }), scale);
		});
		this.rings = new Map(
			[...this.at].map(([id, p], i) => {
				const start = 1.9 + i * 0.7;
				const points = Array.from({ length: 19 }, (_, k): Point => {
					const a = start + (k / 18) * TAU * 0.95;
					const wide = r * (1.13 + 0.05 * Math.sin(k * 0.5 + i));
					return [p.x + Math.cos(a) * wide, p.y + Math.sin(a) * wide, k < 2 ? 0.8 + k * 0.2 : 1 - k * 0.032];
				});
				return [id, new Kept(new Stroke(points, { width: r * 0.32, seed: 50 + i, ink: 0.96, dry: 0.6, wet: 0.1 }), scale)];
			})
		);
		this.pool = new Painting(this.scenery(w, h), w, h, scale);
		// The first picture is painted while the reader watches.
		if (this.fresh && !this.still) for (const l of this.links) l.laid = 0;
		this.fresh = false;
	}

	/** Water with an uneven shore, and plants wherever nothing else is. */
	private scenery(w: number, h: number): Mark[] {
		const edge = Math.min(46, w * 0.06);
		const marks: Mark[] = [
			new Field(
				[0, 0, w, h],
				(x, y) => {
					const wave = noise(x / 170 + 3, y / 170 + 4) * edge * 1.15 + noise(x / 38, y / 38) * edge * 0.22;
					// Generously rounded corners
					const cx = Math.max(0, 1 - Math.min(x, w - x) / (edge * 5.5));
					const cy = Math.max(0, 1 - Math.min(y, h - y) / (edge * 3.6));
					const d = Math.min(x, w - x, y, h - y, (1 - Math.hypot(cx, cy)) * edge * 3.6) - wave * 0.75;
					if (d < 0) return 0;
					return Math.min(1, d / 2) * (0.055 + 0.035 * noise(x / 160, y / 40) + 0.2 * Math.exp(-d / 5) * noise(x / 40, y / 40 + 9) + 0.05 * Math.exp(-d / 40));
				},
				{ color: INDIGO, from: 0, to: 0.6 }
			)
		];
		const next = random(17);
		const busy = [
			...[...this.at.values()].flatMap((p) => [{ ...p, r: this.r * 1.9 }, { x: p.x, y: p.y + this.r * 1.8, r: this.r * 1.9 }]),
			...this.tracks.flatMap((t) => t.points.map((p) => ({ ...p, r: 30 })))
		];
		let made = 0;
		for (let n = 0; n < 300 && made < (w * h) / 36000; n++) {
			const s = 13 + next() * 15;
			const x = edge + s + next() * (w - 2 * (edge + s));
			const y = edge + s + next() * (h - 2 * (edge + s));
			if (busy.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + s)) continue;
			busy.push({ x, y, r: s * 0.8 });
			const from = 0.4 + next() * 0.4;
			if (made % 3 === 2) {
				// Three quick lines of open water
				for (let i = 0; i < 3; i++)
					marks.push(new Stroke([[x - s * (1.1 - i * 0.2), y + i * 7 - 7, 0.1], [x, y + i * 7 - 9, 1], [x + s * (1.3 - i * 0.3), y + i * 7 - 6, 0.05]], { width: 3.4, seed: made * 5 + i, ink: 0.42, dry: 0.6, wet: 0, color: INDIGO, from, to: from + 0.1 }));
			} else {
				// A lily pad with its cut
				const a = next() * TAU;
				const [seed, ink] = [300 + made * 3, 0.26 + next() * 0.22];
				marks.push(
					new Field(
						[x - s * 1.1, y - s * 0.75, s * 2.2, s * 1.5],
						(px, py) => {
							const [dx, dy] = [(px - x) / s, (py - y) / (s * 0.62)];
							const d = Math.hypot(dx, dy);
							const turn = Math.abs(((Math.atan2(dy, dx) - a + TAU * 1.5) % TAU) - Math.PI);
							const inside = Math.min((0.98 - 0.12 * noise(dx * 2 + seed, dy * 2) - d) * s, (turn - 0.24) * d * s);
							if (inside <= 0) return 0;
							const vein = Math.abs(Math.sin(turn * 4.5)) < 0.13 ? 0.7 : 1;
							return Math.min(1, inside) * ink * vein * (0.65 + 0.6 * noise(px / 9 + seed, py / 7) + 0.5 * Math.exp(-inside / 1.6));
						},
						{ from, to: from + 0.12, coarse: 2 }
					)
				);
			}
			made++;
		}
		// Reeds in two corners
		for (const [bx, dir] of [[edge * 1.1, 1], [w - edge * 1.1, -1]]) {
			const by = h - edge * 0.55;
			const tall = Math.min(120, h * 0.17);
			marks.push(
				new Hairs(
					Array.from({ length: 13 }, (_, i) => {
						const x = bx + dir * i * 5 * next();
						const l = tall * (0.45 + next() * 0.55);
						const lean = (next() - 0.35) * 40 * dir;
						return [x, by, x + lean * 0.2, by - l * 0.6, x + lean, by - l];
					}),
					{ width: 4, ink: 0.7, from: 0.6, to: 0.9 }
				)
			);
		}
		return marks;
	}

	/** Without motion there is no next frame, so ask for one until everything is painted. */
	override refresh() {
		super.refresh();
		if (!this.still) return;
		cancelAnimationFrame(this.queued);
		if (!this.pool?.done || [...this.lanes, ...this.rings.values()].some((k) => !k.ready)) this.queued = requestAnimationFrame(() => this.refresh());
	}

	/** One stroke after another, the way a hand would do it. */
	protected override step(dt: number) {
		const before = this.links.map((l) => l.laid);
		super.step(dt);
		this.filled = Math.min(1, this.filled + dt / 1.6);
		let ready = true;
		this.links.forEach((l, i) => {
			if (!l.due) return;
			if (!ready) l.laid = before[i];
			if (l.laid < 0.7) ready = false;
		});
	}

	protected override ground() {
		this.pool?.advance(this.still ? 1 : this.filled, 8);
		this.pool?.draw(this.ctx);
	}

	protected lane(_track: Track, l: Link, n: number) {
		if (l.laid <= 0) return;
		this.lanes[n].draw(this.ctx, l.due ? l.laid : 0, (l.live ? 0.62 : 0.3) * (l.due ? 1 : l.laid));
	}

	protected traveller(track: Track, _l: Link, n: number) {
		const count = Math.max(1, Math.round(track.length / 190));
		this.along(track, n, 44, count).forEach((p, i) => this.koi(p, (n + i) % 3 === 1, n * 3 + i));
	}

	/** Seen from above: a body that sways more towards the tail, with rings spreading behind it. */
	private koi(p: { x: number; y: number; angle: number; d: number; fade: number }, white: boolean, seed: number) {
		const { ctx } = this;
		const k = Math.max(0.82, Math.min(1.25, this.r / 28));
		ctx.save();
		ctx.translate(p.x, p.y);
		ctx.rotate(p.angle);
		ctx.scale(k, k);

		// Ripples open out in its wake.
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = '#2b4a6f';
		for (let i = 0; i < 3; i++) {
			const age = this.still ? (i + 0.5) / 3 : (this.time * 0.75 + i / 3 + seed * 0.13) % 1;
			ctx.globalAlpha = p.fade * (1 - age) * 0.75;
			ctx.beginPath();
			ctx.ellipse(-6 - age * 26, 0, 9 + age * 19, 7 + age * 15, 0, 0.75, TAU - 0.75);
			ctx.stroke();
		}

		ctx.globalAlpha = p.fade;
		const beat = this.still ? seed : p.d / 7 + seed;
		const sway = (x: number) => Math.sin(beat + x * 0.11) * (0.6 + (18 - x) * 0.11);
		const body = [[20, 0.5], [17, 4], [11, 6.3], [4, 6.8], [-4, 5.6], [-12, 3.4], [-19, 1.5]];
		const main = white ? '#fdfdfb' : RED;
		ctx.strokeStyle = INK;
		ctx.lineWidth = 1.3;
		ctx.fillStyle = main;
		// Fins
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(10, sway(10) + side * 5);
			ctx.quadraticCurveTo(7, sway(7) + side * 15, -1, sway(0) + side * 14);
			ctx.quadraticCurveTo(1, sway(2) + side * 8, 4, sway(4) + side * 5);
			ctx.fill();
			ctx.stroke();
		}
		// Tail
		const end = sway(-19);
		const flick = sway(-32);
		ctx.beginPath();
		ctx.moveTo(-17, end);
		ctx.quadraticCurveTo(-25, end - 2, -34, flick - 8);
		ctx.quadraticCurveTo(-29, flick, -33, flick + 8);
		ctx.quadraticCurveTo(-25, end + 2, -17, end);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		body.forEach(([x, half], i) => (i ? ctx.lineTo(x, sway(x) - half) : ctx.moveTo(x, sway(x) - half)));
		for (const [x, half] of [...body].reverse()) ctx.lineTo(x, sway(x) + half);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		// Patches
		ctx.fillStyle = white ? RED : '#fdfdfb';
		for (const [x, rx, ry, off] of white ? [[12, 5, 3.6, 0.6], [-2, 5.5, 3.4, -1.2], [-13, 3, 1.6, 0.4]] : [[2, 4.6, 2.6, 1.6], [-10, 3.4, 1.8, -0.8]]) {
			ctx.beginPath();
			ctx.ellipse(x, sway(x) + off, rx, ry, 0.2, 0, TAU);
			ctx.fill();
		}
		ctx.fillStyle = INK;
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.arc(16, sway(16) + side * 3, 1.1, 0, TAU);
			ctx.fill();
		}
		ctx.restore();
	}

	protected place(id: string, p: Spot, woke: number, hot: boolean) {
		const { ctx, r } = this;
		// Clear water inside the circle, a little darker while it is being talked about.
		ctx.fillStyle = PAPER_IN;
		ctx.beginPath();
		ctx.arc(p.x, p.y, r * 1.12, 0, TAU);
		ctx.fill();
		if (hot) {
			ctx.globalAlpha = 0.17 * woke;
			ctx.fillStyle = '#2b4a6f';
			ctx.beginPath();
			ctx.arc(p.x, p.y, r * (1.04 + (this.still ? 0 : Math.sin(this.time * 2) * 0.03)), 0, TAU);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		if (woke < 0.98) {
			ctx.globalAlpha = 0.35 * (1 - woke);
			ctx.lineWidth = 1.5;
			ctx.strokeStyle = INK;
			ctx.beginPath();
			ctx.arc(p.x, p.y, r * 1.12, 0, TAU);
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
		if (woke > 0.02) this.rings.get(id)?.draw(ctx, Math.min(1, woke * 1.03), Math.min(1, woke * 1.6));
		ctx.globalAlpha = 0.45 + woke * 0.55;
		this.logo(id, p.x, p.y, r * 1.12, INK);
		ctx.globalAlpha = 1;
		this.label(id, p.x, p.y + r * 1.42, `700 ${this.w < 500 ? 15 : 18}px "Shippori Mincho", serif`, INK, WATER);
	}
}

const PAPER_IN = '#eef1ef';

