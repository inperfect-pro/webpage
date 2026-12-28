import type { Point } from '../fireworks/layout.ts';
import { labelOf, MapStage, techOf } from './mapstage.ts';
import { Track, type Link } from './stage.ts';

const TAU = Math.PI * 2;
/** What runs in the pipes, by where it was drawn from. */
export const fluid: Record<string, string> = {
	agents: '#ff9166',
	backend: '#ffd04a',
	data: '#5ff0b0',
	interface: '#74d3ff',
	platform: '#ffa8c8'
};

/** One pipe: its bends, and the stretches between them that are made of glass. */
interface Pipe {
	bends: number[];
	glass: [number, number][];
}

/** Pressure gauges joined by brass pipes, with glass in them so that the flow can be seen. */
export class PipeWorks extends MapStage {
	private pipes: Pipe[] = [];
	private bore = 12;
	protected override largest = 38;

	protected override arrange() {
		this.pipes = [];
		super.arrange();
	}

	/** Where along a gauge's side a pipe joins it, so that two pipes never share a flange. */
	private port(i: number, end: 'from' | 'to', vertical: boolean) {
		const id = this.links[i][end];
		const other = end === 'from' ? 'to' : 'from';
		const cross = (p: Point) => (vertical ? p.x : p.y);
		const main = (p: Point) => (vertical ? p.y : p.x);
		const same = this.links
			.map((l, k) => ({ k, id: l[end], far: this.at.get(l[other])! }))
			.filter((l) => l.id === id && Math.abs(main(l.far) - main(this.at.get(id)!)) > 4)
			.sort((a, b) => cross(a.far) - cross(b.far));
		const place = same.findIndex((l) => l.k === i);
		return (place - (same.length - 1) / 2) * this.bore * 1.75;
	}

	/** Pipes run square: out of one gauge, one step sideways, and into the next. */
	protected override lay(a: Point, b: Point, i: number, vertical: boolean) {
		this.bore = Math.max(9, Math.min(13, this.r * 0.4));
		// Worked out as if the system ran left to right, and turned round at the end.
		const flip = (p: Point) => (vertical ? { x: p.y, y: p.x } : p);
		const [p, q] = [flip(a), flip(b)];
		let corners: Point[];
		if (Math.abs(p.x - q.x) < 4) corners = [p, q];
		else {
			let y1 = p.y + this.port(i, 'from', vertical);
			let y2 = q.y + this.port(i, 'to', vertical);
			if (Math.abs(y1 - y2) < this.bore * 2.2) y1 = y2 = (y1 + y2) / 2;
			const rivals = this.links
				.map((l, k) => ({ k, a: flip(this.at.get(l.from)!), b: flip(this.at.get(l.to)!) }))
				.filter((l) => Math.abs(l.a.x - p.x) < 4 && Math.abs(l.b.x - q.x) < 4);
			const shift = (rivals.findIndex((l) => l.k === i) - (rivals.length - 1) / 2) * this.bore * 1.5;
			// In a tall layout the names hang below the gauges, so the bends keep clear of them.
			const mid = (p.x + q.x) / 2 + (vertical ? (this.r * 0.1 + 22) / 2 : 0) + shift;
			corners = y1 === y2 ? [{ x: p.x, y: y1 }, { x: q.x, y: y2 }] : [{ x: p.x, y: y1 }, { x: mid, y: y1 }, { x: mid, y: y2 }, { x: q.x, y: y2 }];
		}
		const { points, bends } = elbows(corners.map(flip), this.bore * 1.15);
		const track = new Track(points);
		this.pipes[i] = { bends, glass: this.glaze(track, bends) };
		return track;
	}

	private glaze(track: Track, bends: number[]) {
		const lip = this.bore * 0.95;
		// A pipe that leaves downwards, or arrives from below, passes behind the name tag first.
		const tag = this.r * 1.2 + 24;
		const start = Math.sin(track.at(1).angle) > 0.5 ? tag : this.r * 1.02;
		const end = Math.sin(track.at(track.length).angle) < -0.5 ? tag : this.r * 1.02;
		const stops = [start, ...bends, track.length - end];
		const glass: [number, number][] = [];
		for (let i = 0; i < stops.length; i += 2) {
			const [from, to] = [stops[i] + lip, stops[i + 1] - lip];
			if (to - from > 9) glass.push([from, to]);
		}
		// Too short a pipe for straight panes gets one bent pane, so that no flow is ever hidden.
		if (!glass.some(([from, to]) => to - from > 20) && track.length - end - start > lip * 2 + 8)
			return [[start + lip, track.length - end - lip]] as [number, number][];
		return glass;
	}

