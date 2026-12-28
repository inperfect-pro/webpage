import { groups, techs } from '../data/content.ts';
import { icons } from '../data/icons.ts';
import { SystemStage, Track } from './stage.ts';

const TAU = Math.PI * 2;
/** Cells between towers along the flow, and across it. Wide enough that no tower hides the sign of another. */
const GAP = 3.2;
const ACROSS = 2;

interface Tower {
	id: string;
	gx: number;
	gy: number;
	color: string;
	tall: number;
}

/** A city block seen from above. Towers rise as the job reaches them, and data runs between. */
export class Block extends SystemStage {
	private a = 30;
	/** How steeply we look down. A tall, narrow screen gets a higher camera, which spreads the towers out. */
	private tilt = 0.5;
	private origin = { x: 0, y: 0 };
	private towers: Tower[] = [];
	private tracks: Track[] = [];
	private size = { x: 1, y: 1 };

	private project(gx: number, gy: number, up = 0) {
		return { x: this.origin.x + (gx - gy) * this.a, y: this.origin.y + (gx + gy) * this.a * this.tilt - up };
	}

	protected override arrange() {
		const { layers } = this.scenario;
		const deep = Math.max(...layers.map((l) => l.length));
		this.size = { x: (layers.length - 1) * GAP + 1, y: (deep - 1) * ACROSS + 1 };
		const { x: sx, y: sy } = this.size;
		// Fit the slanted block, its tallest tower and the labels in front into the space there is.
		this.a = Math.min(58, (this.w - 56) / (sx + sy), (this.h - 60) / ((sx + sy) / 2 + 2.2));
		this.tilt = Math.max(0.5, Math.min(1.2, ((this.h - 60) / this.a - 2.2) / (sx + sy)));
		const wide = (sx + sy) * this.a;
		const high = (sx + sy) * this.tilt * this.a;
		this.origin = {
			x: (this.w - wide) / 2 + sy * this.a,
			y: (this.h - high + this.a * 2.4 - 26) / 2
		};
		this.towers = layers.flatMap((layer, i) =>
			layer.map((id, j) => {
				const group = techs.find((t) => t.id === id)!.group;
				return {
					id,
					gx: i * GAP + 0.5,
					gy: ((deep - layer.length) / 2 + j) * ACROSS + 0.5,
					color: groups.find((g) => g.id === group)!.color,
					tall: 0.6 + ((i * 7 + j * 5) % 4) * 0.16
				};
			})
		);
		const tower = (id: string) => this.towers.find((t) => t.id === id)!;
		this.tracks = this.links.map((l) => {
			const [p, q] = [tower(l.from), tower(l.to)];
			const mid = p.gx === q.gx ? p.gx : (p.gx + q.gx) / 2;
			return new Track([
				this.project(p.gx, p.gy),
				this.project(mid, p.gy),
				this.project(mid, q.gy),
				this.project(q.gx, q.gy)
			]);
		});
	}

	protected draw() {
		const { ctx } = this;
		ctx.lineCap = 'butt';
		ctx.lineJoin = 'round';
		this.floor();
		this.links.forEach((l, i) => this.cable(this.tracks[i], l.laid, l.live, i));
		const sorted = [...this.towers].sort((p, q) => p.gx + p.gy - q.gx - q.gy);
		for (const t of sorted) this.tower(t);
		for (const t of sorted) this.sign(t);
		// Names go last, so nothing can cover one.
		for (const t of sorted) this.name(t);
		ctx.globalAlpha = 1;
	}

	private floor() {
		const { ctx } = this;
		const reach = 9;
		ctx.lineWidth = 1;
		for (let i = -reach; i <= this.size.x + reach; i++) {
			const [p, q] = [this.project(i, -reach), this.project(i, this.size.y + reach)];
			ctx.strokeStyle = `rgb(122 91 214 / ${i < 0 || i > this.size.x ? 0.12 : 0.26})`;
			ctx.beginPath();
			ctx.moveTo(p.x, p.y);
			ctx.lineTo(q.x, q.y);
			ctx.stroke();
		}
		for (let j = -reach; j <= this.size.y + reach; j++) {
			const [p, q] = [this.project(-reach, j), this.project(this.size.x + reach, j)];
			ctx.strokeStyle = `rgb(122 91 214 / ${j < 0 || j > this.size.y ? 0.12 : 0.26})`;
			ctx.beginPath();
			ctx.moveTo(p.x, p.y);
			ctx.lineTo(q.x, q.y);
			ctx.stroke();
		}
	}

