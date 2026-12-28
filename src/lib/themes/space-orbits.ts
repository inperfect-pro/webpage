import { techs } from '../data/content.ts';
import type { Point } from '../fireworks/layout.ts';
import { MapStage, techOf } from './mapstage.ts';
import type { Link, Track } from './stage.ts';

const TAU = Math.PI * 2;
const NAVY = '#0b1026';
const CREAM = '#f4efe2';
/** One colour for each group of technologies, everywhere on the page. */
export const paint: Record<string, string> = {
	agents: '#ff7a40',
	backend: '#f2b134',
	data: '#3fb8af',
	interface: '#f4efe2',
	platform: '#93a5f5'
};
const rnd = (n: number) => {
	const v = Math.sin(n * 91.7) * 43758.5453;
	return v - Math.floor(v);
};

/** The big screen: technologies are planets, and little rockets fly the data between them. */
export class Orbits extends MapStage {
	protected override bow = 0.2;

	protected override arrange() {
		// Smaller planets on a phone, so that more of each flight is in view
		this.largest = this.w < 500 ? 26 : 35;
		super.arrange();
	}

	protected override ground() {
		const { ctx, w, h } = this;
		ctx.fillStyle = NAVY;
		ctx.fillRect(0, 0, w, h);
		// Plotting rings, as on a paper chart
		ctx.strokeStyle = '#1b2450';
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		for (let r = 90; r < Math.hypot(w, h); r += 110) {
			ctx.moveTo(w * 0.5 + r, h * 1.1);
			ctx.arc(w * 0.5, h * 1.1, r, 0, TAU);
		}
		ctx.stroke();
		ctx.fillStyle = '#7d88b8';
		for (let i = 0; i < 90; i++) {
			const size = 1 + rnd(i + 200) * 1.6;
			ctx.fillRect(rnd(i) * w, rnd(i + 100) * h, size, size);
		}
	}

	protected lane(track: Track, l: Link) {
		const { ctx } = this;
		ctx.setLineDash([1, 9]);
		this.stroke(track, 0, track.length, 2, '#56619a');
		if (l.laid > 0) {
			// The dashes run the way the data goes
			ctx.setLineDash([9, 8]);
			ctx.lineDashOffset = l.live && !this.still ? -(this.time * 26) % 17 : 0;
			this.stroke(track, 0, track.length * l.laid, l.live ? 2.6 : 2, l.live ? CREAM : '#7d88b8');
			ctx.lineDashOffset = 0;
		}
		ctx.setLineDash([]);
	}

	protected traveller(track: Track, l: Link, n: number) {
		const { ctx } = this;
		const color = paint[techOf(l.from).group];
		const k = Math.max(0.85, Math.min(1.25, this.r / 28));
		for (const p of this.along(track, n, 58, track.length > 230 ? 2 : 1)) {
			const at = this.r * 0.85 + p.d;
			ctx.globalAlpha = p.fade;
			// A tapering trail in the colour of the planet it left
			for (const [from, width] of [[52, 3], [36, 6], [22, 9]])
				this.stroke(track, Math.max(this.r * 0.8, at - from * k), at - 6 * k, width * k, color);
			ctx.save();
			ctx.translate(p.x, p.y);
			ctx.rotate(p.angle);
			ctx.scale(k, k);
			ctx.lineWidth = 3;
			ctx.strokeStyle = NAVY;
			ctx.beginPath();
			ctx.moveTo(-10, -5);
			ctx.lineTo(-16, -11);
			ctx.lineTo(-3, -6);
			ctx.quadraticCurveTo(8, -7, 17, 0);
			ctx.quadraticCurveTo(8, 7, -3, 6);
			ctx.lineTo(-16, 11);
			ctx.lineTo(-10, 5);
			ctx.closePath();
			ctx.stroke();
			ctx.fillStyle = CREAM;
			ctx.fill();
			ctx.fillStyle = color === CREAM ? '#ff6b2c' : color;
			ctx.beginPath();
			ctx.arc(1, 0, 3.4, 0, TAU);
			ctx.fill();
			ctx.restore();
			ctx.globalAlpha = 1;
		}
	}

