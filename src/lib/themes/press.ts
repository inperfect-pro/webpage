import { groups, techs } from '../data/content.ts';
import { icons } from '../data/icons.ts';
import { lying } from './figure.ts';
import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
const STEP = 1 / 120;

interface Weight {
	id: string;
	color: string;
	x: number;
	y: number;
	vx: number;
	vy: number;
	turn: number;
}

/** Every tool he knows, in iron, dropped on him from a height. */
export class Press extends Stage {
	private weights: Weight[] = [];
	private r = 20;
	private s = 1;
	private squash = 1;
	private owed = 0;

	protected override arrange() {
		// Room for all of them in a heap that fills more than half of the box
		this.r = Math.min(42, Math.sqrt((this.w * this.h * 0.6) / (techs.length * 3.9)));
		this.s = Math.min(1.9, this.w / 300);
		this.settle(this.weights.length ? 240 : 0);
	}

	drop(n: number) {
		const from = this.weights.length;
		techs.slice(from, from + n).forEach((t, i) => {
			const k = from + i;
			this.weights.push({
				id: t.id,
				color: groups.find((g) => g.id === t.group)!.color,
				x: this.w * (0.5 + 0.34 * Math.sin(k * 2.4)),
				y: -this.r * (1.5 + i * 1.6),
				vx: 0,
				vy: 0,
				turn: Math.sin(k * 5.1) * 0.5
			});
		});
		if (this.still) {
			this.settle(1400);
			this.refresh();
		}
	}

	clear() {
		this.weights = [];
		this.squash = 1;
		this.refresh();
	}

	private settle(steps: number) {
		for (let i = 0; i < steps; i++) this.move();
	}

	protected override step(dt: number) {
		super.step(dt);
		this.owed += dt;
		for (; this.owed > STEP; this.owed -= STEP) this.move();
	}

	/** Where the floor is, which is higher where he is. */
	private ground(x: number) {
		const floor = this.h - 16;
		const d = (x - (this.w / 2 - 8 * this.s)) / (46 * this.s);
		return Math.abs(d) < 1 ? floor - (13 + 20 * this.squash) * this.s * Math.sqrt(1 - d * d) : floor;
	}

	private move() {
		const { weights, r } = this;
		const load = weights.filter((p) => p.y > this.h * 0.3).length / techs.length;
		this.squash += (1 - load - this.squash) * 0.02;
		for (const p of weights) {
			p.vy += 2100 * STEP;
			p.x += p.vx * STEP;
			p.y += p.vy * STEP;
			p.vx *= 0.995;
		}
		for (let pass = 0; pass < 3; pass++) {
			for (let i = 0; i < weights.length; i++) {
				const p = weights[i];
				for (let j = i + 1; j < weights.length; j++) {
					const q = weights[j];
					const [dx, dy] = [q.x - p.x, q.y - p.y];
					const d = Math.hypot(dx, dy) || 0.01;
					if (d >= r * 2) continue;
					const [nx, ny] = [dx / d, dy / d];
					const push = (r * 2 - d) / 2;
					p.x -= nx * push;
					p.y -= ny * push;
					q.x += nx * push;
					q.y += ny * push;
					const speed = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
					if (speed < 0) {
						p.vx += speed * nx * 0.55;
						p.vy += speed * ny * 0.55;
						q.vx -= speed * nx * 0.55;
						q.vy -= speed * ny * 0.55;
					}
				}
				p.x = Math.max(r, Math.min(this.w - r, p.x));
				const ground = this.ground(p.x) - r;
				if (p.y > ground) {
					p.y = ground;
					if (p.vy > 0) p.vy *= -0.12;
					p.vx *= 0.9;
				}
			}
		}
	}

	protected draw() {
		const { ctx, w, h, r, s } = this;
		ctx.fillStyle = '#0b0507';
		ctx.fillRect(0, h - 16, w, 16);
		const man = (part: 'body' | 'head') => {
			ctx.save();
			ctx.translate(w / 2, h - 16);
			ctx.scale(s, s);
			lying(ctx, part, this.time, this.squash, 0.3 + (1 - this.squash) * 0.7);
			ctx.restore();
		};
		man('body');
		for (const p of this.weights) {
			ctx.save();
			ctx.translate(p.x, p.y);
			ctx.rotate(p.turn + p.vx * 0.0006);
			ctx.fillStyle = '#1d191d';
			ctx.beginPath();
			ctx.arc(0, 0, r * 0.98, 0, TAU);
			ctx.fill();
			ctx.strokeStyle = p.color;
			ctx.lineWidth = r * 0.1;
			ctx.beginPath();
			ctx.arc(0, 0, r * 0.86, 0, TAU);
			ctx.stroke();
			const icon = icons[p.id];
			const k = (r * 1.02) / icon.size;
			ctx.scale(k, k);
			ctx.translate(-icon.size / 2, -icon.size / 2);
			ctx.fillStyle = '#f6e7cf';
			ctx.fill(new Path2D(icon.path));
			ctx.restore();
		}
		// However much lands on him, he can always see it.
		man('head');
	}
}
