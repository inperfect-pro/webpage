import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
export const RED = '#c8102e';
export const rnd = (n: number) => {
	const v = Math.sin(n * 127.1 + 3.7) * 43758.5453;
	return v - Math.floor(v);
};
const grey = (v: number, a = 1) => `rgb(${v} ${v} ${v} / ${a})`;

/** The slats throw bars this far apart, and rise this much for every pixel to the right. */
export const slats = (h: number) => Math.round(Math.max(46, Math.min(84, h * 0.082)));
export const SLOPE = 0.2;

/** What the page tells the drawing about itself, in pixels from the top left. */
export interface Copy {
	right: number;
	bottom: number;
	/** The full stop of the title, where the string is pinned. */
	dot: { x: number; y: number };
	/** The middle of the left margin. */
	margin: number;
	/** Where the string leaves for the rest of the page. */
	thread: number;
}

interface Drop {
	x: number;
	y: number;
	v: number;
	r: number;
	/** Drops hold still for a moment, then run. */
	wait: number;
	seed: number;
}

/** The detective's office at night: rain on the window, blinds on the wall, and a man with a string. */
export class Office extends Stage {
	private copy?: Copy;
	private win = { x: 0, y: 0, w: 1, h: 1 };
	private man = { x: 0, y: 0, k: 1 };
	private city = document.createElement('canvas');
	private front = document.createElement('canvas');
	private puff = document.createElement('canvas');
	private drops: Drop[] = [];
	private sign = { x: 0, y: 0, s: 1 };
	private aim = { x: 0, y: 0 };
	private lean = { x: 0, y: 0 };
	private raining = true;
	private wet = 1;
	private flash = 0;
	private storm = 7;
	/** Tells the page how far the bars of light have moved. */
	onshift?: (y: number) => void;

	around(copy: Copy) {
		this.copy = copy;
		if (this.w <= 1) return;
		this.arrange();
		this.refresh();
	}

	steer(x: number, y: number) {
		this.aim = { x, y };
	}

	rain(on: boolean) {
		this.raining = on;
	}

	private get shift() {
		return this.lean.y * 16 - this.lean.x * 12;
	}

	protected override arrange() {
		const { w, h } = this;
		const c = this.copy ?? { right: w * 0.6, bottom: h * 0.6, dot: { x: w * 0.4, y: h * 0.5 }, margin: 10, thread: w - 20 };
		const beside = w - c.right > 330;
		if (beside) {
			const edge = Math.max(w * 0.045, 24);
			const ww = Math.min((w - c.right - edge) * 0.95, h * 0.82);
			this.win = { x: w - edge - ww, y: h * 0.1, w: ww, h: h * 0.76 };
		} else {
			const top = Math.min(c.bottom + 26, h - 180);
			this.win = { x: w * 0.06, y: top, w: Math.min(w * 0.84, 760), h: (h - top) * 0.86 };
			this.win.x = Math.max(w * 0.06, (w - this.win.w) / 2);
		}
		const { win } = this;
		const top = win.y + win.h * (beside ? 0.27 : 0.17);
		this.man = { x: win.x + win.w * (beside ? 0.66 : 0.7), y: top, k: (h - top) / 268 };
		this.paint(this.city, win.w, win.h, (g) => this.skyline(g, win.w, win.h));
		this.paint(this.front, w, h, (g) => this.furniture(g));
		this.paint(this.puff, 256, 256, (g) => {
			const s = g.createRadialGradient(128, 128, 0, 128, 128, 128);
			s.addColorStop(0, grey(255, 0.5));
			s.addColorStop(0.5, grey(255, 0.16));
			s.addColorStop(1, grey(255, 0));
			g.fillStyle = s;
			g.fillRect(0, 0, 256, 256);
		});
		const count = Math.min(70, Math.round((win.w * win.h) / 5200));
		this.drops = Array.from({ length: count }, (_, i) => this.drop(i, rnd(i + 90) * win.h));
	}

	private drop(seed: number, y: number): Drop {
		return { x: rnd(seed) * this.win.w, y, v: 40 + rnd(seed + 1) * 130, r: 1.1 + rnd(seed + 2) * 1.9, wait: rnd(seed + 3) * 1.6, seed };
	}