	protected place(id: string, p: Point, woke: number, hot: boolean) {
		const { ctx } = this;
		const n = techs.findIndex((t) => t.id === id);
		const kind = n % 4;
		const lit = woke > 0.5;
		const color = lit ? paint[techOf(id).group] : '#2b3463';
		const r = this.r * (0.84 + woke * 0.12);
		ctx.save();
		ctx.translate(p.x, p.y);
		// Keeps the orbits from running up to the planet's edge
		ctx.fillStyle = NAVY;
		ctx.beginPath();
		ctx.arc(0, 0, r + 5, 0, TAU);
		ctx.fill();
		if (hot) {
			ctx.strokeStyle = color;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(0, 0, r + 9, 0, TAU);
			ctx.stroke();
			// A moon keeps busy planets company
			const a = this.still ? -0.8 : this.time * 1.4 + n;
			ctx.fillStyle = CREAM;
			ctx.beginPath();
			ctx.arc(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9), 4, 0, TAU);
			ctx.fill();
		}
		const ring = (from: number, to: number) => {
			ctx.save();
			ctx.rotate(-0.35);
			ctx.strokeStyle = lit ? CREAM : '#56619a';
			ctx.lineWidth = r * 0.13;
			ctx.beginPath();
			ctx.ellipse(0, 0, r * 1.5, r * 0.42, 0, from, to);
			ctx.stroke();
			ctx.restore();
		};
		if (kind === 0) ring(Math.PI, TAU);
		ctx.save();
		ctx.beginPath();
		ctx.arc(0, 0, r, 0, TAU);
		ctx.clip();
		ctx.fillStyle = color;
		ctx.fillRect(-r, -r, r * 2, r * 2);
		ctx.fillStyle = 'rgb(11 16 38 / 0.15)';
		if (kind === 1) {
			ctx.rotate(-0.3);
			for (const [y, tall] of [[-0.72, 0.2], [-0.3, 0.12], [0.36, 0.28], [0.84, 0.2]])
				ctx.fillRect(-r * 1.2, y * r, r * 2.4, tall * r);
			ctx.rotate(0.3);
		} else if (kind === 2) {
			for (const [x, y, size] of [[-0.7, -0.45, 0.22], [0.62, -0.62, 0.16], [0.72, 0.4, 0.26], [-0.55, 0.68, 0.2], [0.05, 0.9, 0.14]]) {
				ctx.beginPath();
				ctx.arc(x * r, y * r, size * r, 0, TAU);
				ctx.fill();
			}
		} else if (kind === 3) {
			ctx.beginPath();
			ctx.ellipse(-r * 0.7, -r * 0.6, r * 0.75, r * 0.42, 0.5, 0, TAU);
			ctx.ellipse(r * 0.65, r * 0.75, r * 0.8, r * 0.38, -0.4, 0, TAU);
			ctx.fill();
		}
		// Shadow on the side away from the sun
		ctx.beginPath();
		ctx.arc(0, 0, r * 1.1, 0, TAU);
		ctx.arc(-r * 0.3, -r * 0.22, r * 1.04, 0, TAU, true);
		ctx.fill('evenodd');
		ctx.restore();
		this.logo(id, 0, 0, r * 1.02, lit ? NAVY : '#aab3dc');
		if (kind === 0) {
			// The near half of the ring passes low, clear of the icon
			ctx.beginPath();
			ctx.rect(-r * 2, r * 0.1, r * 1.35, r * 2);
			ctx.rect(r * 0.75, -r * 2, r * 2, r * 4);
			ctx.clip();
			ring(0, Math.PI);
		}
		ctx.restore();
		this.label(id, p.x, p.y + this.r * 1.36, `600 ${this.w < 500 ? 14 : 16}px 'Instrument Sans', sans-serif`, CREAM, NAVY);
	}
}
