import type { Point } from '../fireworks/layout.ts';
import { block, cactus, cloud, coin, Grid, mark, paint, pip, torch, tree } from './arcade-pixels.ts';
import { labelOf, MapStage, techOf } from './mapstage.ts';
import { Track, type Link } from './stage.ts';

const INK = '#14121f';
/** Every group has its own kind of block: face, light edge, shade. */
const faces: Record<string, [string, string, string]> = {
	agents: ['#fcc419', '#fff0a8', '#c98a00'],
	backend: ['#f58220', '#ffc48a', '#b5482a'],
	data: ['#53e0d4', '#d0fff9', '#1f8f8a'],
	interface: ['#ff9ec4', '#ffe0ec', '#c4517f'],
	platform: ['#c9c4dc', '#ffffff', '#858194']
};

/** Four levels, four places. */
const places: Record<string, { back: string; brick: string; floor: string; edge: string }> = {
	support: { back: '#5c94fc', brick: '#5089f0', floor: '#b5482a', edge: '#3cb043' },
	legacy: { back: '#1a1730', brick: '#241f42', floor: '#4a4757', edge: '#858194' },
	data: { back: '#e9b45c', brick: '#e0a84c', floor: '#a8642c', edge: '#f7dc94' },
	demo: { back: '#1c2468', brick: '#232d7c', floor: '#3a2f6e', edge: '#7a6cc4' }
};

const rnd = (n: number) => {
	const v = Math.sin(n * 91.7) * 43758.5453;
	return v - Math.floor(v);
};

/** Blocks joined by pipes laid at right angles. Coins run through the pipes and hop into the next block. */
export class Pipes extends MapStage {
	private grid = new Grid();
	private css = { w: 1, h: 1 };
	private bore = 12;
	private side = 26;
	private names: [string, number, number, boolean][] = [];
	private bumps = new Map<string, number>();

	override resize(w: number, h: number) {
		this.css = { w, h };
		super.resize(w, h);
	}

	protected override arrange() {
		const { w, h } = this.css;
		this.grid.fit(w, h, w > 1700 ? 4 : w > 900 ? 3 : 2);
		this.w = this.grid.w;
		this.h = this.grid.h;
		const { layers } = this.scenario;
		const deepest = Math.max(...layers.map((l) => l.length));
		const vertical = w < h * 1.25;
		this.side = Math.round(Math.max(20, Math.min(36, (vertical ? this.w / deepest : this.w / layers.length) * 0.32)));
		this.r = this.side / 2;
		this.bore = this.side > 25 ? 14 : 10;
		this.at = new Map();
		const floor = this.h - 12;
		layers.forEach((layer, i) =>
			layer.forEach((id, j) => {
				const main = (i + 0.5) / layers.length;
				const cross = (j + 0.5) / layer.length;
				this.at.set(id, {
					x: Math.round(this.w * (vertical ? cross : main)),
					y: Math.round(floor * (vertical ? main : cross)) - 5
				});
			})
		);
		this.tracks = this.links.map((l, i) => this.lay(this.at.get(l.from)!, this.at.get(l.to)!, i, vertical));
	}

	/** Out, across and in. Pipes that cross each other in the same gap get a channel each. */
	protected override lay(a: Point, b: Point, _i: number, vertical: boolean) {
		const flat = Math.abs(a.x - b.x) < 3 || Math.abs(a.y - b.y) < 3;
		if (flat) return new Track([a, b]);
		const aside = Math.ceil(this.bore / 2) + 1;
		if (vertical) {
			const y = Math.round((a.y + b.y) / 2) + (b.x > a.x ? -aside : aside) + 6;
			return new Track([a, { x: a.x, y }, { x: b.x, y }, b]);
		}
		const x = Math.round((a.x + b.x) / 2) + (b.y > a.y ? -aside : aside);
		return new Track([a, { x, y: a.y }, { x, y: b.y }, b]);
	}

	protected override step(dt: number) {
		if (dt > 0) super.step(dt);
	}

	override refresh() {
		const screen = this.ctx;
		this.ctx = this.grid.ctx;
		this.names = [];
		this.draw();
		this.ctx = screen;
		this.grid.show(screen);
		// Names go on top at full sharpness, so they stay easy to read.
		const { px } = this.grid;
		const size = this.css.w > 900 ? 19 : 16;
		screen.font = `600 ${size}px 'Pixelify Sans'`;
		screen.textAlign = 'center';
		screen.textBaseline = 'middle';
		for (const [id, x, y, awake] of this.names) {
			const half = Math.ceil(screen.measureText(labelOf(id)).width / 2) + 6;
			const cx = Math.max(half + 2, Math.min(this.css.w - half - 2, x * px));
			screen.fillStyle = INK;
			screen.fillRect(cx - half, y * px, half * 2, size + 6);
			screen.fillStyle = awake ? '#fff' : '#b7b3c4';
			screen.fillText(labelOf(id), cx, y * px + size / 2 + 3);
		}
	}