	private paint(canvas: HTMLCanvasElement, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
		const dpr = Math.min(2, devicePixelRatio || 1);
		canvas.width = Math.max(1, Math.round(w * dpr));
		canvas.height = Math.max(1, Math.round(h * dpr));
		const g = canvas.getContext('2d')!;
		g.scale(dpr, dpr);
		draw(g);
	}

	/** Three rows of buildings in the fog, seen through wet glass. */
	private skyline(g: CanvasRenderingContext2D, w: number, h: number) {
		const sky = g.createLinearGradient(0, 0, 0, h);
		sky.addColorStop(0, '#2b2b2b');
		sky.addColorStop(0.5, '#8d8d8d');
		sky.addColorStop(0.8, '#bdbdbd');
		sky.addColorStop(1, '#6e6e6e');
		g.fillStyle = sky;
		g.fillRect(0, 0, w, h);
		const rows = [
			{ tone: 118, top: 0.34, wide: 0.1, lit: 0.12 },
			{ tone: 70, top: 0.5, wide: 0.14, lit: 0.22 },
			{ tone: 26, top: 0.64, wide: 0.2, lit: 0.3 }
		];
		rows.forEach((row, r) => {
			let x = -w * 0.04;
			for (let i = 0; x < w; i++) {
				const seed = r * 40 + i;
				const bw = w * row.wide * (0.7 + rnd(seed) * 0.7);
				const y = h * (row.top + (rnd(seed + 7) - 0.5) * 0.24);
				g.fillStyle = grey(row.tone);
				g.fillRect(x, y, bw, h);
				// Setbacks, water tanks and masts, as on old brick towers
				if (rnd(seed + 3) > 0.45) g.fillRect(x + bw * 0.22, y - h * 0.05, bw * 0.56, h * 0.06);
				if (rnd(seed + 5) > 0.55) g.fillRect(x + bw * 0.48, y - h * 0.13, 1.6, h * 0.1);
				if (r === 2 && rnd(seed + 9) > 0.5) {
					g.beginPath();
					g.moveTo(x + bw * 0.6, y - h * 0.035);
					g.lineTo(x + bw * 0.7, y - h * 0.06);
					g.lineTo(x + bw * 0.8, y - h * 0.035);
					g.lineTo(x + bw * 0.8, y);
					g.lineTo(x + bw * 0.6, y);
					g.fill();
				}
				const cell = Math.max(7, w * 0.019) * (0.8 + r * 0.25);
				for (let yy = y + cell; yy < h; yy += cell * 1.7)
					for (let xx = x + cell * 0.8, n = 0; xx < x + bw - cell; xx += cell * 1.25, n++) {
						const chance = rnd(seed * 31 + yy * 0.7 + n * 5.3);
						if (chance > row.lit) continue;
						g.fillStyle = grey(235, 0.35 + (chance / row.lit) * 0.6);
						g.fillRect(xx, yy, cell * 0.5, cell * 0.85);
					}
				x += bw + (r === 0 ? 0 : w * 0.012);
			}
			// Fog settles between the rows
			const fog = g.createLinearGradient(0, h * 0.5, 0, h);
			fog.addColorStop(0, grey(190, 0));
			fog.addColorStop(1, grey(190, 0.22 - r * 0.07));
			g.fillStyle = fog;
			g.fillRect(0, 0, w, h);
		});
		const s = Math.min(w * 0.085, h * 0.062);
		this.sign = { x: w * 0.17, y: h * 0.31, s };
		g.fillStyle = '#0c0c0c';
		g.fillRect(this.sign.x - s * 0.62, this.sign.y - s * 0.25, s * 1.24, s * 5.6);
		g.fillRect(this.sign.x + s * 0.6, this.sign.y + s * 4.6, s * 1.5, 3);
		g.fillRect(this.sign.x + s * 2.1, this.sign.y + s * 3.4, s * 2.6, h);
		// Beads of water that never run
		for (let i = 0; i < 170; i++) {
			const x = rnd(i + 300) * w;
			const y = rnd(i + 700) * h;
			const r = 0.6 + rnd(i + 900) * 1.7;
			g.fillStyle = grey(20, 0.35);
			g.beginPath();
			g.arc(x, y, r, 0, TAU);
			g.fill();
			g.fillStyle = grey(255, 0.55);
			g.fillRect(x - r * 0.5, y - r * 0.5, r * 0.7, r * 0.7);
		}
	}

