import type { PartId } from '../harness.ts';
import { flames, seated, walking } from './figure.ts';
import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
/** Always the same mess, so that still frames and resizes agree. */
const chance = (n: number) => {
	const x = Math.sin(n * 127.1) * 43758.5453;
	return x - Math.floor(x);
};

/** The stage down there: a chair on a grill, and an audience that never goes home. */
export class Pit extends Stage {
	straps: Partial<Record<PartId, boolean>> = {};
	protected crowd = true;
	protected man = { x: 0, y: 0, s: 1 };

	protected override arrange() {
		const floor = this.h * (this.crowd ? 0.8 : 0.86);
		const s = Math.max(0.1, Math.min((floor - 14) / 196, this.w / 250, 2.7));
		this.man = { x: this.w / 2, y: floor - 6, s };
	}

	protected get heat() {
		return Object.values(this.straps).filter(Boolean).length / 4;
	}

	protected draw() {
		const { x, y, s } = this.man;
		this.beam();
		this.embers();
		flames(this.ctx, x - 78 * s, y + 5 * s, 156 * s, (46 + this.heat * 24) * s, this.time);
		this.figure(x, y, s);
		this.grill(x, y, s);
		flames(this.ctx, x - 92 * s, y + 22 * s, 184 * s, (21 + this.heat * 14) * s, this.time, 9);
		if (this.crowd) this.audience();
	}

	protected figure(x: number, y: number, s: number) {
		this.at(x, y, s, () =>
			seated(this.ctx, { time: this.time, pain: 0.55 + this.heat * 0.45, straps: this.straps })
		);
	}

	protected at(x: number, y: number, s: number, draw: () => void) {
		this.ctx.save();
		this.ctx.translate(x, y);
		this.ctx.scale(s, s);
		draw();
		this.ctx.restore();
	}

	/** One light, straight from above. */
	protected beam() {
		const { ctx } = this;
		const { x, y, s } = this.man;
		const light = ctx.createLinearGradient(0, 0, 0, y);
		light.addColorStop(0, 'rgb(206 198 244 / 0.3)');
		light.addColorStop(1, 'rgb(150 132 230 / 0.1)');
		ctx.fillStyle = light;
		ctx.beginPath();
		ctx.moveTo(x - 34 * s, 0);
		ctx.lineTo(x + 34 * s, 0);
		ctx.lineTo(x + 118 * s, y + 10 * s);
		ctx.lineTo(x - 118 * s, y + 10 * s);
		ctx.fill();
	}

	private grill(x: number, y: number, s: number) {
		const { ctx } = this;
		// Coals that breathe
		for (let i = 0; i < 22; i++) {
			const cx = x + ((i + 0.5) / 22 - 0.5) * 186 * s;
			const glow = 0.5 + 0.5 * Math.sin(this.time * 1.7 + i * 2.3);
			ctx.fillStyle = `rgb(${64 + glow * 90} ${46 + glow * 84} ${140 + glow * 110})`;
			ctx.beginPath();
			ctx.ellipse(cx, y + (16 + chance(i) * 7) * s, 8 * s, 6 * s, chance(i + 40) * 3, 0, TAU);
			ctx.fill();
		}
		ctx.fillStyle = '#07050f';
		ctx.fillRect(x - 98 * s, y - 1, 196 * s, 6 * s);
		for (let i = -6; i <= 6; i++) ctx.fillRect(x + i * 15 * s - 2 * s, y, 4 * s, 12 * s);
		ctx.fillRect(x - 100 * s, y + 24 * s, 200 * s, 9 * s);
	}

	protected embers() {
		const { ctx, w, h } = this;
		const n = Math.round(Math.min(90, w / 14));
		for (let i = 0; i < n; i++) {
			const t = (chance(i) + this.time * (0.05 + chance(i + 7) * 0.09)) % 1;
			const x = chance(i + 13) * w + Math.sin(this.time + i) * 14;
			ctx.fillStyle = `rgb(${140 + chance(i + 3) * 80} ${124 + chance(i + 3) * 80} 255 / ${(1 - t) * 0.85})`;
			ctx.beginPath();
			ctx.arc(x, h * (1 - t), 1 + chance(i + 21) * 1.8, 0, TAU);
			ctx.fill();
		}
	}

