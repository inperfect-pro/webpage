import { drawAngler, drawDumbo, drawJelly, drawSub, drawWhale, fade, fishPath, glow, mix } from './deepsea-creatures.ts';
import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
const rnd = (n: number) => {
	const v = Math.sin(n * 91.7 + 3.1) * 43758.5453;
	return v - Math.floor(v);
};
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/** Shared by every drawing on the page. Calm water stands still. */
export const sea = { calm: false };

/** Real ocean zones and where they start, in metres. */
const ZONES: [number, string][] = [
	[0, 'Sunlight'],
	[200, 'Twilight'],
	[1000, 'Midnight'],
	[4000, 'Abyss'],
	[6000, 'Trench']
];
export const zoneAt = (metres: number) => ZONES.findLast(([from]) => metres >= from)![1];

/** Water colour by depth. It darkens fast at the top, so white text reads there too. */
const WATER: [number, string][] = [
	[0, '#0f8a9d'],
	[16, '#0b6f84'],
	[90, '#0a5c80'],
	[230, '#0a4a78'],
	[1000, '#07305a'],
	[4000, '#051a3a'],
	[6500, '#030e24'],
	[10935, '#020814']
];
function waterAt(metres: number) {
	const i = Math.max(1, WATER.findIndex(([d]) => d >= metres));
	const [[a, from], [b, to]] = [WATER[i - 1], WATER[i]];
	return mix(from, to, clamp((metres - a) / (b - a)));
}

export type Sight = 'whale' | 'jellies' | 'angler' | 'octopus';
export interface Chart {
	/** Where the surface is on the page, in pixels from the top. */
	surface: number;
	/** The width of the clear strip on the right where the submarine goes down. */
	rail: number;
	bottom: number;
	/** Page positions with known depths, from top to bottom. */
	marks: { y: number; metres: number }[];
	/** Stretches of open water with something to see in them. */
	sights: { kind: Sight; y: number; h: number }[];
}
export interface Reading {
	metres: number;
	/** Where the readout belongs, in pixels from the top of the window. */
	y: number;
}

/** The water behind the whole page. What it shows depends on how far down the reader is. */
export class Dive extends Stage {
	onread?: (reading: Reading) => void;
	private chart: Chart = { surface: 160, rail: 60, bottom: 4000, marks: [], sights: [] };
	private scroll = 0;
	private subY = -1;
	private tilt = 0;
	private aim = Math.PI * 0.86;
	private pointer: { x: number; y: number } | null = null;

	constructor(
		private host: HTMLCanvasElement,
		still: boolean
	) {
		super(host, still);
	}

	/** Like the usual one, but softer: this canvas is as large as the window. */
	override resize(w: number, h: number) {
		const dpr = Math.min(1.5, devicePixelRatio || 1);
		this.host.width = Math.round(w * dpr);
		this.host.height = Math.round(h * dpr);
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.w = w;
		this.h = h;
		this.refresh();
	}

	survey(chart: Chart) {
		this.chart = chart;
		this.refresh();
	}

	look(x: number, y: number) {
		this.pointer = { x, y };
		if (this.still) this.refresh();
	}

	private depthAt(y: number) {
		const { marks } = this.chart;
		if (!marks.length) return 0;
		const i = Math.max(1, marks.findIndex((m) => m.y >= y));
		const [a, b] = [marks[i - 1], marks[i]];
		if (y >= marks[marks.length - 1].y) return marks[marks.length - 1].metres;
		return a.metres + (b.metres - a.metres) * clamp((y - a.y) / (b.y - a.y || 1));
	}

	protected override step(dt: number) {
		if (!sea.calm) super.step(dt);
		// The submarine catches up with the reader, and leans into it.
		const target = this.subTarget();
		if (this.subY < 0) this.subY = target;
		const gap = target - this.subY;
		this.subY += gap * (1 - Math.exp(-4 * dt));
		this.tilt += (clamp(-gap / 240, -0.3, 0.3) - this.tilt) * (1 - Math.exp(-5 * dt));
		const want = this.wantedAim();
		this.aim += (want - this.aim) * (1 - Math.exp(-6 * dt));
	}