	/** The window frame, the blind, the sill and the man, all of it black against the glass. */
	private furniture(g: CanvasRenderingContext2D) {
		const { x, y, w, h } = this.win;
		const bar = Math.max(5, w * 0.018);
		g.fillStyle = '#090909';
		g.fillRect(x - bar * 2.4, y - bar * 2.4, w + bar * 4.8, bar * 2.4);
		g.fillRect(x - bar * 2.4, y, bar * 2.4, h);
		g.fillRect(x + w, y, bar * 2.4, h);
		g.fillRect(x + w * 0.5 - bar / 2, y, bar, h);
		g.fillRect(x, y + h * 0.48, w, bar);
		g.strokeStyle = grey(92);
		g.lineWidth = 1;
		g.strokeRect(x - bar * 2.4 + 0.5, y - bar * 2.4 + 0.5, w + bar * 4.8, h + bar * 2.4);
		g.strokeStyle = grey(150, 0.6);
		g.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
		// The blind, half pulled up
		const gap = Math.max(7, h * 0.022);
		for (let i = 0; i < 9; i++) {
			const yy = y + i * gap;
			g.fillStyle = '#0d0d0d';
			g.fillRect(x, yy, w, gap * 0.62);
			g.fillStyle = grey(165, 0.5);
			g.fillRect(x, yy + gap * 0.62, w, 1);
		}
		g.fillStyle = '#080808';
		g.fillRect(x, y + gap * 9, w, gap * 0.9);
		g.strokeStyle = grey(30);
		g.beginPath();
		for (const at of [0.12, 0.88]) {
			g.moveTo(x + w * at, y);
			g.lineTo(x + w * at, y + gap * 9);
		}
		g.moveTo(x + w * 0.93, y + gap * 9);
		g.lineTo(x + w * 0.93, y + h * 0.6);
		g.stroke();
		// Sill, wall below it, and what he keeps on the sill
		const sill = g.createLinearGradient(0, y + h, 0, this.h);
		sill.addColorStop(0, '#0a0a0a');
		sill.addColorStop(1, '#000');
		g.fillStyle = sill;
		g.fillRect(x - bar * 4, y + h, w + bar * 8, this.h - y - h);
		g.fillStyle = grey(120);
		g.fillRect(x - bar * 4, y + h, w + bar * 8, 1.5);
		this.telephone(g, x + w * 0.17, y + h, Math.min(w, h * 1.1) / 420);
		this.detective(g);
	}

	private telephone(g: CanvasRenderingContext2D, x: number, y: number, k: number) {
		g.save();
		g.translate(x, y);
		g.scale(k, k);
		const body = new Path2D(
			'M-44 0Q-42 -16 -28 -24Q-20 -30 -20 -42H20Q20 -30 28 -24Q42 -16 44 0ZM-52 -44Q-56 -62 -34 -62Q0 -70 34 -62Q56 -62 52 -44Q50 -36 38 -38Q26 -38 27 -48Q0 -54 -27 -48Q-26 -38 -38 -38Q-50 -36 -52 -44Z'
		);
		g.translate(-1.5, -1.5);
		g.fillStyle = grey(140);
		g.fill(body);
		g.translate(1.5, 1.5);
		g.fillStyle = '#070707';
		g.fill(body);
		g.strokeStyle = grey(95);
		g.lineWidth = 2;
		g.beginPath();
		g.arc(0, -19, 13, 0, TAU);
		g.stroke();
		g.restore();
	}

