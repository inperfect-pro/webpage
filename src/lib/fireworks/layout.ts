/** Pure geometry for the hero. It measures the space it is given and has no size presets. */
export interface Point {
	x: number;
	y: number;
}
export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}
export interface Circle extends Point {
	r: number;
}

/** Candidate arrangements of five shells, as fractions of the box. */
const ARRANGEMENTS: [number, number][][] = [
	[[0.3, 0.3], [0.76, 0.2], [0.55, 0.62], [0.14, 0.74], [0.88, 0.76]],
	[[0.32, 0.17], [0.76, 0.33], [0.26, 0.5], [0.74, 0.68], [0.3, 0.84]],
	[[0.18, 0.4], [0.5, 0.28], [0.82, 0.42], [0.34, 0.8], [0.68, 0.8]],
	[[0.12, 0.45], [0.31, 0.6], [0.5, 0.4], [0.69, 0.6], [0.88, 0.45]]
];

/** Largest scale at which weighted circles neither overlap nor leave the box. */
function scaleFor(points: Point[], weights: number[], box: Box): number {
	let s = Infinity;
	points.forEach((p, i) => {
		const edge = Math.min(p.x - box.x, box.x + box.w - p.x, p.y - box.y, box.y + box.h - p.y);
		s = Math.min(s, (edge * 1.12) / weights[i]);
		for (let j = 0; j < i; j++) {
			const gap = Math.hypot(p.x - points[j].x, p.y - points[j].y);
			s = Math.min(s, gap / (weights[i] + weights[j]));
		}
	});
	return s;
}

/** Nudges shells apart from a starting arrangement, keeping whatever gives the biggest bursts. */
export function placeShells(box: Box, weights: number[]): Circle[] {
	let best: Point[] = [];
	let bestScale = -1;
	for (const arrangement of ARRANGEMENTS) {
		let points = arrangement
			.slice(0, weights.length)
			.map(([fx, fy]) => ({ x: box.x + fx * box.w, y: box.y + fy * box.h }));
		let scale = scaleFor(points, weights, box);
		let stride = Math.min(box.w, box.h) * 0.12;
		for (let round = 0; round < 60; round++) {
			let improved = false;
			for (let i = 0; i < points.length; i++) {
				for (let a = 0; a < 8; a++) {
					const t = (a / 8) * Math.PI * 2;
					const trial = points.map((p, k) =>
						k === i ? { x: p.x + Math.cos(t) * stride, y: p.y + Math.sin(t) * stride } : p
					);
					const s = scaleFor(trial, weights, box);
					if (s > scale + 0.01) {
						points = trial;
						scale = s;
						improved = true;
					}
				}
			}
			if (!improved) stride *= 0.6;
			if (stride < 1) break;
		}
		if (scale > bestScale) {
			best = points;
			bestScale = scale;
		}
	}
	return best.map((p, i) => ({ ...p, r: bestScale * weights[i] }));
}

/** Lays a system out left to right or top to bottom, whichever leaves its labels more room. */
export function placeSystem(box: Box, layers: string[][]): { at: Map<string, Point>; r: number; vertical: boolean } {
	const deepest = Math.max(...layers.map((l) => l.length));
	const labelRoom = (dx: number, dy: number) => Math.min(dx / 1.25, dy);
	const across = labelRoom(box.w / layers.length, box.h / deepest);
	const down = labelRoom(box.w / deepest, box.h / layers.length);
	const vertical = down > across;
	const at = new Map<string, Point>();
	layers.forEach((layer, i) => {
		const main = (i + 0.5) / layers.length;
		layer.forEach((id, j) => {
			// Neighbouring single-node layers would sit in a dead straight line without this.
			const wobble = layer.length === 1 ? (i % 2 ? 0.06 : -0.06) : 0;
			const cross = (j + 0.5) / layer.length + wobble;
			at.set(id, {
				x: box.x + box.w * (vertical ? cross : main),
				// Lifted a little, because the name hangs below its star.
				y: box.y + box.h * (vertical ? main : cross) - 12
			});
		});
	});
	return { at, r: Math.max(17, Math.min(40, Math.max(across, down) * 0.27)), vertical };
}