	private get subSize() {
		return clamp(this.chart.rail * 0.8, 34, 138);
	}
	private get lamp() {
		const k = this.subSize / 100;
		return { x: this.w - this.chart.rail / 2 - 44 * k, y: this.subY + 14 * k };
	}
	/** It floats at first, and is nearly at the foot of the window at the sea floor. */
	private subTarget() {
		const { surface, bottom } = this.chart;
		const way = clamp(scrollY / Math.max(1, bottom - this.h));
		const from = Math.max(70, Math.min(surface - scrollY * 0.55, this.h * 0.4));
		const low = this.h - 150 - this.subSize * 0.6;
		return from + (low - from) * way;
	}
	private wantedAim() {
		if (!this.pointer) return Math.PI * 0.86;
		const a = Math.atan2(this.pointer.y - this.lamp.y, this.pointer.x - this.lamp.x);
		// Always to the left half, as an angle between a quarter and three quarters of a turn.
		return clamp(a < 0 ? a + TAU : a, Math.PI * 0.58, Math.PI * 1.42);
	}

	protected draw() {
		this.scroll = scrollY;
		if (this.still || this.subY < 0) {
			this.subY = this.subTarget();
			this.aim = this.wantedAim();
		}
		const { ctx, w, h, scroll, chart } = this;
		const water = ctx.createLinearGradient(0, 0, 0, h);
		// The last stretch below the surface gets extra stops, where colour changes fastest.
		for (let i = 0; i <= 12; i++) water.addColorStop(i / 12, waterAt(this.depthAt(scroll + (i / 12) * h)));
		ctx.fillStyle = water;
		ctx.fillRect(0, 0, w, h);

		const mid = this.depthAt(scroll + h / 2);
		const dark = clamp((mid - 250) / 1200);
		const top = chart.surface - scroll;

		this.rays(top);
		if (mid < 1400) this.shoals(mid);
		this.snow(dark);
		if (dark > 0) this.beam(dark);
		for (const s of chart.sights) {
			const y = s.y - scroll;
			if (y < h + 160 && y + s.h > -160) this.sight(s.kind, y + s.h / 2, s.h);
		}
		if (chart.bottom - scroll < h + 420) this.floor(chart.bottom - scroll);
		if (top > -60) this.surface(top);
		this.rail(top);
		this.submarine(top);

		this.onread?.({ metres: this.depthAt(scroll + h * clamp(scroll / Math.max(1, chart.bottom - h), 0, 1)), y: this.subY + this.subSize * 0.36 });
	}

	private wave(x: number, n: number) {
		const t = this.time;
		return Math.sin(x * 0.011 + t * 0.9 + n * 2) * 6 + Math.sin(x * 0.027 - t * 1.3 + n) * 3 + Math.sin(x * 0.004 + t * 0.5) * 5;
	}

