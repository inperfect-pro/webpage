import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
/** How far the hole leans, and how flat its disc is. */
const LEAN = -0.32;
const FLAT = 0.24;

/** A black hole where a door used to be. What is left of the frame is on its way in. */
export class Hole extends Stage {
	private bits = Array.from({ length: 130 }, (_, i) => ({
		from: (i * 0.618) % 1,
		angle: i * 2.4,
		pace: 0.05 + ((i * 7) % 11) * 0.006,
		size: 0.8 + ((i * 5) % 7) * 0.22
	}));

	protected draw() {
		const { ctx, w, h, time } = this;
		const r = Math.min(w * 0.24, h * 0.2);
		ctx.save();
		ctx.translate(w / 2, h / 2);
		const haze = ctx.createRadialGradient(0, 0, r, 0, 0, r * 2.05);
		haze.addColorStop(0, 'rgb(255 120 40 / 0.34)');
		haze.addColorStop(1, 'rgb(255 80 20 / 0)');
		ctx.fillStyle = haze;
		ctx.fillRect(-w / 2, -h / 2, w, h);
		this.planks(r);
		ctx.rotate(LEAN);
		this.disc(r, Math.PI, TAU);
		// Light from behind, bent over the top and under the bottom
		for (const [grow, width, color] of [
			[1.34, 0.36, 'rgb(170 44 12 / 0.6)'],
			[1.24, 0.2, 'rgb(255 122 30 / 0.85)'],
			[1.13, 0.08, '#fff0cf']
		] as const) {
			ctx.strokeStyle = color;
			ctx.lineWidth = r * width;
			ctx.beginPath();
			ctx.arc(0, 0, r * grow, 0, TAU);
			ctx.stroke();
		}
		ctx.fillStyle = '#000';
		ctx.beginPath();
		ctx.arc(0, 0, r * 1.07, 0, TAU);
		ctx.fill();
		this.disc(r, 0, Math.PI);
		for (const b of this.bits) {
			const t = (b.from + time * b.pace) % 1;
			const far = r * (1.15 + (1 - t) ** 1.5 * 0.95);
			const a = b.angle + t * 9;
			const y = Math.sin(a) * far * FLAT;
			if (y < 0 && far < r * 1.5) continue;
			ctx.fillStyle = `rgb(255 ${170 + t * 70} ${90 + t * 130} / ${Math.min(1, t * 3)})`;
			ctx.fillRect(Math.cos(a) * far, y, b.size * 1.8, b.size);
		}
		ctx.restore();
	}

	private disc(r: number, from: number, to: number) {
		const { ctx } = this;
		for (let i = 0; i < 13; i++) {
			const t = i / 12;
			const far = r * (2.02 - t * 0.78);
			ctx.strokeStyle = `rgb(${165 + t * 90} ${38 + t * 180} ${10 + t * 150} / ${0.4 + t * 0.5})`;
			ctx.lineWidth = r * 0.075 * (1 + 0.35 * Math.sin(this.time * 2 + i * 1.9));
			ctx.beginPath();
			ctx.ellipse(0, 0, far, far * FLAT, 0, from, to);
			ctx.stroke();
		}
	}

	/** The door frame, coming apart and stretching as it falls. */
	private planks(r: number) {
		const { ctx, h } = this;
		const up = h * 0.42;
		for (let i = 0; i < 9; i++) {
			const t = (i / 9 + this.time * 0.035) % 1;
			const a = i * 0.698 + t * 2.2;
			const far = 1 - t;
			const x = Math.cos(a) * r * (1 + far * 0.95);
			const y = Math.sin(a) * (r + (up - r) * far);
			ctx.save();
			ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 4);
			ctx.translate(x, y);
			ctx.rotate(Math.atan2(y, x) + far * (1.2 + i));
			ctx.fillStyle = i % 2 ? '#5b4a43' : '#75615a';
			const long = r * (0.8 + t * 0.6);
			const thin = r * 0.24 * (0.35 + far * 0.65);
			ctx.fillRect(-long / 2, -thin / 2, long, thin);
			ctx.restore();
		}
	}
}