	protected override draw() {
		const { ctx } = this;
		ctx.lineCap = 'butt';
		ctx.lineJoin = 'miter';
		this.ground();
		const { bore } = this;
		// All outlines first, then all bodies, so that pipes that meet become one.
		const pass = (width: number, color: string, laid = true) =>
			this.links.forEach((l, i) => {
				const { length } = this.tracks[i];
				if (!laid || l.laid > 0) this.stroke(this.tracks[i], 0, laid ? length * l.laid : length, width, color);
			});
		pass(bore + 2, INK, false);
		pass(bore, '#4a4757', false);
		pass(bore - 4, '#2c2938', false);
		pass(bore, '#1f7a2e');
		pass(bore - 2, '#3cb043');
		pass(bore - 5 + (bore % 2), '#0b3518');
		this.links.forEach((l, i) => this.lane(this.tracks[i], l));
		this.bumps.clear();
		this.links.forEach((l, i) => l.laid >= 1 && this.traveller(this.tracks[i], l, i));
		for (const [id, p] of this.at) this.place(id, p, this.awake.get(id) ?? 0, this.hot.has(id));
		this.links.forEach((l, i) => l.laid >= 1 && this.hops(this.tracks[i], l, i));
	}

	/** The wide lips where a pipe meets its blocks. */
	protected lane(track: Track, l: Link) {
		const { ctx } = this;
		const lip = this.bore + 6;
		for (const d of [this.r + 2, track.length - this.r - 2]) {
			const p = track.at(d);
			const flat = Math.abs(Math.cos(p.angle)) > 0.5;
			const [w, h] = flat ? [5, lip] : [lip, 5];
			const [x, y] = [Math.round(p.x - w / 2), Math.round(p.y - h / 2)];
			const on = l.laid * track.length >= d;
			ctx.fillStyle = INK;
			ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
			ctx.fillStyle = on ? '#3cb043' : '#4a4757';
			ctx.fillRect(x, y, w, h);
			ctx.fillStyle = on ? '#a4ec9c' : '#6b6779';
			if (flat) ctx.fillRect(x, y + 1, w, 2);
			else ctx.fillRect(x + 1, y, 2, h);
		}
	}

	/** Where the coins of a pipe are: how far along, or how far into the hop out of it. */
	private coins(track: Track, n: number) {
		const mouth = track.length - this.r - 2;
		const start = this.r;
		const hop = 16;
		const total = mouth - start + hop;
		const count = Math.max(1, Math.round(total / 30));
		return Array.from({ length: count }, (_, k) => {
			const d = ((this.still ? 9 : this.time * 36) + n * 11 + (k * total) / count) % total;
			return d < mouth - start ? { d: start + d, hop: 0 } : { d: mouth, hop: (d - (mouth - start)) / hop };
		});
	}

	protected traveller(track: Track, l: Link, n: number) {
		for (const c of this.coins(track, n)) {
			const p = track.at(c.d);
			if (!c.hop) paint(this.ctx, pip, p.x - 3, p.y - 3);
			// A block jumps when a coin lands in it.
			else if (c.hop > 0.7) this.bumps.set(l.to, 3);
		}
	}

	/** Out of the pipe, over the edge and into the block. */
	private hops(track: Track, l: Link, n: number) {
		const to = this.at.get(l.to)!;
		for (const c of this.coins(track, n)) {
			if (!c.hop || c.hop > 0.85) continue;
			const p = track.at(c.d);
			const x = p.x + (to.x - p.x) * c.hop;
			const y = p.y + (to.y - this.r - p.y) * c.hop - Math.sin(c.hop * Math.PI) * 13;
			paint(this.ctx, coin[c.hop > 0.35 && c.hop < 0.65 ? 1 : 0], x - 4, y - 7);
		}
	}

	protected place(id: string, p: Point, woke: number, hot: boolean) {
		const { ctx, side } = this;
		const awake = woke > 0.5;
		const x = Math.round(p.x - side / 2);
		const y = Math.round(p.y - side / 2) - (this.bumps.get(id) ?? 0);
		const [face, light, shade] = awake ? faces[techOf(id).group] : ['#5a5668', '#858194', '#3c394a'];
		if (hot && this.hot.size < this.at.size && (this.still || Math.floor(this.time * 3) % 2 === 0)) {
			ctx.fillStyle = '#fff';
			ctx.fillRect(x - 2, y - 2, side + 4, side + 4);
		}
		block(ctx, x, y, side, face, light, shade);
		const logo = side - 8;
		mark(ctx, id, x + 4, y + 4, logo, awake ? INK : '#b7b3c4');
		this.names.push([id, p.x, Math.round(p.y + side / 2) + 2, awake]);
	}

	protected override ground() {
		const { ctx, w, h } = this;
		const { id } = this.scenario;
		const look = places[id];
		const floor = h - 10;
		ctx.fillStyle = look.back;
		ctx.fillRect(0, 0, w, h);
		if (id === 'support') for (let n = 0; n * 80 < w; n++) paint(ctx, cloud, n * 80 + rnd(n) * 40, 6 + rnd(n + 9) * h * 0.6);
		else {
			// Masonry, a shade off the background so that it stays behind everything
			ctx.fillStyle = look.brick;
			for (let y = 0, row = 0; y < floor; y += 12, row++) {
				ctx.fillRect(0, y, w, 1);
				for (let x = (row % 2) * 12; x < w; x += 24) ctx.fillRect(x, y, 1, 12);
			}
		}
		const art = { support: tree, legacy: torch, data: cactus, demo: torch }[id] ?? tree;
		for (let n = 0; n * 64 < w; n++) paint(ctx, art, 12 + n * 64 + rnd(n + 4) * 30, floor - art.length);
		ctx.fillStyle = look.floor;
		ctx.fillRect(0, floor, w, 10);
		ctx.fillStyle = INK;
		ctx.fillRect(0, floor, w, 1);
		for (let x = 0; x < w; x += 16) ctx.fillRect(x, floor + 3, 1, 7);
		ctx.fillStyle = look.edge;
		ctx.fillRect(0, floor + 1, w, 2);
	}
}