	/** The air above the water, with the sun low over a far shore. */
	private surface(top: number) {
		const { ctx, w } = this;
		const edge = (n: number, lift: number) => {
			for (let x = 0; x <= w + 12; x += 12) ctx.lineTo(x, top + lift + this.wave(x, n));
		};
		// Bright underside of the waves
		const under = ctx.createLinearGradient(0, top - 10, 0, top + 46);
		under.addColorStop(0, 'rgb(196 255 240 / 0.6)');
		under.addColorStop(1, 'rgb(196 255 240 / 0)');
		ctx.fillStyle = under;
		ctx.fillRect(0, top - 20, w, 70);

		ctx.save();
		ctx.beginPath();
		ctx.moveTo(0, -this.scroll - 20);
		edge(0, 0);
		ctx.lineTo(w + 12, -this.scroll - 20);
		ctx.closePath();
		ctx.clip();
		const sky = ctx.createLinearGradient(0, -this.scroll, 0, top);
		sky.addColorStop(0, '#a9e4e4');
		sky.addColorStop(0.6, '#e2f5dc');
		sky.addColorStop(1, '#ffe2a6');
		ctx.fillStyle = sky;
		ctx.fillRect(0, -this.scroll, w, top + this.scroll + 20);
		const sun = { x: w * 0.62, y: top - 34 };
		glow(ctx, sun.x, sun.y, Math.min(420, w * 0.5), '#ffd166', 0.85);
		ctx.fillStyle = '#fff6d8';
		ctx.beginPath();
		ctx.arc(sun.x, sun.y, 30, 0, TAU);
		ctx.fill();
		// Far shore
		ctx.fillStyle = '#7fbdbb';
		ctx.beginPath();
		ctx.moveTo(-10, top + 20);
		ctx.lineTo(-10, top - 30);
		ctx.quadraticCurveTo(w * 0.09, top - 62, w * 0.16, top - 26);
		ctx.quadraticCurveTo(w * 0.24, top - 42, w * 0.36, top + 20);
		ctx.fill();
		// A second row of waves further out
		ctx.fillStyle = '#4fb3b5';
		ctx.beginPath();
		ctx.moveTo(0, top + 40);
		edge(2.4, -9);
		ctx.lineTo(w + 12, top + 40);
		ctx.fill();
		ctx.fillStyle = 'rgb(255 244 204 / 0.6)';
		for (let i = 0; i < 9; i++) {
			const x = sun.x + (rnd(i) - 0.5) * 220;
			ctx.fillRect(x, top - 3 + this.wave(x, 2.4) * 0.6 + (i % 3) * 3, 12 + rnd(i + 40) * 26, 1.8);
		}
		ctx.restore();

		ctx.strokeStyle = 'rgb(236 255 250 / 0.95)';
		ctx.lineWidth = 3.5;
		ctx.beginPath();
		edge(0, 0);
		ctx.stroke();
	}

	/** Shafts of light, strongest right under the waves. */
	private rays(top: number) {
		const { ctx, w, h } = this;
		const long = h * 1.5;
		if (top + long < 0) return;
		const from = w * 0.62;
		for (let i = 0; i < 8; i++) {
			const sway = Math.sin(this.time * 0.25 + i * 1.9);
			const x = ((i + 0.5) / 8) * w * 1.1 - w * 0.05 + sway * 18;
			const lean = (x - from) * 0.55 + sway * 30;
			const wide = 22 + rnd(i + 7) * 54;
			const a = 0.1 + 0.07 * Math.sin(this.time * 0.5 + i * 2.3);
			const g = ctx.createLinearGradient(0, top, 0, top + long);
			g.addColorStop(0, `rgb(214 255 240 / ${a * 2.4})`);
			g.addColorStop(0.09, `rgb(190 250 236 / ${a * 0.55})`);
			g.addColorStop(1, 'rgb(190 250 236 / 0)');
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.moveTo(x - wide * 0.4, top);
			ctx.lineTo(x + wide * 0.4, top);
			ctx.lineTo(x + lean + wide * 1.7, top + long);
			ctx.lineTo(x + lean - wide * 1.7, top + long);
			ctx.fill();
		}
	}