	protected lane(track: Track, l: Link, n: number) {
		const { ctx, bore } = this;
		const pipe = this.pipes[n];
		const end = track.length * l.laid;
		if (l.laid < 1) {
			// Chalk on the wall where the pipe will go
			ctx.setLineDash([4, 9]);
			this.stroke(track, 0, track.length, 2, 'rgb(245 234 208 / 0.34)');
			ctx.setLineDash([]);
		}
		if (end <= 0) return;
		ctx.lineCap = 'butt';
		this.stroke(track, 0, end, bore + 4, '#070d0c');
		this.stroke(track, 0, end, bore, '#8a5a1e');
		this.stroke(track, 0, end, bore * 0.66, '#d39c46');
		this.stroke(track, 0, end, bore * 0.2, '#ffe6b0');
		const color = fluid[techOf(l.from).group];
		for (const [from, to] of pipe.glass) {
			if (from >= end) break;
			const stop = Math.min(to, end);
			this.stroke(track, from, stop, bore + 1, '#0a1614');
			ctx.globalAlpha = l.live ? 1 : 0.32;
			this.stroke(track, from, stop, bore - 3, color);
			ctx.globalAlpha = 1;
		}
		if (l.laid >= 1) this.flow(track, pipe, l, color);
		for (const [from, to] of pipe.glass) {
			if (from >= end) break;
			// A streak of light along the glass, and a flange at each end
			this.stroke(track, from, Math.min(to, end), 1.2, 'rgb(255 255 255 / 0.5)');
			for (const d of [from, to]) if (d <= end) this.flange(track, d);
		}
		ctx.lineCap = 'round';
		if (l.live && l.laid >= 1) this.puffs(track, pipe, n);
	}

	private inGlass(pipe: Pipe, d: number, room: number) {
		return pipe.glass.some(([from, to]) => d > from + room && d < to - room);
	}

	/** Arrowheads and bubbles carried along by the fluid, from the first gauge to the second. */
	private flow(track: Track, pipe: Pipe, l: Link, color: string) {
		const { ctx, bore } = this;
		const gap = 24;
		const shift = l.live && !this.still ? (this.time * 58) % gap : gap / 2;
		const half = bore * 0.36;
		ctx.strokeStyle = l.live ? '#0d1716' : color;
		ctx.lineWidth = 2.6;
		ctx.lineJoin = 'miter';
		ctx.beginPath();
		for (let d = shift; d < track.length; d += gap) {
			if (!this.inGlass(pipe, d, 5)) continue;
			const p = track.at(d);
			const [c, s] = [Math.cos(p.angle), Math.sin(p.angle)];
			ctx.moveTo(p.x - c * 3 - s * half, p.y - s * 3 + c * half);
			ctx.lineTo(p.x + c * 2.5, p.y + s * 2.5);
			ctx.lineTo(p.x - c * 3 + s * half, p.y - s * 3 - c * half);
		}
		ctx.stroke();
		ctx.lineJoin = 'round';
	}

	private flange(track: Track, d: number) {
		const { ctx, bore } = this;
		const p = track.at(d);
		const [c, s] = [Math.cos(p.angle), Math.sin(p.angle)];
		const reach = bore * 0.5 + 4;
		for (const [color, width] of [['#070d0c', 8], ['#c9923e', 5], ['#ffe6b0', 1.4]] as const) {
			ctx.strokeStyle = color;
			ctx.lineWidth = width;
			const r = reach + (width === 8 ? 1.5 : 0);
			ctx.beginPath();
			ctx.moveTo(p.x - s * r, p.y + c * r);
			ctx.lineTo(p.x + s * r, p.y - c * r);
			ctx.stroke();
		}
	}

	/** Every so often a joint lets out a wisp. */
	private puffs(track: Track, pipe: Pipe, n: number) {
		const { ctx } = this;
		pipe.bends.forEach((d, k) => {
			if (k % 2) return;
			const beat = this.still ? 0.2 : (this.time * 0.45 + n * 0.37 + k * 0.21) % 1;
			if (beat > 0.6) return;
			const t = beat / 0.6;
			const p = track.at(d);
			ctx.fillStyle = '#f5f2e4';
			for (let i = 0; i < 4; i++) {
				ctx.globalAlpha = 0.34 * (1 - t);
				ctx.beginPath();
				ctx.arc(p.x + 6 + i * 4 * t + Math.sin(i * 2.4) * 5 * t, p.y - 6 - t * (12 + i * 7), 3 + t * 8 + i, 0, TAU);
				ctx.fill();
			}
			ctx.globalAlpha = 1;
		});
	}

	/** Bubbles: bright, larger than the rest of the flow, and only visible through glass. */
	protected traveller(track: Track, _l: Link, n: number) {
		const { ctx } = this;
		for (const p of this.along(track, n, 84, track.length > 190 ? 3 : 2)) {
			const d = this.r * 0.85 + p.d;
			if (!this.inGlass(this.pipes[n], d, 4)) continue;
			ctx.fillStyle = '#fff';
			ctx.beginPath();
			ctx.arc(p.x, p.y, this.bore * 0.43, 0, TAU);
			ctx.fill();
			const back = track.at(d - 9);
			ctx.beginPath();
			ctx.arc(back.x, back.y, this.bore * 0.2, 0, TAU);
			ctx.fill();
		}
	}