	/** Rows of backs, horns and the odd pair of eyes that has turned round to look at you. */
	private audience() {
		const { ctx, w, h } = this;
		const size = Math.max(17, Math.min(34, h * 0.055));
		for (let row = 0; row < 2; row++) {
			const gap = size * 2.5;
			const n = Math.ceil(w / gap) + 1;
			const base = h - size * (1.5 - row * 1.35);
			for (let i = 0; i < n; i++) {
				const k = i + row * 50;
				const laugh = Math.max(0, Math.sin(this.time * 1.1 + chance(k) * 0.8)) * Math.abs(Math.sin(this.time * 12 + k)) * 3.5;
				const x = i * gap + (row ? gap / 2 : 0) - gap * 0.25;
				const y = base - laugh + chance(k + 5) * size * 0.3;
				const r = size * (0.72 + chance(k + 9) * 0.22);
				ctx.fillStyle = row ? '#05030b' : '#120d22';
				ctx.beginPath();
				ctx.arc(x, y, r, 0, TAU);
				ctx.fill();
				ctx.beginPath();
				ctx.ellipse(x, y + r * 2.1, r * 1.7, r * 1.35, 0, Math.PI, TAU);
				ctx.rect(x - r * 1.7, y + r * 2, r * 3.4, h);
				ctx.fill();
				if (chance(k + 31) < 0.62) {
					for (const side of [-1, 1]) {
						ctx.beginPath();
						ctx.moveTo(x + side * r * 0.32, y - r * 0.84);
						ctx.quadraticCurveTo(x + side * r * 0.95, y - r * 1.05, x + side * r * 0.92, y - r * 1.75);
						ctx.quadraticCurveTo(x + side * r * 1.35, y - r * 0.95, x + side * r * 0.84, y - r * 0.4);
						ctx.fill();
					}
				}
				if (chance(k + 77) < 0.24 && (this.time + k) % 4.3 > 0.16) {
					ctx.fillStyle = '#cfc4ff';
					for (const side of [-1, 1]) {
						ctx.beginPath();
						ctx.ellipse(x + side * r * 0.36, y, r * 0.17, r * 0.12, side * 0.4, 0, TAU);
						ctx.fill();
					}
				}
			}
		}
	}
}

const WALK = 1.9;

/** The way out, on the right, and the way in, on the left. They are the same hole. */
export class Loop extends Pit {
	protected override crowd = false;
	/** Seconds into the attempt, or null while he sits. */
	private leaving: number | null = null;
	onback: () => void = () => {};

	run() {
		if (this.leaving !== null) return;
		if (this.still) return this.onback();
		this.leaving = 0;
	}

	protected override step(dt: number) {
		super.step(dt);
		if (this.leaving === null) return;
		this.leaving += dt;
		if (this.leaving > WALK * 2) {
			this.leaving = null;
			this.onback();
		}
	}

	/** The size of the holes, which have to fit beside the chair. */
	private get wide() {
		return Math.min(this.man.s, this.w / 420);
	}

	private get edge() {
		return Math.min(this.w / 2 - 48 * this.wide, 300 * this.man.s);
	}

	protected override draw() {
		const { x, y, s } = this.man;
		for (const side of [-1, 1]) this.hole(x + side * this.edge, y - 84 * s, this.wide);
		super.draw();
	}

	private hole(x: number, y: number, s: number) {
		const { ctx } = this;
		for (let i = 0; i < 4; i++) {
			ctx.strokeStyle = ['#3a2f6e', '#6a56b8', '#a996ff', '#eee9ff'][i];
			ctx.lineWidth = (13 - i * 3.4) * s;
			ctx.beginPath();
			ctx.ellipse(x, y, (40 - i) * s, (92 - i) * s, 0, this.time * (1 + i * 0.4), this.time * (1 + i * 0.4) + 5.6);
			ctx.stroke();
		}
		ctx.fillStyle = '#000';
		ctx.beginPath();
		ctx.ellipse(x, y, 36 * s, 88 * s, 0, 0, TAU);
		ctx.fill();
	}

	protected override figure(x: number, y: number, s: number) {
		const t = this.leaving;
		this.at(x, y, s, () => seated(this.ctx, { time: this.time, pain: 0.35, talks: true, mic: true }, t !== null));
		if (t === null) return;
		const out = t < WALK;
		const p = out ? t / WALK : t / WALK - 1;
		// He shrinks into one hole and grows out of the other.
		const near = Math.min(1, (out ? 1 - p : p) * 5);
		const at = out ? x + this.edge * p : x - this.edge * (1 - p);
		this.at(at, y - 84 * s * (1 - near), s * near, () => walking(this.ctx, this.time));
	}
}