	/** Dark shoals far off. Darker than the water, so they never fight with the text. */
	private shoals(mid: number) {
		const { ctx, w, h, time } = this;
		const { surface } = this.chart;
		for (let s = 0; s < 4; s++) {
			const dir = s % 2 ? -1 : 1;
			const span = w + 500;
			const x0 = ((rnd(s + 20) * span + time * (16 + s * 5)) % span) - 250;
			const x = dir > 0 ? x0 : w - x0;
			const y = surface + 150 + s * h * 0.52 - this.scroll * 0.8 + Math.sin(time * 0.3 + s) * 24;
			if (y < -90 || y > h + 90) continue;
			ctx.fillStyle = mid < 160 ? 'rgb(2 50 76 / 0.6)' : 'rgb(3 26 58 / 0.62)';
			ctx.beginPath();
			for (let i = 0; i < 24; i++) {
				const a = rnd(s * 50 + i) * TAU;
				const r = Math.sqrt(rnd(s * 50 + i + 300));
				const fx = x + Math.cos(a) * r * 130 + Math.sin(time * 0.8 + i) * 7;
				const fy = y + Math.sin(a) * r * 46 + Math.cos(time * 0.7 + i * 2) * 6;
				fishPath(ctx, fx, fy, 15 + rnd(i) * 9, dir > 0 ? 0 : Math.PI, Math.sin(time * 9 + i));
			}
			ctx.fill();
		}
	}

	/** Drifting specks that turn into living lights further down. */
	private snow(dark: number) {
		const { ctx, w, h, time, scroll } = this;
		const lights = ['#6ff5d6', '#ff8fd0', '#ffd166'];
		const count = Math.min(90, Math.round((w * h) / 11000));
		const top = this.chart.surface - scroll + 20;
		for (let i = 0; i < count; i++) {
			const near = 0.25 + rnd(i) * 0.6;
			const y = (((rnd(i + 100) * (h + 40) - scroll * near + time * 7 * near) % (h + 40)) + h + 40) % (h + 40) - 20;
			if (y < top) continue;
			const x = rnd(i + 200) * w + Math.sin(time * 0.3 + i) * 14;
			const alive = i % 3 === 0 ? dark : 0;
			const blink = 0.55 + 0.45 * Math.sin(time * 1.4 + i * 1.7);
			ctx.fillStyle = alive > 0.05 ? fade(lights[(i / 3) % 3 | 0], (0.35 + 0.55 * blink) * alive) : `rgb(220 250 245 / ${0.34 - dark * 0.14})`;
			ctx.beginPath();
			ctx.arc(x, y, (alive > 0.05 ? 1.7 : 1) + near * 0.8, 0, TAU);
			ctx.fill();
			if (alive > 0.05 && i % 9 === 0) glow(ctx, x, y, 15, lights[(i / 3) % 3 | 0], 0.4 * blink * alive);
		}
	}

