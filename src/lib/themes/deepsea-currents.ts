import type { Point } from '../fireworks/layout.ts';
import { sea } from './deepsea.ts';
import { fade, fishPath, glow, glowOf } from './deepsea-creatures.ts';
import { MapStage, techOf } from './mapstage.ts';
import type { Link, Track } from './stage.ts';

const TAU = Math.PI * 2;

/** Technologies are bubbles of light, connections are currents, and shoals of fish are the data. */
export class Currents extends MapStage {
	protected override bow = 0.2;

	protected override step(dt: number) {
		super.step(dt);
		if (sea.calm) this.time -= dt;
	}

	/** A line beside the track, waving a little like water does. */
	private stream(track: Track, laid: number, side: number) {
		const { ctx } = this;
		const end = track.length * laid;
		ctx.beginPath();
		for (let d = 0; d <= end; d += 9) {
			const p = track.at(d);
			// Streams part in the middle and meet at both ends.
			const open = Math.sin((d / track.length) * Math.PI) * 0.75 + 0.25;
			const off = side * open + Math.sin(d * 0.035 - this.time * 2 + side) * 2.2 * open;
			const [x, y] = [p.x - Math.sin(p.angle) * off, p.y + Math.cos(p.angle) * off];
			if (d === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.stroke();
	}

	protected lane(track: Track, l: Link) {
		const { ctx } = this;
		const color = glowOf[techOf(l.from).group];
		ctx.setLineDash([2, 9]);
		this.stroke(track, 0, track.length, 1.6, 'rgb(255 255 255 / 0.32)');
		ctx.setLineDash([]);
		if (l.laid <= 0) return;
		this.stroke(track, 0, track.length * l.laid, 24, fade(color, l.live ? 0.13 : 0.06));
		ctx.lineWidth = 2;
		ctx.lineDashOffset = -this.time * 58;
		[-11, -4, 4, 11].forEach((side, i) => {
			ctx.strokeStyle = fade(color, l.live ? 0.85 : 0.34);
			ctx.setLineDash(i % 2 ? [26, 16] : [14, 28]);
			this.stream(track, l.laid, side);
		});
		ctx.setLineDash([]);
		ctx.lineDashOffset = 0;
	}

	/** A shoal keeps together, and swims the way the data goes. */
	protected traveller(track: Track, l: Link, n: number) {
		const { ctx } = this;
		const color = glowOf[techOf(l.from).group];
		const size = Math.max(15, Math.min(21, this.r * 0.66));
		const count = Math.max(1, Math.round(track.length / 150));
		for (const [k, p] of this.along(track, n, 62, count).entries()) {
			ctx.globalAlpha = p.fade;
			const [c, s] = [Math.cos(p.angle), Math.sin(p.angle)];
			ctx.beginPath();
			for (let i = 0; i < 5; i++) {
				const back = -[0, 0.75, 0.85, 1.65, 1.6][i] * size + Math.sin(this.time * 2 + i) * 1.5;
				const side = [0, -0.62, 0.62, -0.2, 0.95][i] * size + Math.sin(this.time * 3 + i * 2 + k) * 1.6;
				const wag = Math.sin(this.time * 13 + i * 1.4);
				fishPath(ctx, p.x + c * back - s * side, p.y + s * back + c * side, size * (i ? 0.85 : 1.1), p.angle, wag);
			}
			ctx.lineWidth = 3;
			ctx.strokeStyle = '#04203f';
			ctx.stroke();
			ctx.fillStyle = color;
			ctx.fill();
			ctx.globalAlpha = 1;
		}
	}

	protected place(id: string, p: Point, woke: number, hot: boolean) {
		const { ctx } = this;
		const color = glowOf[techOf(id).group];
		const bob = Math.sin(this.time * 1.1 + p.x) * 2;
		const r = this.r * (0.9 + woke * 0.1) * (hot ? 1.08 + Math.sin(this.time * 3) * 0.03 : 1);
		const y = p.y + bob;
		glow(ctx, p.x, y, r * 2.5, color, 0.12 + woke * 0.2 + (hot ? 0.16 : 0));
		ctx.beginPath();
		ctx.arc(p.x, y, r, 0, TAU);
		ctx.fillStyle = '#052a4e';
		ctx.fill();
		const g = ctx.createRadialGradient(p.x - r * 0.35, y - r * 0.4, r * 0.1, p.x, y, r);
		g.addColorStop(0, fade(color, 0.12));
		g.addColorStop(0.7, fade(color, 0.1 + woke * 0.08));
		g.addColorStop(1, fade(color, 0.3 + woke * 0.35));
		ctx.fillStyle = g;
		ctx.fill();
		ctx.lineWidth = hot ? 3 : 2;
		ctx.strokeStyle = fade(color, 0.5 + woke * 0.5);
		ctx.stroke();
		this.logo(id, p.x, y, r * 0.98, woke > 0.4 ? '#ffffff' : '#a9c6d8');
		// The shine that makes it a bubble
		ctx.strokeStyle = 'rgb(255 255 255 / 0.9)';
		ctx.lineWidth = 2.4;
		ctx.beginPath();
		ctx.arc(p.x, y, r * 0.8, Math.PI * 1.1, Math.PI * 1.36);
		ctx.stroke();
		this.label(id, p.x, p.y + this.r * 1.24, `700 ${this.w < 500 ? 15 : 18}px 'Bellota Text', sans-serif`, '#ffffff', 'rgb(4 38 72 / 0.85)');
	}
}
