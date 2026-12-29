import { head } from './figure.ts';
import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
const LIQUID = '#a996ff';
const SHINE = '#eee9ff';
/** In units of the figure: the floor, and the rim, neck and end of the funnel. */
const FLOOR = 62;
const RIM = -76;
const NECK = -45;
const TIP = -23;

/** Knowledge goes in through a funnel in his head and comes out of his ears. */
export class Funnel extends Stage {
	private s = 1;
	/** What is in the funnel, what is running out of the ears, and what is on the floor. All from 0 to 1. */
	private tank = 0;
	private flow = 0;
	private puddle = 0;
	/** Seconds since the last course was thrown in. */
	private age = 9;

	protected override arrange() {
		this.s = Math.min(this.h / 182, this.w / 118);
	}

	pour() {
		this.age = 0;
		if (this.still) {
			this.age = 9;
			this.tank = 0.6;
			this.flow = 1;
			this.puddle = Math.min(1, this.puddle + 0.17);
			this.refresh();
		}
	}

	protected override step(dt: number) {
		super.step(dt);
		const before = this.age;
		this.age += dt;
		if (before < 0.5 && this.age >= 0.5) this.tank = Math.min(1, this.tank + 0.8);
		const runs = this.tank > 0 ? 1 : 0;
		this.tank = Math.max(0, this.tank - dt * 0.26);
		// It takes a moment to get through him, and no longer than that.
		this.flow += (runs - this.flow) * (1 - Math.exp(-2.6 * dt));
		this.puddle = Math.min(1, this.puddle + this.flow * dt * 0.05);
	}

	private stream(side: number) {
		const { ctx, flow, time } = this;
		const at = (u: number) => [side * (19 + 27 * u), 2 + (FLOOR - 2) * u * u];
		ctx.lineCap = 'round';
		for (const [color, width] of [
			[LIQUID, 7],
			[SHINE, 1.6]
		] as const) {
			ctx.strokeStyle = color;
			ctx.lineWidth = width * flow;
			ctx.beginPath();
			for (let u = 0; u <= 1.001; u += 0.05) {
				const [x, y] = at(u);
				ctx.lineTo(x + Math.sin(time * 13 - u * 11) * u * 1.1, y);
			}
			ctx.stroke();
		}
		ctx.fillStyle = LIQUID;
		for (let i = 0; i < 7; i++) {
			const u = (time * 1.1 + i / 7) % 1;
			const [x, y] = at(u);
			ctx.beginPath();
			ctx.arc(x + side * (3 + (i % 3) * 3) * u, y - 5 * u, 1.7 * flow, 0, TAU);
			ctx.fill();
		}
	}

	private funnel() {
		const { ctx, tank, time } = this;
		const half = (y: number) => 5 + (24 * (NECK - y)) / (NECK - RIM);
		const cone = (top: number) => {
			ctx.beginPath();
			ctx.moveTo(-half(top), top);
			ctx.lineTo(half(top), top);
			ctx.lineTo(5, NECK);
			ctx.lineTo(3.5, TIP);
			ctx.lineTo(-3.5, TIP);
			ctx.lineTo(-5, NECK);
			ctx.closePath();
		};
		ctx.fillStyle = '#1b1536';
		cone(RIM);
		ctx.fill();
		if (tank > 0) {
			const top = NECK + (RIM + 4 - NECK) * tank;
			ctx.fillStyle = LIQUID;
			cone(top);
			ctx.fill();
			ctx.fillStyle = SHINE;
			ctx.beginPath();
			ctx.ellipse(0, top, half(top), 1.6 + Math.sin(time * 6) * 0.5, 0, 0, TAU);
			ctx.fill();
		}
		ctx.strokeStyle = '#c9ccd4';
		ctx.lineWidth = 2.4;
		ctx.lineJoin = 'round';
		cone(RIM);
		ctx.stroke();
		ctx.lineCap = 'round';
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.moveTo(-31, RIM);
		ctx.lineTo(31, RIM);
		ctx.stroke();
	}

	/** One more video on its way in. */
	private video() {
		const { ctx, age } = this;
		if (age >= 0.5) return;
		const t = age / 0.5;
		ctx.save();
		ctx.translate(0, -118 + 56 * t * t);
		ctx.rotate(t * 0.5 - 0.2);
		ctx.scale(1 - t * 0.55, 1 - t * 0.55);
		ctx.fillStyle = '#ece8fb';
		ctx.fillRect(-20, -12, 40, 24);
		ctx.fillStyle = '#4b379f';
		ctx.beginPath();
		ctx.moveTo(-5, -7);
		ctx.lineTo(8, 0);
		ctx.lineTo(-5, 7);
		ctx.fill();
		ctx.restore();
	}

	protected draw() {
		const { ctx, w, h, s, time, flow } = this;
		ctx.save();
		ctx.translate(w / 2, h - FLOOR * s);
		ctx.scale(s, s);

		ctx.fillStyle = '#7fb0dc';
		ctx.beginPath();
		ctx.moveTo(-37, FLOOR);
		ctx.bezierCurveTo(-37, 36, -22, 31, -9, 29);
		ctx.lineTo(9, 29);
		ctx.bezierCurveTo(22, 31, 37, 36, 37, FLOOR);
		ctx.fill();
		ctx.fillStyle = '#e9b48c';
		ctx.fillRect(-7, 18, 14, 13);
		ctx.strokeStyle = '#a9cdee';
		ctx.lineWidth = 4;
		ctx.lineJoin = 'round';
		ctx.beginPath();
		ctx.moveTo(-10, 28);
		ctx.lineTo(0, 40);
		ctx.lineTo(10, 28);
		ctx.stroke();

		ctx.save();
		ctx.translate(Math.sin(time * 31) * flow * 0.5, 0);
		this.video();
		// The head covers the end of the funnel.
		this.funnel();
		head(ctx, { time, pain: 0.25 + flow * 0.75 });
		if (flow > 0.03) for (const side of [-1, 1]) this.stream(side);
		ctx.restore();

		const reach = w / 2 / s;
		const top = FLOOR - 2 - this.puddle * 13;
		ctx.fillStyle = '#7659ea';
		ctx.beginPath();
		ctx.moveTo(-reach, FLOOR);
		for (let i = 0; i <= 40; i++) {
			const x = -reach + (i / 40) * reach * 2;
			ctx.lineTo(x, top + Math.sin(x * 0.16 + time * 2.4) * (0.4 + flow * 0.9));
		}
		ctx.lineTo(reach, FLOOR);
		ctx.fill();
		ctx.restore();
	}
}