	/** The headlight, and a pool of torchlight where the pointer is. */
	private beam(dark: number) {
		const { ctx, lamp, aim } = this;
		const reach = Math.min(1100, this.w * 0.85);
		const g = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, reach);
		g.addColorStop(0, `rgb(255 243 196 / ${0.5 * dark})`);
		g.addColorStop(0.2, `rgb(255 243 196 / ${0.17 * dark})`);
		g.addColorStop(1, 'rgb(255 243 196 / 0)');
		ctx.fillStyle = g;
		for (const half of [0.2, 0.11]) {
			ctx.beginPath();
			ctx.moveTo(lamp.x, lamp.y);
			ctx.arc(lamp.x, lamp.y, reach, aim - half, aim + half);
			ctx.fill();
		}
		if (this.pointer) glow(ctx, this.pointer.x, this.pointer.y, 230, '#bdf7ea', 0.17 * dark);
	}

	private sight(kind: Sight, y: number, room: number) {
		const { ctx, time } = this;
		const wide = this.w - this.chart.rail;
		ctx.save();
		if (kind === 'whale') {
			const k = Math.min(wide / 480, room / 190, 1.9);
			ctx.translate(wide * 0.52 + Math.sin(time * 0.12) * wide * 0.04, y + Math.sin(time * 0.4) * 8);
			ctx.rotate(-0.05);
			ctx.scale(k, k);
			drawWhale(ctx, '#062f55', '#2f7fa6', time);
		} else if (kind === 'jellies') {
			const k = Math.min(room / 330, wide / 520, 1.4);
			const bloom: [number, number, number, string][] = [
				[0.12, 0.05, 0.75, '#ff8fd0'],
				[0.31, -0.2, 1.15, '#6ff5d6'],
				[0.52, 0.12, 0.62, '#ffd166'],
				[0.69, -0.16, 1.3, '#ff8fd0'],
				[0.9, 0.08, 0.8, '#6ff5d6']
			];
			bloom.forEach(([x, dy, s, color], i) => {
				ctx.save();
				const bob = Math.sin(time * 0.5 + i * 1.7);
				ctx.translate(wide * x + Math.cos(time * 0.3 + i) * 10, y + room * dy + bob * 14);
				glow(ctx, 0, -10 * k, 130 * s * k, color, 0.22);
				ctx.rotate(bob * 0.1);
				ctx.scale(s * k, s * k);
				drawJelly(ctx, color, time + i * 1.4);
				ctx.restore();
			});
		} else if (kind === 'angler') {
			const k = Math.min(wide / 330, room / 210, 1.9);
			const x = wide * 0.55 + Math.sin(time * 0.2) * 20;
			const p = this.pointer;
			// It gets excited when the light comes near.
			const lit = p ? clamp(1 - Math.hypot(p.x - x, p.y - y) / 420) : 0;
			ctx.translate(x, y + 14 * k + Math.sin(time * 0.6) * 8);
			ctx.scale(k, k);
			drawAngler(ctx, time * (1 + lit * 0.2), lit);
		} else {
			const k = Math.min(wide / 260, room / 160, 1.7);
			ctx.translate(wide * 0.36 + Math.sin(time * 0.25) * 30, y + Math.sin(time * 0.9) * 12);
			glow(ctx, 0, 0, 150 * k, '#ff8fd0', 0.2);
			ctx.rotate(Math.sin(time * 0.4) * 0.1);
			ctx.scale(k, k);
			drawDumbo(ctx, time);
		}
		ctx.restore();
	}

	/** Hills, warm vents and tube worms on the sea floor. `base` is the end of the page. */
	private floor(base: number) {
		const { ctx, w, time } = this;
		const high = clamp(w * 0.2, 130, 230);
		const hill = (x: number, n: number) => Math.sin(x * 0.0042 + n) * 0.5 + Math.sin(x * 0.011 + n * 3) * 0.2 + 0.5;
		const row = (n: number, lift: number, size: number, color: string) => {
			ctx.fillStyle = color;
			ctx.beginPath();
			ctx.moveTo(0, base + 4);
			for (let x = 0; x <= w + 24; x += 24) ctx.lineTo(x, base - lift - hill(x, n) * size);
			ctx.lineTo(w + 24, base + 4);
			ctx.fill();
		};
		row(1.2, high * 0.75, high * 0.62, '#0a2236');
		const vents: [number, number][] = [[0.07, 0.95], [0.115, 0.7], [0.93, 0.85]];
		for (const [i, [vx, tall]] of vents.entries()) {
			const x = vx * w;
			const y = base - high * 0.5;
			const h = high * tall;
			glow(ctx, x, y - h, 110, '#ff8f4a', 0.32);
			for (let k = 0; k < 9; k++) {
				const t = (k / 9 + time * 0.06 + i * 0.2) % 1;
				ctx.fillStyle = `rgb(140 170 180 / ${0.2 * Math.sin(t * Math.PI)})`;
				ctx.beginPath();
				ctx.arc(x + Math.sin(time * 0.7 + k * 2 + i) * 16 * t, y - h - t * high * 1.5, 6 + t * 22, 0, TAU);
				ctx.fill();
			}
			const s = clamp(w / 900, 0.55, 1);
			ctx.fillStyle = '#1a3448';
			ctx.beginPath();
			ctx.moveTo(x - 34 * s, y + 40);
			ctx.quadraticCurveTo(x - 20 * s, y - h * 0.4, x - 11 * s, y - h);
			ctx.lineTo(x + 11 * s, y - h);
			ctx.quadraticCurveTo(x + 14 * s, y - h * 0.4, x + 36 * s, y + 40);
			ctx.fill();
			ctx.fillStyle = '#ffb067';
			ctx.beginPath();
			ctx.ellipse(x, y - h, 11 * s, 3, 0, 0, TAU);
			ctx.fill();
			ctx.strokeStyle = '#ff8f4a';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(x - 4 * s, y - h * 0.86);
			ctx.lineTo(x + 3 * s, y - h * 0.62);
			ctx.lineTo(x - 5 * s, y - h * 0.44);
			ctx.stroke();
		}
		row(3.4, high * 0.3, high * 0.34, '#12384c');
		// Tube worms sway in the warm water
		ctx.lineCap = 'round';
		// Narrow windows have no room for them beside the chest.
		for (let i = 0; i < (w < 900 ? 0 : 16); i++) {
			const x = (i < 9 ? 0.385 + i * 0.008 : 0.83 + (i - 9) * 0.012) * w;
			const y = base - high * 0.36;
			const tall = 26 + rnd(i) * 44;
			const tip = Math.sin(time * 1.1 + i) * 5;
			ctx.strokeStyle = '#d8e6df';
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.moveTo(x, y + 30);
			ctx.quadraticCurveTo(x, y - tall * 0.5, x + tip, y - tall);
			ctx.stroke();
			ctx.strokeStyle = '#ff6f8f';
			ctx.lineWidth = 6;
			ctx.beginPath();
			ctx.moveTo(x + tip, y - tall);
			ctx.lineTo(x + tip * 1.4, y - tall - 9);
			ctx.stroke();
		}
		row(5.2, 0, high * 0.42, '#1d5060');
	}

	/** The sounding line the submarine goes down along. */
	private rail(top: number) {
		const { ctx, w, h } = this;
		const x = w - this.chart.rail / 2;
		const from = Math.max(16, top + 26);
		ctx.strokeStyle = 'rgb(255 255 255 / 0.4)';
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.moveTo(x, from);
		ctx.lineTo(x, h - 84);
		for (let y = h - 84, i = 0; y > from; y -= 16, i++) {
			const len = i % 5 === 0 ? 7 : 3;
			ctx.moveTo(x - len, y);
			ctx.lineTo(x + len, y);
		}
		ctx.stroke();
	}

	private submarine(top: number) {
		const { ctx, time } = this;
		const x = this.w - this.chart.rail / 2;
		const k = this.subSize / 100;
		// Bubbles from the stern, once it is under water
		if (top < this.subY - 10) {
			ctx.strokeStyle = 'rgb(214 255 246 / 0.6)';
			ctx.lineWidth = 1.2;
			for (let i = 0; i < 8; i++) {
				const t = (time * 0.35 + i / 8) % 1;
				const y = this.subY - t * 130 * k - 6;
				if (y < top + 14) continue;
				ctx.globalAlpha = 1 - t;
				ctx.beginPath();
				ctx.arc(x + 46 * k + Math.sin(time * 2 + i * 2) * 5 * k, y, (1.5 + (i % 3) * 1.4) * Math.max(0.6, k), 0, TAU);
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
		}
		ctx.save();
		ctx.translate(x, this.subY + Math.sin(time * 1.1) * 3);
		ctx.rotate(this.tilt + Math.sin(time * 0.8) * 0.03);
		ctx.scale(k, k);
		drawSub(ctx, time * 9);
		ctx.restore();
		// While it floats, the near waves wash over its belly.
		if (top > this.subY - 24 * k && top > 0) {
			ctx.fillStyle = 'rgb(15 138 157 / 0.5)';
			ctx.beginPath();
			const [a, b] = [x - 56 * k, x + 58 * k];
			ctx.moveTo(a, top + this.wave(a, 0));
			for (let i = a; i <= b; i += 6) ctx.lineTo(i, top + this.wave(i, 0));
			ctx.lineTo(b, top + 34 * k);
			ctx.lineTo(a, top + 34 * k);
			ctx.fill();
		}
	}
}
