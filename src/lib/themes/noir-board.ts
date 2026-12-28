import type { Point } from '../fireworks/layout.ts';
import { MapStage, labelOf } from './mapstage.ts';
import { RED, rnd } from './noir.ts';
import { Track, type Link } from './stage.ts';

const TAU = Math.PI * 2;

/** The evidence board. Notes slide along red string, from the pin they were found at to the next. */
export class Evidence extends MapStage {
	protected override largest = 42;
	private cork = document.createElement('canvas');

	/** Cards grow with the board, a little more than the places do. */
	private get side() {
		return this.r * Math.max(1, Math.min(1.3, this.w / 850));
	}

	/** String runs from pin to pin, and sags a little. */
	protected override lay(a: Point, b: Point, _i: number, _vertical: boolean) {
		const [from, to] = [this.pin(a), this.pin(b)];
		const sag = Math.min(14, Math.hypot(to.x - from.x, to.y - from.y) * 0.05);
		return new Track(
			Array.from({ length: 17 }, (_, k) => {
				const t = k / 16;
				return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * sag };
			})
		);
	}

	private pin(p: Point) {
		return { x: p.x, y: p.y - this.side * 1.2 };
	}

	/** Cork, in black and white: painted once and kept. */
	protected override landscape() {
		const { w, h } = this;
		this.cork.width = Math.ceil(w);
		this.cork.height = Math.ceil(h);
		const g = this.cork.getContext('2d')!;
		g.fillStyle = '#5a5a5a';
		g.fillRect(0, 0, w, h);
		const specks = Math.min(5200, (w * h) / 90);
		for (let i = 0; i < specks; i++) {
			const v = 40 + rnd(i + 0.3) * 110;
			g.fillStyle = `rgb(${v} ${v} ${v} / 0.5)`;
			g.fillRect(rnd(i) * w, rnd(i + 0.7) * h, 1 + rnd(i + 0.1) * 3, 1 + rnd(i + 0.9) * 2);
		}
		// A lamp above the middle, and the dark everywhere else
		const lamp = g.createRadialGradient(w / 2, h * 0.36, 0, w / 2, h * 0.5, Math.max(w, h) * 0.66);
		lamp.addColorStop(0, 'rgb(255 255 255 / 0.2)');
		lamp.addColorStop(0.4, 'rgb(0 0 0 / 0.06)');
		lamp.addColorStop(1, 'rgb(0 0 0 / 0.8)');
		g.fillStyle = lamp;
		g.fillRect(0, 0, w, h);
	}

	protected override ground() {
		this.ctx.drawImage(this.cork, 0, 0, this.w, this.h);
	}

	protected lane(track: Track, l: Link) {
		const { ctx } = this;
		ctx.setLineDash([2, 8]);
		this.stroke(track, 0, track.length, 1.5, 'rgb(235 235 235 / 0.4)');
		ctx.setLineDash([]);
		if (l.laid <= 0) return;
		const end = track.length * l.laid;
		ctx.save();
		ctx.translate(2, 5);
		this.stroke(track, 0, end, 3, 'rgb(0 0 0 / 0.4)');
		ctx.restore();
		this.stroke(track, 0, end, 3.2, RED);
		// The twist in the yarn
		ctx.setLineDash([2, 5]);
		this.stroke(track, 0, end, 1, 'rgb(255 255 255 / 0.4)');
		ctx.setLineDash([]);
	}

	/** Notes on the string, each marked with a red arrow for the way it is going. */
	protected traveller(track: Track, _l: Link, n: number) {
		const count = track.length > 300 ? 2 : 1;
		for (const p of this.along(track, n, 52, count)) this.note(p, n);
	}

	private note(p: { x: number; y: number; angle: number; d: number; fade: number }, n: number) {
		const { ctx } = this;
		const k = Math.max(0.82, Math.min(1.25, this.side / 34));
		const swing = this.still ? 0.05 : Math.sin(this.time * 3 + n) * 0.1;
		ctx.save();
		ctx.globalAlpha = p.fade;
		ctx.translate(p.x, p.y);
		ctx.rotate(swing);
		ctx.scale(k, k);
		ctx.fillStyle = 'rgb(0 0 0 / 0.45)';
		ctx.fillRect(-15, 1, 36, 27);
		ctx.fillStyle = '#fafafa';
		ctx.beginPath();
		ctx.moveTo(-18, -4);
		ctx.lineTo(18, -4);
		ctx.lineTo(18, 17);
		ctx.lineTo(12, 23);
		ctx.lineTo(-18, 23);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = '#a9a9a9';
		ctx.beginPath();
		ctx.moveTo(18, 17);
		ctx.lineTo(12, 17);
		ctx.lineTo(12, 23);
		ctx.closePath();
		ctx.fill();
		// The peg that holds it
		ctx.fillStyle = '#161616';
		ctx.fillRect(-3, -8, 6, 10);
		ctx.translate(-0.5, 12);
		ctx.rotate(p.angle - swing);
		ctx.strokeStyle = RED;
		ctx.lineWidth = 3.2;
		ctx.beginPath();
		ctx.moveTo(-9, 0);
		ctx.lineTo(8, 0);
		ctx.moveTo(3, -5);
		ctx.lineTo(8.5, 0);
		ctx.lineTo(3, 5);
		ctx.stroke();
		ctx.restore();
	}

	private tack(p: Point) {
		const { ctx } = this;
		ctx.fillStyle = 'rgb(0 0 0 / 0.5)';
		ctx.beginPath();
		ctx.arc(p.x + 2, p.y + 3, 6, 0, TAU);
		ctx.fill();
		ctx.fillStyle = RED;
		ctx.beginPath();
		ctx.arc(p.x, p.y, 6, 0, TAU);
		ctx.fill();
		ctx.fillStyle = 'rgb(255 255 255 / 0.75)';
		ctx.beginPath();
		ctx.arc(p.x - 1.8, p.y - 2, 1.7, 0, TAU);
		ctx.fill();
	}

	/** Polaroids for some, index cards for the others, none of them quite straight. */
	protected place(id: string, p: Point, woke: number, hot: boolean) {
		const { ctx } = this;
		const r = this.side;
		const seed = id.length * 3 + id.charCodeAt(0);
		const photo = seed % 2 === 0;
		const size = Math.max(16, Math.min(25, r * 0.52));
		ctx.font = `400 ${size}px 'League Gothic', sans-serif`;
		const wide = Math.max(r * 1.9, ctx.measureText(labelOf(id)).width + 12);
		const high = r * 2.5;
		const top = -r * 1.3;
		const pin = this.pin(p);
		ctx.save();
		// They hang from the pin, so that is what they turn around
		ctx.translate(pin.x, pin.y);
		ctx.rotate((rnd(seed) - 0.5) * 0.16);
		ctx.translate(0, p.y - pin.y);
		if (hot) {
			const glow = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.5);
			glow.addColorStop(0, 'rgb(255 255 255 / 0.6)');
			glow.addColorStop(1, 'rgb(255 255 255 / 0)');
			ctx.fillStyle = glow;
			ctx.fillRect(-r * 2.5, -r * 2.5, r * 5, r * 5);
		}
		ctx.fillStyle = 'rgb(0 0 0 / 0.5)';
		ctx.fillRect(-wide / 2 + 4, top + 6, wide, high);
		const paper = Math.round(158 + woke * 84);
		ctx.fillStyle = `rgb(${paper} ${paper} ${paper})`;
		ctx.fillRect(-wide / 2, top, wide, high);
		const face = high - size - 13;
		if (photo) {
			const tone = Math.round(58 - woke * 38);
			ctx.fillStyle = `rgb(${tone} ${tone} ${tone})`;
			ctx.fillRect(-wide / 2 + 5, top + 5, wide - 10, face);
			ctx.fillStyle = 'rgb(255 255 255 / 0.09)';
			ctx.beginPath();
			ctx.moveTo(-wide / 2 + 5, top + 5);
			ctx.lineTo(wide * 0.2, top + 5);
			ctx.lineTo(-wide / 2 + 5, top + 5 + face * 0.8);
			ctx.fill();
		} else {
			ctx.strokeStyle = 'rgb(0 0 0 / 0.18)';
			ctx.lineWidth = 1;
			ctx.beginPath();
			for (let y = top + 14; y < top + face; y += 8) {
				ctx.moveTo(-wide / 2, y);
				ctx.lineTo(wide / 2, y);
			}
			ctx.stroke();
		}
		this.logo(id, 0, top + 7 + face / 2, Math.min(r * 1.08, face * 0.7), photo ? '#f4f4f4' : '#111');
		ctx.fillStyle = '#111';
		ctx.font = `400 ${size}px 'League Gothic', sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(labelOf(id), 0, top + high - size / 2 - 3);
		ctx.restore();
		this.tack(pin);
	}
}