	protected place(id: string, p: Point, woke: number, hot: boolean) {
		const { ctx, r } = this;
		ctx.save();
		ctx.translate(p.x, p.y);
		if (hot) {
			ctx.fillStyle = 'rgb(255 196 92 / 0.3)';
			ctx.beginPath();
			ctx.arc(0, 0, r * 1.36, 0, TAU);
			ctx.fill();
		}
		// Bezel
		ctx.fillStyle = '#070d0c';
		ctx.beginPath();
		ctx.arc(0, 1.5, r * 1.12, 0, TAU);
		ctx.fill();
		const rim = ctx.createConicGradient(-2.6, 0, 0);
		const lit = woke > 0.5;
		(lit ? ['#c9923e', '#ffe6b0', '#8a5a1e', '#e3b462', '#8a5a1e', '#c9923e'] : ['#5d6a66', '#93a19c', '#434f4c', '#6d7b76', '#434f4c', '#5d6a66']).forEach((c, i) =>
			rim.addColorStop(i / 5, c)
		);
		ctx.fillStyle = rim;
		ctx.beginPath();
		ctx.arc(0, 0, r * 1.08, 0, TAU);
		ctx.fill();
		ctx.fillStyle = lit ? '#f5ead0' : '#a9b3a8';
		ctx.beginPath();
		ctx.arc(0, 0, r * 0.92, 0, TAU);
		ctx.fill();
		// The scale runs three quarters of the way round, and ends in red
		const [start, sweep] = [Math.PI * 0.75, Math.PI * 1.5];
		ctx.lineCap = 'butt';
		ctx.lineWidth = r * 0.1;
		ctx.strokeStyle = '#b9552e';
		ctx.beginPath();
		ctx.arc(0, 0, r * 0.81, start + sweep * 0.82, start + sweep);
		ctx.stroke();
		ctx.strokeStyle = '#0d1716';
		ctx.lineWidth = 1.3;
		ctx.beginPath();
		for (let k = 0; k <= 10; k++) {
			const a = start + (sweep * k) / 10;
			ctx.moveTo(Math.cos(a) * r * 0.87, Math.sin(a) * r * 0.87);
			ctx.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75);
		}
		ctx.stroke();
		const shake = this.still ? 0 : Math.sin(this.time * 23 + p.x) * 0.025 * woke;
		const a = start + sweep * (woke * (hot ? 0.76 : 0.62) + shake);
		this.logo(id, 0, 0, r * 0.84, lit ? '#0d1716' : '#3a4744');
		// The needle stays outside the mark
		ctx.lineCap = 'round';
		ctx.strokeStyle = '#a03a16';
		ctx.lineWidth = Math.max(2.4, r * 0.1);
		ctx.beginPath();
		ctx.moveTo(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58);
		ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
		ctx.stroke();
		ctx.restore();

		// The name, on an enamel tag
		const size = this.w < 500 ? 13 : 15;
		const font = `700 ${size}px Besley`;
		ctx.font = font;
		const wide = ctx.measureText(labelOf(id)).width + 14;
		const top = p.y + r * 1.2;
		ctx.fillStyle = '#070d0c';
		ctx.beginPath();
		ctx.roundRect(p.x - wide / 2 - 1.5, top - 1.5, wide + 3, size + 11, 5);
		ctx.fill();
		ctx.fillStyle = lit ? '#f5ead0' : '#a9b3a8';
		ctx.beginPath();
		ctx.roundRect(p.x - wide / 2, top, wide, size + 8, 4);
		ctx.fill();
		this.label(id, p.x, top + 4, font, '#0d1716');
	}
}

/** Rounds the corners of a square route, and notes the distances at which each bend starts and ends. */
function elbows(corners: Point[], radius: number) {
	const points: Point[] = [corners[0]];
	const bends: number[] = [];
	let gone = 0;
	const add = (p: Point) => {
		const last = points[points.length - 1];
		gone += Math.hypot(p.x - last.x, p.y - last.y);
		points.push(p);
	};
	for (let i = 1; i < corners.length - 1; i++) {
		const [a, c, b] = [corners[i - 1], corners[i], corners[i + 1]];
		const [la, lb] = [Math.hypot(a.x - c.x, a.y - c.y), Math.hypot(b.x - c.x, b.y - c.y)];
		const r = Math.min(radius, la / 2, lb / 2);
		const from = { x: c.x + ((a.x - c.x) / la) * r, y: c.y + ((a.y - c.y) / la) * r };
		const to = { x: c.x + ((b.x - c.x) / lb) * r, y: c.y + ((b.y - c.y) / lb) * r };
		add(from);
		bends.push(gone);
		for (let k = 1; k <= 6; k++) {
			const [t, u] = [k / 6, 1 - k / 6];
			add({ x: u * u * from.x + 2 * u * t * c.x + t * t * to.x, y: u * u * from.y + 2 * u * t * c.y + t * t * to.y });
		}
		bends.push(gone);
	}
	add(corners[corners.length - 1]);
	return { points, bends };
}
