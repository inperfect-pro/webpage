import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
/** How far each arm winds on its way down. */
const WIND = 1.5;
const ARMS = 9;
/** Depth of the throat. At depth d, everything is e^-d of its size at the mouth. */
const DEEP = 3.6;

/**
 * A dark vortex, seen from right in front of its mouth. Things shrink as they
 * go down, the way they do with distance, so the eye reads a drop and not a disc.
 */
export class Vortex extends Stage {
	private dust = Array.from({ length: 64 }, (_, i) => ({
		from: (i * 0.618) % 1,
		angle: (i * i * 1.713) % TAU,
		pace: 0.13 + ((i * 7) % 11) * 0.012,
		size: 0.7 + ((i * 5) % 7) * 0.2
	}));

	private get rx() {
		return this.w * 0.4;
	}
	private get ry() {
		return this.h * 0.4;
	}

	/** A point on the wall. The far end sways, as if it were looking for you. */
	private at(angle: number, depth: number) {
		const near = Math.exp(-depth);
		const sway = Math.min(1, 1 - near);
		return {
			x: Math.cos(angle) * this.rx * near + Math.sin(this.time * 0.6) * this.rx * 0.13 * sway,
			y: Math.sin(angle) * this.ry * near + Math.cos(this.time * 0.47) * this.ry * 0.09 * sway,
			near
		};
	}

	/** The arms wind against the way they turn, which is what makes them run inwards. */
	private twist(depth: number) {
		return this.time * 1.5 - depth * WIND;
	}

	protected draw() {
		const { ctx, w, h } = this;
		ctx.save();
		ctx.translate(w / 2, h / 2);
		this.mouth();
		for (let i = 0; i < ARMS; i++) this.arm((i / ARMS) * TAU, i);
		this.ribs();
		this.throat();
		this.debris();
		ctx.restore();
	}

	/** Darkness that leaks out into the hall. */
	private mouth() {
		const { ctx, rx, ry } = this;
		ctx.save();
		ctx.scale(rx, ry);
		const dark = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.24);
		dark.addColorStop(0, '#000');
		dark.addColorStop(0.55, '#0d0a1a');
		dark.addColorStop(0.8, 'rgb(38 32 66 / 0.95)');
		dark.addColorStop(1, 'rgb(38 32 66 / 0)');
		ctx.fillStyle = dark;
		ctx.beginPath();
		ctx.arc(0, 0, 1.24, 0, TAU);
		ctx.fill();
		ctx.restore();
	}

	/** One arm of cloud, wide at the mouth and a thread at the bottom. */
	private arm(start: number, n: number) {
		// Each arm begins at its own distance outside the mouth, so that the edge is torn.
		const out = -0.13 - 0.1 * Math.sin(n * 2.7 + this.time * 0.8);
		const width = (TAU / ARMS) * (n % 3 === 0 ? 0.8 : 0.55);
		this.ribbon(start - width * 0.35, width * 1.3, out + 0.06, [70, 58, 118], 0.4);
		this.ribbon(start, width, out, [104, 90, 164], 0.75);
		this.ribbon(start + width * 0.55, width * 0.45, out + 0.02, [30, 24, 56], 0.7);
		this.ribbon(start, 0.05, out, [206, 198, 244], 0.8);
	}

	/** A band along the wall that comes to a point at the mouth and fades on the way down. */
	private ribbon(start: number, width: number, out: number, [r, g, b]: number[], alpha: number) {
		const { ctx } = this;
		const steps = 48;
		const edge = (side: number, i: number) => {
			const d = out + (i / steps) * (DEEP - out);
			const { x, y } = this.at(start + this.twist(d) + side * width * Math.min(1, i / 14), d);
			ctx.lineTo(x, y);
		};
		ctx.beginPath();
		for (let i = 0; i <= steps; i++) edge(0, i);
		for (let i = steps; i >= 0; i--) edge(1, i);
		ctx.save();
		ctx.scale(this.rx, this.ry);
		const light = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 1.2);
		light.addColorStop(0, `rgb(${r * 0.2} ${g * 0.2} ${b * 0.25} / ${alpha * 0.3})`);
		light.addColorStop(0.45, `rgb(${r * 0.6} ${g * 0.6} ${b * 0.7} / ${alpha * 0.8})`);
		light.addColorStop(0.8, `rgb(${r} ${g} ${b} / ${alpha})`);
		light.addColorStop(1, `rgb(${r} ${g} ${b} / 0)`);
		ctx.fillStyle = light;
		ctx.fill();
		ctx.restore();
	}

	/** Rings of shadow that run away from you down the wall. */
	private ribs() {
		const { ctx } = this;
		for (let i = 0; i < 9; i++) {
			const d = ((i + this.time * 1.1) % 9) * (DEEP / 9);
			const { x, y, near } = this.at(0, d);
			ctx.strokeStyle = `rgb(3 2 8 / ${Math.min(0.55, d * 0.9)})`;
			ctx.lineWidth = this.rx * 0.13 * near;
			ctx.beginPath();
			ctx.ellipse(x - this.rx * near, y, this.rx * near, this.ry * near, 0, 0, TAU);
			ctx.stroke();
		}
	}

	/** Where it all goes. */
	private throat() {
		const { ctx, rx, ry } = this;
		const end = this.at(0, DEEP);
		ctx.save();
		ctx.translate(end.x - rx * end.near, end.y);
		ctx.scale(rx, ry);
		const black = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 0.55);
		black.addColorStop(0, '#000');
		black.addColorStop(0.3, 'rgb(0 0 0 / 0.86)');
		black.addColorStop(1, 'rgb(0 0 0 / 0)');
		ctx.fillStyle = black;
		ctx.beginPath();
		ctx.arc(0, 0, 0.55, 0, TAU);
		ctx.fill();
		ctx.restore();
	}

	/** Dust, and what is left of the door that used to be here. */
	private debris() {
		const { ctx } = this;
		for (const b of this.dust) {
			const t = (b.from + this.time * b.pace) % 1;
			const d = -0.2 + t * t * 3.1;
			const head = this.at(b.angle + t * 2.6, d);
			const tail = this.at(b.angle + t * 2.6 - 0.1, d - 0.09);
			ctx.strokeStyle = `rgb(222 214 255 / ${Math.min(1, t * 5, (1 - t) * 2) * 0.6})`;
			ctx.lineWidth = b.size * Math.min(1, head.near * 1.4);
			ctx.beginPath();
			ctx.moveTo(tail.x, tail.y);
			ctx.lineTo(head.x, head.y);
			ctx.stroke();
		}
		for (let i = 0; i < 7; i++) {
			const t = (i / 7 + this.time * 0.11) % 1;
			const d = -0.16 + t * t * 2.9;
			const { x, y, near } = this.at(i * 2.6 + t * 2.4, d);
			ctx.save();
			ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3);
			ctx.translate(x, y);
			ctx.rotate(i * 1.7 + this.time * (0.8 + i * 0.15));
			ctx.fillStyle = i % 2 ? '#6b5a53' : '#8a746a';
			const long = this.rx * 0.5 * near;
			ctx.fillRect(-long / 2, -long * 0.13, long, long * 0.26);
			ctx.fillStyle = 'rgb(0 0 0 / 0.35)';
			ctx.fillRect(-long / 2, long * 0.03, long, long * 0.1);
			ctx.restore();
		}
	}
}
