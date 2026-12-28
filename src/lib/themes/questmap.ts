import type { Point } from '../fireworks/layout.ts';
import { MapStage, techOf } from './mapstage.ts';
import type { Link, Track } from './stage.ts';

const INK = '#3a1d10';
const TAU = Math.PI * 2;
export const tincture: Record<string, string> = {
	agents: '#a3222a',
	backend: '#c98a12',
	data: '#2f7a4d',
	interface: '#2a5fa8',
	platform: '#6f3f94'
};
const rnd = (n: number) => {
	const v = Math.sin(n * 91.7) * 43758.5453;
	return v - Math.floor(v);
};

interface Doodle {
	x: number;
	y: number;
	kind: 'peak' | 'tree' | 'wave';
	size: number;
}

/** A campaign map. Wagons carry the data from town to town along the roads. */
export class QuestMap extends MapStage {
	private doodles: Doodle[] = [];

	/** Mountains, woods and water, wherever there is no road or town. */
	protected override landscape() {
		this.doodles = [];
		const busy = [
			...[...this.at.values()].flatMap((p) => [p, { x: p.x, y: p.y + this.r * 1.7 }]).map((p) => ({ ...p, r: this.r * 1.9 })),
			...this.tracks.flatMap((t) => t.points.map((p) => ({ ...p, r: 34 })))
		];
		for (let n = 0; n < 260 && this.doodles.length < (this.w * this.h) / 9500; n++) {
			const x = 20 + rnd(n) * (this.w - 40);
			const y = 26 + rnd(n + 500) * (this.h - 44);
			const zone = Math.sin(x * 0.006 + 1) + Math.cos(y * 0.009);
			const kind = zone > 0.7 ? 'peak' : zone < -0.5 ? 'wave' : 'tree';
			const size = 11 + rnd(n + 900) * 9;
			if (busy.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + size * 0.6)) continue;
			this.doodles.push({ x, y, kind, size });
			busy.push({ x, y, r: size * 1.2 });
		}
		this.doodles.sort((a, b) => a.y - b.y);
	}

	protected override ground() {
		this.doodles.forEach((d) => this.doodle(d));
	}

	protected lane(track: Track, l: Link) {
		const { ctx } = this;
		// Where the road will go
		ctx.globalAlpha = 0.4;
		ctx.setLineDash([3, 9]);
		this.stroke(track, 0, track.length, 2.5, INK);
		ctx.setLineDash([]);
		ctx.globalAlpha = 1;
		if (l.laid <= 0) return;
		this.stroke(track, 0, track.length * l.laid, 17, INK);
		this.stroke(track, 0, track.length * l.laid, 12, '#f2dfae');
		this.arrows(track, l.laid, l.live);
	}

	/** Chevrons that roll along the road, so the direction reads even in a still picture. */
	private arrows(track: Track, laid: number, live: boolean) {
		const { ctx } = this;
		const gap = 22;
		const shift = live && !this.still ? (this.time * 34) % gap : gap / 2;
		ctx.strokeStyle = live ? '#b3261e' : '#b99a5c';
		ctx.lineWidth = 3;
		ctx.beginPath();
		for (let d = shift + this.r * 0.6; d < track.length * laid - this.r * 0.6; d += gap) {
			const p = track.at(d);
			const [c, s] = [Math.cos(p.angle), Math.sin(p.angle)];
			for (const side of [-1, 1]) {
				ctx.moveTo(p.x + c * 3, p.y + s * 3);
				ctx.lineTo(p.x - c * 2.5 - s * 4 * side, p.y - s * 2.5 + c * 4 * side);
			}
		}
		ctx.stroke();
	}

	/** Wagons, whose cover wears the colour of the town the load came from. */
	protected traveller(track: Track, l: Link, n: number) {
		for (const p of this.along(track, n, 46)) this.wagon(p, tincture[techOf(l.from).group]);
	}

	private wagon(p: { x: number; y: number; angle: number; d: number; fade: number }, color: string) {
		const { ctx } = this;
		const k = Math.min(1.15, Math.max(0.85, this.r / 26));
		const left = Math.cos(p.angle) < -0.05;
		const roll = this.still ? 0 : p.d / 5;
		ctx.save();
		ctx.globalAlpha = p.fade;
		ctx.translate(p.x, p.y - 5 + Math.abs(Math.sin(roll * 1.3)) * -1.6);
		ctx.scale(left ? -k : k, k);
		ctx.lineWidth = 2;
		ctx.strokeStyle = INK;
		ctx.fillStyle = '#7a4a24';
		ctx.beginPath();
		ctx.rect(-15, -3, 30, 8);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#fff6de';
		ctx.beginPath();
		ctx.moveTo(-15, -3);
		ctx.quadraticCurveTo(-18, -21, 0, -21);
		ctx.quadraticCurveTo(18, -21, 15, -3);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.moveTo(-6, -3);
		ctx.lineTo(-6, -20);
		ctx.quadraticCurveTo(0, -22, 6, -20);
		ctx.lineTo(6, -3);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		for (const x of [-9, 9]) {
			ctx.save();
			ctx.translate(x, 7);
			ctx.rotate(roll);
			ctx.fillStyle = '#c98f4a';
			ctx.beginPath();
			ctx.arc(0, 0, 5.5, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(-5, 0);
			ctx.lineTo(5, 0);
			ctx.moveTo(0, -5);
			ctx.lineTo(0, 5);
			ctx.lineWidth = 1.3;
			ctx.stroke();
			ctx.restore();
			ctx.lineWidth = 2;
		}
		ctx.restore();
	}

	protected place(id: string, p: Point, woke: number, hot: boolean) {
		const { ctx } = this;
		const tech = techOf(id);
		const k = (this.r / 40) * (0.8 + woke * 0.2) * (hot && !this.still ? 1.1 + Math.sin(this.time * 4) * 0.03 : 1);
		ctx.save();
		ctx.translate(p.x, p.y);
		if (hot) {
			ctx.fillStyle = 'rgb(224 171 47 / 0.45)';
			ctx.beginPath();
			ctx.arc(0, 0, this.r * 1.45, 0, TAU);
			ctx.fill();
		}
		ctx.scale(k, k);
		ctx.beginPath();
		ctx.moveTo(-36, -38);
		ctx.quadraticCurveTo(0, -47, 36, -38);
		ctx.quadraticCurveTo(40, 14, 0, 45);
		ctx.quadraticCurveTo(-40, 14, -36, -38);
		ctx.closePath();
		ctx.fillStyle = woke > 0.5 ? tincture[tech.group] : '#b9a274';
		ctx.fill();
		ctx.lineWidth = 9;
		ctx.strokeStyle = INK;
		ctx.stroke();
		ctx.lineWidth = 5;
		ctx.strokeStyle = woke > 0.5 ? '#e0ab2f' : '#8d7a52';
		ctx.stroke();
		this.logo(id, 0, -7, 40, '#fff6de');
		ctx.restore();
		this.label(id, p.x, p.y + this.r * 1.32, `600 ${this.w < 500 ? 16 : 19}px Grenze, serif`, INK, '#ecd9ab');
	}

	private doodle({ x, y, kind, size: s }: Doodle) {
		const { ctx } = this;
		ctx.save();
		ctx.translate(x, y);
		ctx.globalAlpha = 0.42;
		ctx.strokeStyle = ctx.fillStyle = '#7a5230';
		ctx.lineWidth = 1.8;
		ctx.beginPath();
		if (kind === 'peak') {
			ctx.moveTo(-s, s * 0.6);
			ctx.lineTo(0, -s);
			ctx.lineTo(s, s * 0.6);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(0, -s);
			ctx.lineTo(s, s * 0.6);
			ctx.lineTo(s * 0.25, s * 0.6);
			ctx.lineTo(s * 0.4, -s * 0.1);
			ctx.fill();
		} else if (kind === 'tree') {
			ctx.moveTo(0, s * 0.7);
			ctx.lineTo(0, 0);
			ctx.moveTo(-s * 0.5, s * 0.2);
			ctx.lineTo(0, -s * 0.9);
			ctx.lineTo(s * 0.5, s * 0.2);
			ctx.closePath();
			ctx.stroke();
		} else {
			for (const row of [-0.3, 0.3]) {
				ctx.moveTo(-s, row * s);
				ctx.quadraticCurveTo(-s / 2, row * s - 6, 0, row * s);
				ctx.quadraticCurveTo(s / 2, row * s + 6, s, row * s);
			}
			ctx.stroke();
		}
		ctx.restore();
	}
}

