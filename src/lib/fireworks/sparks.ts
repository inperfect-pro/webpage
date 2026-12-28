import type { Icon } from '#lib/data/icons.ts';

interface Spark {
	x: number;
	y: number;
	vx: number;
	vy: number;
	age: number;
	life: number;
	size: number;
	color: string;
	/** Where this spark hangs before it falls, when it is part of a logo. */
	home?: { x: number; y: number; x0: number; y0: number; hold: number };
}

interface Rocket {
	x: number;
	y: number;
	x0: number;
	y0: number;
	x1: number;
	y1: number;
	age: number;
	time: number;
	color: string;
	done: () => void;
}

const TAU = Math.PI * 2;
const GRAVITY = 150;

const samples = new Map<Icon, { x: number; y: number }[]>();

/** Samples a logo into points in the range -0.5 to 0.5. */
function sample(icon: Icon): { x: number; y: number }[] {
	const cached = samples.get(icon);
	if (cached) return cached;
	// Heavier logos get a coarser grid, so every one costs a similar number of sparks.
	let points = grid(icon, 46);
	if (points.length > 750) points = grid(icon, 34);
	samples.set(icon, points);
	return points;
}

function grid(icon: Icon, side: number) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = side;
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
	ctx.scale(side / icon.size, side / icon.size);
	ctx.fill(new Path2D(icon.path));
	const { data } = ctx.getImageData(0, 0, side, side);
	const points: { x: number; y: number }[] = [];
	for (let y = 0; y < side; y++)
		for (let x = 0; x < side; x++)
			if (data[(y * side + x) * 4 + 3] > 110) points.push({ x: x / side - 0.5, y: y / side - 0.5 });
	return points;
}

/** Moving sparks and rockets. The owner calls step and draw, and may stop when `busy` is false. */
export class Sparks {
	private sparks: Spark[] = [];
	private rockets: Rocket[] = [];

	get busy() {
		return this.sparks.length > 0 || this.rockets.length > 0;
	}

	burst(x: number, y: number, colors: string[], power = 1, count = 110) {
		for (let i = 0; i < count; i++) {
			const ring = i % 3;
			const a = (i / count) * TAU * 3 + Math.random() * 0.12;
			const speed = (330 - ring * 95 + Math.random() * 45) * power;
			this.sparks.push({
				x,
				y,
				vx: Math.cos(a) * speed,
				vy: Math.sin(a) * speed,
				age: 0,
				life: 0.9 + Math.random() * 0.7,
				size: 2.6 - ring * 0.4,
				color: colors[ring % colors.length]
			});
		}
	}

	/** A shell whose stars hang in the air as a logo, then fall. */
	logo(x: number, y: number, icon: Icon, color: string, side: number) {
		for (const p of sample(icon)) {
			this.sparks.push({
				x,
				y,
				vx: p.x * 60,
				vy: -20 + p.y * 30,
				age: 0,
				life: 1.9 + Math.random() * 0.7,
				size: Math.max(1.5, side / 78),
				color,
				home: { x: x + p.x * side, y: y + p.y * side, x0: x, y0: y, hold: 1 + Math.random() * 0.25 }
			});
		}
		this.burst(x, y, ['#ffffff', color], side / 260, 48);
	}

	rocket(from: { x: number; y: number }, to: { x: number; y: number }, color: string, done: () => void) {
		const time = 0.45 + Math.min(0.55, Math.hypot(to.x - from.x, to.y - from.y) / 1400);
		this.rockets.push({ x: from.x, y: from.y, x0: from.x, y0: from.y, x1: to.x, y1: to.y, age: 0, time, color, done });
	}

	step(dt: number) {
		for (const r of this.rockets) {
			r.age += dt;
			const t = Math.min(1, r.age / r.time);
			const e = 1 - (1 - t) ** 2;
			r.x = r.x0 + (r.x1 - r.x0) * e + Math.sin(t * 14) * 3 * (1 - t);
			r.y = r.y0 + (r.y1 - r.y0) * e;
			this.sparks.push({
				x: r.x,
				y: r.y,
				vx: (Math.random() - 0.5) * 30,
				vy: 40 + Math.random() * 40,
				age: 0,
				life: 0.35 + Math.random() * 0.3,
				size: 1.8,
				color: r.color
			});
		}
		const landed = this.rockets.filter((r) => r.age >= r.time);
		this.rockets = this.rockets.filter((r) => r.age < r.time);
		landed.forEach((r) => r.done());

		const drag = Math.exp(-2.1 * dt);
		for (const s of this.sparks) {
			s.age += dt;
			if (s.home && s.age < s.home.hold) {
				const t = Math.min(1, s.age / 0.5);
				const e = 1 - (1 - t) ** 4;
				s.x = s.home.x0 + (s.home.x - s.home.x0) * e;
				s.y = s.home.y0 + (s.home.y - s.home.y0) * e;
				continue;
			}
			s.vx *= drag;
			s.vy = s.vy * drag + GRAVITY * dt;
			s.x += s.vx * dt;
			s.y += s.vy * dt;
		}
		this.sparks = this.sparks.filter((s) => s.age < s.life);
	}

	draw(ctx: CanvasRenderingContext2D) {
		ctx.lineCap = 'round';
		for (const s of this.sparks) {
			const left = 1 - s.age / s.life;
			ctx.globalAlpha = Math.min(1, left * 2.2);
			ctx.strokeStyle = ctx.fillStyle = s.color;
			const hanging = s.home && s.age < s.home.hold;
			if (hanging) {
				ctx.beginPath();
				ctx.arc(s.x, s.y, s.size, 0, TAU);
				ctx.fill();
			} else {
				ctx.lineWidth = s.size * (0.5 + left * 0.8);
				ctx.beginPath();
				ctx.moveTo(s.x - s.vx * 0.045, s.y - s.vy * 0.045);
				ctx.lineTo(s.x, s.y);
				ctx.stroke();
			}
		}
		for (const r of this.rockets) {
			ctx.globalAlpha = 1;
			ctx.fillStyle = '#fff';
			ctx.beginPath();
			ctx.arc(r.x, r.y, 2.6, 0, TAU);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	}
}