	private cable(track: Track, laid: number, live: boolean, n: number) {
		const { ctx } = this;
		const line = (from: number, to: number, width: number, color: string) => {
			ctx.strokeStyle = color;
			ctx.lineWidth = width;
			ctx.beginPath();
			track.trace(ctx, from, to);
			ctx.stroke();
		};
		line(0, track.length, 2, 'rgb(122 91 214 / 0.5)');
		if (laid <= 0) return;
		line(0, track.length * laid, 9, 'rgb(25 227 255 / 0.2)');
		line(0, track.length * laid, 3, live ? '#19e3ff' : '#3b86b8');
		if (!live || laid < 1) return;
		// Trains of light, each with a bright head and a tail behind it
		const train = Math.max(30, this.a * 1.1);
		const every = train * 2.6;
		const shift = this.still ? every * 0.6 : (this.time * this.a * 3.2 + n * 31) % every;
		for (let head = shift; head < track.length + train; head += every) {
			const [from, to] = [Math.max(0, head - train), Math.min(track.length, head)];
			if (to <= from) continue;
			line(from, to, 13, 'rgb(252 238 10 / 0.22)');
			line(from, to, 5, '#fcee0a');
			line(Math.max(from, to - train * 0.28), to, 5, '#ffffff');
		}
	}

	private tower(t: Tower) {
		const { ctx, a } = this;
		const woke = this.awake.get(t.id) ?? 0;
		const hot = this.hot.has(t.id) && woke > 0.4;
		const up = a * (0.18 + woke * t.tall);
		const s = 0.52;
		const corner = (dx: number, dy: number, lift: number) => this.project(t.gx + dx * s, t.gy + dy * s, lift);
		const face = (points: { x: number; y: number }[], fill: string) => {
			ctx.beginPath();
			points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
			ctx.closePath();
			ctx.fillStyle = fill;
			ctx.fill();
		};
		face([corner(-1, 1, 0), corner(1, 1, 0), corner(1, 1, up), corner(-1, 1, up)], '#241148');
		face([corner(1, 1, 0), corner(1, -1, 0), corner(1, -1, up), corner(1, 1, up)], '#170a30');
		// Lit floors
		ctx.strokeStyle = t.color;
		ctx.lineWidth = Math.max(1.5, a * 0.06);
		ctx.setLineDash([a * 0.13, a * 0.1]);
		ctx.globalAlpha = 0.25 + woke * 0.55;
		for (let y = a * 0.3; y < up - a * 0.12; y += a * 0.24) {
			ctx.beginPath();
			const [p, q, r] = [corner(-0.8, 1, y), corner(0.8, 1, y), corner(1, 0.8, y)];
			const e = corner(1, -0.8, y);
			ctx.moveTo(p.x, p.y);
			ctx.lineTo(q.x, q.y);
			ctx.moveTo(r.x, r.y);
			ctx.lineTo(e.x, e.y);
			ctx.stroke();
		}
		ctx.setLineDash([]);
		ctx.globalAlpha = 1;
		const roof = [corner(-1, -1, up), corner(1, -1, up), corner(1, 1, up), corner(-1, 1, up)];
		face(roof, hot ? t.color : '#35206a');
		ctx.strokeStyle = t.color;
		ctx.globalAlpha = 0.35 + woke * 0.65;
		ctx.lineWidth = 2;
		ctx.stroke();
		ctx.globalAlpha = 1;
	}

	/** The logo floats over its roof as a hologram. */
	private sign(t: Tower) {
		const { ctx, a } = this;
		const woke = this.awake.get(t.id) ?? 0;
		const roof = this.project(t.gx, t.gy, a * (0.18 + woke * t.tall));
		const side = Math.max(20, a * 0.78);
		const bob = this.still ? 0 : Math.sin(this.time * 2 + t.gx) * 2;
		const y = roof.y - side * 0.95 + bob;
		ctx.globalAlpha = 0.3 + woke * 0.7;
		ctx.fillStyle = 'rgb(15 6 32 / 0.78)';
		ctx.beginPath();
		ctx.arc(roof.x, y, side * 0.76, 0, TAU);
		ctx.fill();
		ctx.strokeStyle = t.color;
		ctx.lineWidth = this.hot.has(t.id) ? 3 : 1.5;
		ctx.stroke();
		const icon = icons[t.id];
		ctx.save();
		ctx.translate(roof.x - side / 2, y - side / 2);
		ctx.scale(side / icon.size, side / icon.size);
		ctx.fillStyle = t.color;
		ctx.fill(new Path2D(icon.path));
		ctx.restore();
		ctx.globalAlpha = 1;
	}

	/** The name stands at street level. */
	private name(t: Tower) {
		const { ctx } = this;
		const woke = this.awake.get(t.id) ?? 0;
		const foot = this.project(t.gx + 0.52, t.gy + 0.52);
		const name = t.id === 'mcp' ? 'MCP' : techs.find((x) => x.id === t.id)!.name;
		ctx.font = `600 ${this.w < 560 ? 13 : 16}px Tektur, sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'top';
		ctx.globalAlpha = 0.55 + woke * 0.45;
		ctx.lineWidth = 6;
		ctx.strokeStyle = '#0f0620';
		ctx.strokeText(name, foot.x, foot.y + 4);
		ctx.fillStyle = '#fff';
		ctx.fillText(name, foot.x, foot.y + 4);
		ctx.globalAlpha = 1;
	}
}