	private detective(g: CanvasRenderingContext2D) {
		const { x, y, k } = this.man;
		const coat = new Path2D(
			'M-10 62Q-24 74 -32 81Q-50 90 -50 114L-46 166Q-44 176 -48 186L-66 330H78L58 188Q53 177 55 167Q66 120 57 100Q50 84 33 77L29 42Q22 50 8 56Z'
		);
		const head = new Path2D('M-26 12L-27 24Q-29 30 -37 39Q-38 43 -31 44Q-33 47 -32.5 49L-30 50.5Q-32.5 52 -31 55Q-30 57 -31 60Q-31 67 -23 68Q-12 69 -4 63L4 84L30 80L28 12Z');
		const hat = new Path2D(
			'M-50 23Q-52 16 -39 14Q-30 12 -26 9L-22 -15Q-18 -26 -6 -21Q4 -16 14 -21Q25 -23 27 -8L30 8Q41 8 47 1Q52 3 45 12Q31 21 0 18Q-30 18 -50 23Z'
		);
		const arm = new Path2D('M-30 88Q-52 92 -60 112L-78 142L-108 126L-116 147L-78 168Q-66 172 -58 162L-30 128Z');
		const hand = new Path2D('M-109 127L-121 122Q-133 118 -137 123L-131 127L-139 129Q-141 133 -134 134L-127 141L-115 146Z');
		const all = [coat, head, arm, hand, hat];
		g.save();
		g.translate(x, y);
		g.scale(k, k);
		g.lineJoin = 'round';
		// The window rims him with light, more on the side he faces
		for (const [dx, dy, tone] of [
			[-1.3, -0.9, 215],
			[1.1, -0.7, 130]
		]) {
			g.save();
			g.translate(dx, dy);
			g.fillStyle = grey(tone);
			all.forEach((p) => g.fill(p));
			g.restore();
		}
		g.fillStyle = '#050505';
		all.forEach((p) => g.fill(p));
		// Collar, belt, seams and hat band, barely there
		g.strokeStyle = grey(78);
		g.lineWidth = 1.2;
		g.stroke(new Path2D('M-12 58L-20 84L4 116L24 82L29 44M4 116L0 168M-46 167H55M-48 186H57M0 186L-8 330M42 104Q50 140 44 172M20 206L44 200M-32 92Q-34 116 -31 128M-104 129L-111 148'));
		g.strokeStyle = grey(96);
		g.lineWidth = 4.5;
		g.stroke(new Path2D('M-24.5 3Q2 9 28.5 2'));
		g.restore();
	}

	/** The fingertips. The string runs through them. */
	private get hand() {
		const { x, y, k } = this.man;
		return { x: x - 137 * k, y: y + 126 * k };
	}

	protected override step(dt: number) {
		super.step(dt);
		const ease = 1 - Math.exp(-3 * dt);
		this.lean.x += (this.aim.x - this.lean.x) * ease;
		this.lean.y += (this.aim.y - this.lean.y) * ease;
		this.wet += ((this.raining ? 1 : 0) - this.wet) * (1 - Math.exp(-2.5 * dt));
		this.onshift?.(this.shift);
		this.storm -= dt * (this.raining ? 1 : 0);
		if (this.storm < 0) this.storm = 13 + rnd(this.time) * 12;
		// One soft swell of light that dies away, never a strobe
		const since = 1.5 - this.storm;
		const target = since > 0 ? Math.sin((since / 1.5) * Math.PI) ** 2 : 0;
		this.flash = target * this.wet;
		if (this.wet > 0.5)
			for (const d of this.drops) {
				if (d.wait > 0) {
					d.wait -= dt;
					continue;
				}
				d.y += d.v * dt * (0.4 + Math.abs(Math.sin(d.y * 0.045 + d.seed)));
				d.x += Math.sin(d.y * 0.06 + d.seed) * 7 * dt;
				if (d.y > this.win.h + 40) Object.assign(d, this.drop((d.seed * 1.7 + 11) % 997, -8));
			}
	}

	protected draw() {
		const { ctx, w, h, win } = this;
		ctx.lineCap = 'butt';
		const wall = ctx.createLinearGradient(0, 0, w, h);
		wall.addColorStop(0, '#1b1b1b');
		wall.addColorStop(0.55, '#121212');
		wall.addColorStop(1, '#070707');
		ctx.fillStyle = wall;
		ctx.fillRect(0, 0, w, h);
		this.bars();
		this.fan();
		this.view();
		ctx.drawImage(this.front, 0, 0, w, h);
		this.haze();
		this.string();
		// Light spills off the frame on to the wall beside it
		const spill = ctx.createRadialGradient(win.x, win.y + win.h * 0.5, 0, win.x, win.y + win.h * 0.5, win.w * 0.7);
		spill.addColorStop(0, grey(255, 0.07 + this.flash * 0.05));
		spill.addColorStop(1, grey(255, 0));
		ctx.fillStyle = spill;
		ctx.fillRect(0, 0, w, h);
	}

	/** The blind's bars across the wall. The title wears the same ones, so the two have to agree. */
	private bars() {
		const { ctx, w, h } = this;
		const gap = slats(h);
		const y0 = this.shift;
		const light = ctx.createLinearGradient(0, 0, w, 0);
		const a = 0.2 + this.flash * 0.06;
		light.addColorStop(0, grey(255, a * 0.3));
		light.addColorStop(0.3, grey(255, a));
		light.addColorStop(0.7, grey(255, a * 0.75));
		light.addColorStop(1, grey(255, a * 0.2));
		ctx.fillStyle = light;
		const first = -2;
		const last = Math.ceil((h + w * SLOPE) / gap) + 1;
		// Drawn a little wider underneath, which softens the edges
		for (const grow of [3, 0]) {
			ctx.globalAlpha = grow ? 0.4 : 0.75;
			ctx.beginPath();
			for (let i = first; i < last; i++) {
				const y = y0 + i * gap;
				ctx.moveTo(0, y - grow);
				ctx.lineTo(w, y - grow - w * SLOPE);
				ctx.lineTo(w, y + gap * 0.5 + grow - w * SLOPE);
				ctx.lineTo(0, y + gap * 0.5 + grow);
			}
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		// The window's crossbar, and a dark floor
		ctx.strokeStyle = grey(16, 0.8);
		ctx.lineWidth = gap * 0.34;
		ctx.beginPath();
		const post = w * 0.27 + this.lean.x * 20;
		ctx.moveTo(post, 0);
		ctx.lineTo(post - h * 0.16, h);
		ctx.stroke();
		const floor = ctx.createLinearGradient(0, h * 0.72, 0, h);
		floor.addColorStop(0, grey(6, 0));
		floor.addColorStop(1, grey(6, 0.92));
		ctx.fillStyle = floor;
		ctx.fillRect(0, h * 0.7, w, h * 0.3);
	}

	/** The shadow of a ceiling fan that has all night. */
	private fan() {
		const { ctx, w, h } = this;
		const long = Math.min(w * 0.44, h * 0.62);
		ctx.save();
		ctx.translate(w * 0.36, h * 0.2);
		ctx.rotate(-0.16);
		ctx.scale(1, 0.46);
		ctx.rotate(this.time * 0.55 + 0.5);
		ctx.fillStyle = grey(8, 0.26);
		for (const soft of [1.25, 1]) {
			ctx.beginPath();
			for (let i = 0; i < 4; i++) {
				const [c, s] = [Math.cos((i * TAU) / 4), Math.sin((i * TAU) / 4)];
				const at = (along: number, side: number): [number, number] => [c * along - s * side, s * along + c * side];
				ctx.moveTo(...at(long * 0.1, -long * 0.03 * soft));
				ctx.lineTo(...at(long, -long * 0.085 * soft));
				ctx.lineTo(...at(long, long * 0.085 * soft));
				ctx.lineTo(...at(long * 0.1, long * 0.03 * soft));
				ctx.closePath();
			}
			ctx.moveTo(long * 0.13, 0);
			ctx.arc(0, 0, long * 0.13, 0, TAU);
			ctx.fill();
		}
		ctx.restore();
	}

	/** The city, the sign, and the rain between here and there. */
	private view() {
		const { ctx, win, sign } = this;
		ctx.save();
		ctx.beginPath();
		ctx.rect(win.x, win.y, win.w, win.h);
		ctx.clip();
		ctx.translate(win.x, win.y);
		ctx.drawImage(this.city, 0, 0, win.w, win.h);
		if (this.flash > 0.01) {
			ctx.fillStyle = grey(255, this.flash * 0.3);
			ctx.fillRect(0, 0, win.w, win.h);
		}
		// On for two seconds, off for one. The E has trouble of its own.
		const beat = this.still || !this.raining ? 0 : this.time % 3.2;
		const lit = beat < 2.1 ? 1 : 0.16;
		ctx.font = `400 ${sign.s * 1.12}px 'League Gothic', sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'top';
		if (lit === 1) {
			ctx.globalAlpha = 0.75;
			ctx.drawImage(this.puff, sign.x - sign.s * 4, sign.y - sign.s * 1.6, sign.s * 8, sign.s * 8.4);
			ctx.globalAlpha = 1;
		}
		[...'HOTEL'].forEach((letter, i) => {
			const sick = i === 3 && !this.still && Math.sin(this.time * 2.3) > 0.55 ? 0.3 : 1;
			ctx.fillStyle = grey(255, lit * sick);
			ctx.fillText(letter, sign.x, sign.y + i * sign.s * 1.04);
		});
		if (this.wet > 0.02) this.water();
		ctx.restore();
	}

	private water() {
		const { ctx, win } = this;
		ctx.lineWidth = 1;
		ctx.strokeStyle = grey(255, 0.24 * this.wet);
		ctx.beginPath();
		const count = Math.min(120, win.w / 4);
		for (let i = 0; i < count; i++) {
			const speed = 620 + rnd(i) * 380;
			const y = ((rnd(i + 50) * win.h * 1.3 + this.time * speed) % (win.h * 1.3)) - 40;
			const x = rnd(i + 20) * (win.w + 60) - y * 0.09;
			const long = 16 + rnd(i + 70) * 24;
			ctx.moveTo(x, y);
			ctx.lineTo(x - long * 0.09, y + long);
		}
		ctx.stroke();
		for (const d of this.drops) {
			const tail = Math.min(56, d.v * 0.42);
			const at = (y: number) => d.x + Math.sin(y * 0.06 + d.seed) * 2.4;
			const trace = () => {
				ctx.beginPath();
				ctx.moveTo(at(d.y - tail), d.y - tail);
				ctx.lineTo(at(d.y - tail * 0.5), d.y - tail * 0.5);
				ctx.lineTo(at(d.y), d.y);
				ctx.stroke();
			};
			ctx.lineWidth = d.r * 1.4;
			ctx.strokeStyle = grey(15, 0.28 * this.wet);
			trace();
			ctx.lineWidth = d.r * 0.5;
			ctx.strokeStyle = grey(255, 0.32 * this.wet);
			trace();
			ctx.fillStyle = grey(255, 0.7 * this.wet);
			ctx.beginPath();
			ctx.ellipse(at(d.y), d.y, d.r * 0.72, d.r * 1.25, 0, 0, TAU);
			ctx.fill();
		}
	}

	private haze() {
		const { ctx, w, h } = this;
		for (let i = 0; i < 7; i++) {
			const size = Math.max(w, h) * (0.4 + rnd(i + 4) * 0.4);
			const x = ((rnd(i) * (w + size) + this.time * (5 + i * 1.6)) % (w + size)) - size * 0.75;
			const y = h * (0.35 + rnd(i + 9) * 0.55) + Math.sin(this.time * 0.13 + i) * 24;
			ctx.globalAlpha = 0.13;
			ctx.drawImage(this.puff, x, y - size * 0.2, size, size * 0.4);
		}
		ctx.globalAlpha = 1;
	}

	/** From the full stop of the title, through his fingers, and down to the cases. */
	private string() {
		const { ctx, copy, hand, h } = this;
		if (!copy) return;
		const { dot, thread, margin } = copy;
		const sway = this.still ? 0 : Math.sin(this.time * 0.9) * 3;
		const lines = (dx: number, dy: number) => {
			ctx.beginPath();
			ctx.moveTo(dot.x + dx, dot.y + dy);
			if (hand.y - dot.y > 260) {
				// On a tall screen it goes round the text down the margin.
				ctx.lineTo(margin + dx, dot.y + 16 + dy);
				ctx.lineTo(margin + dx, copy.bottom + 6 + dy);
				ctx.quadraticCurveTo(margin + dx, hand.y + 40 + sway + dy, hand.x + dx, hand.y + dy);
			} else ctx.quadraticCurveTo((dot.x + hand.x) / 2 + dx, (dot.y + hand.y) / 2 + 30 + sway + dy, hand.x + dx, hand.y + dy);
			ctx.quadraticCurveTo(hand.x + (thread - hand.x) * 0.3 + dx, h * 1.02 + sway + dy, thread + dx, h + dy);
			ctx.stroke();
		};
		ctx.lineJoin = 'round';
		ctx.strokeStyle = 'rgb(0 0 0 / 0.55)';
		ctx.lineWidth = 3;
		lines(2, 4);
		ctx.strokeStyle = RED;
		ctx.lineWidth = 2.6;
		lines(0, 0);
		ctx.fillStyle = RED;
		ctx.beginPath();
		ctx.arc(hand.x, hand.y, 4, 0, TAU);
		ctx.fill();
	}
}
