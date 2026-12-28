import { blot, Field, Hairs, hills, INDIGO, noise, random, ridge, Stroke, VERMILION, type Brush, type Mark, type Point } from './ink-brush.ts';

/** Everything painted on the page, as lists of marks for a canvas of a given size. */
export type Scene = (w: number, h: number, canvas: HTMLCanvasElement) => Mark[];

const TAU = Math.PI * 2;

/** Moves, scales and turns points drawn around 0, 0. */
export const put = (points: Point[], x: number, y: number, k = 1, turn = 0): Point[] => {
	const [c, s] = [Math.cos(turn) * k, Math.sin(turn) * k];
	return points.map(([px, py, p]) => [x + px * c - py * s, y + px * s + py * c, p]);
};

/** A bamboo or willow leaf: pressed in the middle, lifted at the tip. */
export function leaf(x: number, y: number, angle: number, length: number, o: Omit<Brush, 'width'> & { width?: number }) {
	const bend = (noise(o.seed * 3.3, 4) - 0.5) * length * 0.35;
	return new Stroke(
		put([[0, 0, 0.12], [length * 0.3, bend * 0.4, 0.95], [length * 0.62, bend * 0.8, 0.8], [length, bend, 0.02]], x, y, 1, angle),
		{ width: length * 0.21, dry: 0.3, wet: 0.15, ...o }
	);
}

/** A flat cloud of pine needles over a pale wash. */
function needles(x: number, y: number, r: number, seed: number, from: number, to: number): Mark[] {
	const next = random(seed);
	const lines = Array.from({ length: 46 }, (): [number, number, number, number, number, number] => {
		const a = -Math.PI * (0.02 + next() * 0.96);
		const l = r * (0.65 + next() * 0.4);
		const [sx, sy] = [x + (next() - 0.5) * r * 0.5, y + (next() - 0.5) * r * 0.14];
		const [ex, ey] = [sx + Math.cos(a) * l * 1.15, sy + Math.sin(a) * l * 0.72];
		return [sx, sy, (sx + ex) / 2 + (next() - 0.5) * 3, (sy + ey) / 2 + 2, ex, ey];
	});
	return [
		blot(x, y - r * 0.26, r * 0.85, { seed, ink: 0.17, fray: 0.7, flat: 0.5, from, to: from + (to - from) * 0.4 }),
		new Hairs(lines, { width: Math.max(1.5, r * 0.052), ink: 0.86, from, to })
	];
}

export interface Clear {
	right: number;
	bottom: number;
}

/** The view at the top of the scroll, in two layers so that mist can drift between them. */
export function landscape(w: number, h: number, clear: Clear): { back: Mark[]; front: Mark[]; mistY: number; mistRise: number } {
	// Beside the words when there is room, and below them when there isn't.
	const beside = w - clear.right > w * 0.34 && w > 760;
	const top = beside ? h * 0.13 : clear.bottom + 26;
	const water = beside ? h * 0.82 : h * 0.86;
	const tall = water - top;
	const u = beside ? Math.min(1.35, Math.max(0.72, Math.min(w / 1440, h / 860))) : Math.min(0.72, Math.max(0.4, tall / 480));
	const mid = beside ? clear.right + (w - clear.right) * 0.5 : w * 0.6;
	const low = beside ? Math.min(tall * 0.3, Math.max(40, water - clear.bottom - 16)) : tall * 0.36;
	const s = (n: number) => n * u;
	const back: Mark[] = [];
	const front: Mark[] = [];

	const sun = { x: beside ? clear.right + (w - clear.right) * 0.13 : w * 0.25, y: beside ? h * 0.3 : top + tall * 0.24, r: s(beside ? 56 : 62) };
	back.push(
		new Stroke(
			Array.from({ length: 17 }, (_, i): Point => {
				const a = -2.1 + (i / 16) * TAU * 1.06;
				return [sun.x + Math.cos(a) * sun.r * 0.5, sun.y + Math.sin(a) * sun.r * 0.5, i === 0 ? 0.92 : 1];
			}),
			{ width: sun.r, seed: 5, color: VERMILION, ink: 1, dry: 0.34, wet: 0.08, from: 0.02, to: 0.17 }
		)
	);

	const far = ridge(water - s(30), [[mid + s(250), tall * 0.62, s(150)], [mid - s(150), tall * 0.42, s(120)], [w * 0.12, low * 1.0, s(190)], [w * 0.36, low * 0.7, s(150)]], s(26), 3);
	back.push(hills(-70, w + 70, far, { ink: 0.2, depth: s(105), seed: 3, color: INDIGO, from: 0.08, to: 0.3 }));
	const main = ridge(water - s(6), [[mid + s(40), tall * 0.8, s(74)], [mid + s(128), tall * 0.6, s(70)], [mid - s(50), tall * 0.5, s(56)], [mid + s(230), tall * 0.36, s(90)], [mid - s(165), tall * 0.17, s(90)]], s(30), 21);
	back.push(hills(mid - s(330), mid + s(480), main, { ink: 0.5, depth: s(125), seed: 21, rock: 0.75, from: 0.2, to: 0.48 }));
	const near = ridge(water, [[w * 0.05, low * 0.62, s(150)], [w * 0.2, low * 0.36, s(120)], [mid + s(330), tall * 0.24, s(130)]], s(20), 33);
	back.push(hills(-70, w + 70, near, { ink: 0.36, depth: s(48), seed: 33, rock: 0.3, from: 0.36, to: 0.56, leftwards: true }));

	// Still water: a few long, nearly dry pulls of a wide brush.
	const next = random(8);
	for (let i = 0; i < 9; i++) {
		const y = water + s(22) + (h - water - s(30)) * (i / 9);
		const x = w * (0.02 + next() * 0.68);
		const l = w * (0.14 + next() * 0.24);
		front.push(new Stroke([[x, y, 0.3], [x + l * 0.4, y + s(3), 0.9], [x + l, y - s(1), 0.1]], { width: s(7), seed: 60 + i, ink: 0.3, dry: 0.82, wet: 0, color: INDIGO, from: 0.5 + i * 0.012, to: 0.6 + i * 0.012 }));
	}

	const boat = { x: beside ? Math.max(w * 0.42, clear.right * 0.86) : w * 0.34, y: water + (h - water) * 0.42 };
	const b = u * (beside ? 1.15 : 1.3);
	const at = (points: Point[], o: Omit<Brush, 'seed'>, seed: number) => front.push(new Stroke(put(points, boat.x, boat.y, b), { seed, ...o, width: o.width * b }));
	at([[-66, -7, 0.15], [-40, 3, 0.8], [4, 7, 1], [44, 1, 0.8], [74, -12, 0.12]], { width: 10, ink: 0.95, dry: 0.2, from: 0.6, to: 0.66 }, 71);
	at([[-26, 0, 0.7], [-20, -17, 1], [2, -23, 1], [22, -15, 1], [27, 0, 0.7]], { width: 6, ink: 0.7, dry: 0.5, from: 0.64, to: 0.68 }, 72);
	at([[48, 0, 0.9], [47, -14, 1], [45, -24, 0.6]], { width: 9, ink: 0.85, dry: 0.15, from: 0.67, to: 0.69 }, 73);
	at([[34, -24, 0.1], [46, -32, 1], [58, -24, 0.1]], { width: 8, ink: 0.95, dry: 0.1, from: 0.68, to: 0.7 }, 74);
	at([[62, -64, 0.6], [54, -18, 1], [43, 34, 0.4]], { width: 2.4, ink: 0.9, dry: 0.2, from: 0.69, to: 0.72 }, 75);
	at([[-52, 20, 0.1], [0, 23, 1], [60, 20, 0.1]], { width: 11, ink: 0.24, dry: 0.75, from: 0.69, to: 0.74 }, 76);

	// The pine leans in from the right-hand edge.
	const px = w + s(14);
	const py = beside ? h * 0.5 : top + tall * 0.42;
	const pine = (points: Point[], o: Omit<Brush, 'seed'>, seed: number) => front.push(new Stroke(put(points, px, py, u), { seed, ...o, width: o.width * u }));
	pine([[0, 60, 1.25], [-52, 18, 1.1], [-96, 26, 1], [-138, -18, 0.92], [-196, -12, 0.78], [-232, -46, 0.66], [-300, -34, 0.5], [-352, -58, 0.28]], { width: 40, ink: 0.92, dry: 0.62, wet: 0.12, from: 0.58, to: 0.74 }, 81);
	pine([[-120, 0, 0.7], [-150, 44, 0.8], [-206, 48, 0.6], [-252, 78, 0.25]], { width: 21, ink: 0.9, dry: 0.6, from: 0.7, to: 0.78 }, 82);
	pine([[-84, 14, 0.8], [-92, -44, 0.85], [-60, -88, 0.6], [-76, -132, 0.3]], { width: 22, ink: 0.9, dry: 0.6, from: 0.71, to: 0.79 }, 83);
	pine([[-216, -30, 0.6], [-222, -72, 0.6], [-258, -98, 0.25]], { width: 14, ink: 0.88, dry: 0.5, from: 0.74, to: 0.8 }, 84);
	// Knots in the bark
	pine([[-66, 22, 0.8], [-58, 34, 1], [-74, 38, 0.3]], { width: 7, ink: 1, dry: 0.1, from: 0.75, to: 0.78 }, 85);
	const clouds: [number, number, number][] = [
		[-352, -58, 54], [-300, -52, 48], [-262, -104, 52], [-222, -84, 42], [-252, 74, 50], [-204, 46, 46],
		[-78, -136, 58], [-34, -104, 50], [-120, -58, 44], [-172, -34, 40], [-20, -10, 52], [-120, 62, 38]
	];
	clouds.forEach(([x, y, r], i) => front.push(...needles(px + s(x), py + s(y), s(r), 90 + i, 0.76 + i * 0.013, 0.84 + i * 0.013)));

	// Two short pulls for each bird.
	const flock: [number, number, number][] = [[0, 0, 1], [34, -20, 0.8], [62, 2, 0.72], [78, -34, 0.6], [108, -16, 0.55]];
	const [fx, fy] = beside ? [sun.x + s(30), sun.y - s(96)] : [w * 0.42, top + tall * 0.1];
	flock.forEach(([x, y, k], i) => {
		const o = { width: 4.5 * u * k, ink: 0.85, dry: 0.15, seed: 120 + i };
		const f = 0.92 + i * 0.012;
		front.push(new Stroke(put([[-15, -5, 0.1], [-6, -7, 1], [0, 0, 0.4]], fx + s(x), fy + s(y), u * k), { ...o, from: f, to: f + 0.02 }));
		front.push(new Stroke(put([[0, 0, 0.4], [7, -8, 1], [17, -8, 0.1]], fx + s(x), fy + s(y), u * k), { ...o, from: f + 0.01, to: f + 0.03 }));
	});
	return { back, front, mistY: water, mistRise: tall * (beside ? 0.48 : 0.36) };
}

/** Water that falls from the hills above and spreads out towards the pond. */
export const stream: Scene = (w, h) => {
	const out: Mark[] = [];
	const next = random(4);
	const k = Math.min(1.3, Math.max(0.6, Math.min(w / 520, h / 330)));
	const top = w * 0.6;
	const drop = h * 0.56;
	// Cliffs stand on both sides and leave the water white.
	const cliff = (peaks: [number, number, number][], seed: number, from: number) => {
		const xs = peaks.map((p) => p[0]);
		out.push(hills(Math.min(...xs) - 130 * k, Math.max(...xs) + 130 * k, ridge(drop, peaks, 22 * k, seed), { ink: 0.5, depth: 74 * k, seed, rock: 0.9, feather: 80 * k, from, to: from + 0.24 }));
	};
	cliff([[top + 78 * k, h * 0.47, 40 * k], [top + 138 * k, h * 0.3, 48 * k]], 41, 0);
	cliff([[top - 74 * k, h * 0.38, 34 * k], [top - 132 * k, h * 0.2, 46 * k]], 42, 0.08);
	for (let i = 0; i < 7; i++) {
		const x = top - 21 * k + i * 6.6 * k + (next() - 0.5) * 4;
		out.push(new Stroke([[x + 7 * k, h * 0.2 + next() * 16, 0.35], [x + 2, h * 0.36, 0.9], [x, drop + next() * 22, 0.2]], { width: 4.6 * k, seed: 140 + i, ink: 0.46, dry: 0.75, wet: 0, color: i % 3 ? undefined : INDIGO, from: 0.12 + i * 0.03, to: 0.4 + i * 0.03 }));
	}
	for (let i = 0; i < 11; i++) {
		const t = i / 10;
		const y = drop + 22 * k + (h - drop - 34 * k) * t;
		const x = top - 30 * k - w * 0.42 * t * (0.6 + next() * 0.5);
		const l = w * (0.14 + 0.3 * t) * (0.7 + next() * 0.4);
		out.push(new Stroke([[x, y, 0.2], [x + l * 0.3, y + 5 * k, 1], [x + l * 0.62, y - 3 * k, 0.8], [Math.min(w - 4, x + l), y + 3 * k, 0.05]], { width: (6 + t * 5) * k, seed: 160 + i, ink: 0.4, dry: 0.72, wet: 0, color: INDIGO, from: 0.42 + t * 0.4, to: 0.6 + t * 0.4 }));
	}
	return out;
};

/** The twig that the four slips hang from. */
export const twig: Scene = (w, h) => {
	const out: Mark[] = [new Stroke([[-8, h * 0.36, 1], [w * 0.2, h * 0.56, 0.9], [w * 0.44, h * 0.42, 0.75], [w * 0.7, h * 0.58, 0.6], [w * 0.99, h * 0.38, 0.12]], { width: Math.max(9, h * 0.2), seed: 201, ink: 0.92, dry: 0.46, from: 0, to: 0.6 })];
	const next = random(6);
	for (let i = 0; i < 9; i++) {
		const t = 0.08 + i * 0.105;
		const up = i % 2 ? -1 : 1;
		out.push(leaf(w * t, h * 0.5, up * (0.3 + next() * 0.5), 26 + next() * 18, { seed: 210 + i, ink: 0.55 + next() * 0.4, from: 0.4 + t * 0.4, to: 0.6 + t * 0.4 }));
	}
	return out;
};

/** A branch that reaches across from the right, letting go of its leaves. */
export const branch: Scene = (w, h) => {
	const out: Mark[] = [];
	const k = Math.min(1.5, Math.max(0.5, w / 1100));
	const line: Point[] = [[w + 12, h * 0.08, 1.1], [w * 0.88, h * 0.24, 1], [w * 0.76, h * 0.2, 0.85], [w * 0.62, h * 0.36, 0.7], [w * 0.5, h * 0.32, 0.5], [w * 0.36, h * 0.46, 0.3], [w * 0.27, h * 0.43, 0.08]];
	out.push(new Stroke(line, { width: 36 * k, seed: 301, ink: 0.92, dry: 0.66, wet: 0.1, from: 0, to: 0.5 }));
	const off = (points: Point[], width: number, seed: number, from: number) => out.push(new Stroke(points.map(([x, y, p]) => [x * w, y * h, p]), { width: width * k, seed, ink: 0.88, dry: 0.55, from, to: from + 0.16 }));
	off([[0.8, 0.21, 0.7], [0.74, 0.42, 0.8], [0.66, 0.52, 0.5], [0.61, 0.66, 0.08]], 17, 302, 0.2);
	off([[0.66, 0.32, 0.7], [0.6, 0.12, 0.7], [0.53, 0.07, 0.1]], 14, 303, 0.28);
	off([[0.52, 0.33, 0.6], [0.46, 0.55, 0.6], [0.41, 0.6, 0.08]], 11, 304, 0.38);
	off([[0.9, 0.23, 0.7], [0.86, 0.5, 0.7], [0.81, 0.6, 0.08]], 15, 305, 0.12);
	const next = random(31);
	const tips: [number, number][] = [[0.61, 0.66], [0.66, 0.52], [0.53, 0.08], [0.58, 0.12], [0.41, 0.6], [0.45, 0.54], [0.28, 0.43], [0.35, 0.46], [0.81, 0.6], [0.85, 0.5], [0.73, 0.42], [0.7, 0.28]];
	tips.forEach(([x, y], i) => {
		for (let j = 0; j < 4; j++) {
			const a = Math.PI * (0.25 + next() * 0.65);
			const f = 0.42 + i * 0.02 + j * 0.01;
			out.push(leaf(x * w + (next() - 0.5) * 14 * k, y * h, a, (34 + next() * 26) * k, { seed: 320 + i * 4 + j, ink: 0.3 + next() * 0.65, color: j === 0 ? INDIGO : undefined, from: f, to: f + 0.08 }));
		}
	});
	// These have already let go.
	const loose: [number, number][] = [[0.5, 0.74], [0.34, 0.68], [0.43, 0.88], [0.68, 0.84], [0.24, 0.6], [0.56, 0.93], [0.15, 0.8], [0.77, 0.94]];
	loose.forEach(([x, y], i) => out.push(leaf(x * w, y * h, next() * TAU, (30 + next() * 18) * k, { seed: 380 + i, ink: 0.35 + next() * 0.4, dry: 0.45, from: 0.62 + i * 0.045, to: 0.68 + i * 0.045 })));
	return out;
};

/** Wild orchid beside a rock. A few long leaves, each in one breath. */
export const orchid: Scene = (w, h) => {
	const k = Math.min(1.4, Math.min(w / 460, h / 330));
	const x = w * 0.42;
	const y = h * 0.86;
	const out: Mark[] = [hills(x - 10 * k, x + 200 * k, ridge(y + 8 * k, [[x + 92 * k, 108 * k, 48 * k], [x + 140 * k, 60 * k, 40 * k]], 22 * k, 51), { ink: 0.46, depth: 52 * k, seed: 51, rock: 0.9, feather: 34 * k, from: 0, to: 0.3 })];
	const blades: [number, number, number, number][] = [[-190, -150, -110, -190], [-120, -240, -40, -190], [150, -210, 40, -230], [-220, -50, -110, -130], [60, -270, 0, -180], [200, -110, 90, -190], [-60, -170, -30, -110]];
	blades.forEach(([tx, ty, mx, my], i) => out.push(new Stroke(put([[(i - 3) * 3, 0, 0.35], [mx * 0.5, my * 0.62, 0.95], [mx * 0.95 + tx * 0.1, my * 0.95 + ty * 0.06, 0.35], [tx * 0.85, ty * 0.9, 0.6], [tx, ty * 0.86, 0.02]], x, y, k), { width: 11 * k, seed: 400 + i, ink: i % 3 === 2 ? 0.5 : 0.92, dry: 0.35, from: 0.2 + i * 0.08, to: 0.36 + i * 0.08 })));
	const bloom = (bx: number, by: number, seed: number, from: number) => {
		for (let j = 0; j < 5; j++) out.push(leaf(x + bx * k, y + by * k, -Math.PI * (0.02 + j * 0.24), (24 + (j % 2) * 9) * k, { width: 9 * k, seed: seed + j, ink: 0.34, wet: 0.4, dry: 0.1, color: INDIGO, from: from + j * 0.015, to: from + 0.05 + j * 0.015 }));
	};
	bloom(-84, -76, 430, 0.8);
	bloom(38, -138, 440, 0.86);
	for (let i = 0; i < 5; i++) out.push(new Stroke([[x - (120 - i * 34) * k, y + (12 + (i % 2) * 7) * k, 0.2], [x - (80 - i * 40) * k, y + (14 + (i % 2) * 7) * k, 1], [x + (10 + i * 40) * k, y + 12 * k, 0.05]], { width: 7 * k, seed: 450 + i, ink: 0.32, dry: 0.8, wet: 0, from: 0.84, to: 0.98 }));
	return out;
};

/** The end of the scroll: far hills, and the boat nearly out of sight. */
export const farewell: Scene = (w, h) => {
	const u = Math.min(1.2, Math.max(0.5, h / 340));
	const y = h * 0.7;
	const out: Mark[] = [
		hills(-70, w + 70, ridge(y, [[w * 0.76, h * 0.46, 150 * u], [w * 0.9, h * 0.34, 120 * u], [w * 0.55, h * 0.2, 150 * u], [w * 0.1, h * 0.16, 210 * u]], 22 * u, 61), { ink: 0.22, depth: 62 * u, seed: 61, color: INDIGO, from: 0, to: 0.5 }),
		hills(w * 0.5, w + 70, ridge(y + 14 * u, [[w * 0.97, h * 0.34, 110 * u], [w * 0.8, h * 0.14, 90 * u]], 20 * u, 62), { ink: 0.44, depth: 40 * u, seed: 62, rock: 0.5, from: 0.25, to: 0.7, leftwards: true })
	];
	const [bx, by] = [w * 0.3, h * 0.82];
	out.push(new Stroke(put([[-34, -5, 0.15], [0, 3, 1], [36, -7, 0.12]], bx, by, u), { width: 6 * u, seed: 501, ink: 0.85, dry: 0.2, from: 0.7, to: 0.78 }));
	out.push(new Stroke(put([[18, -2, 0.9], [17, -14, 0.5]], bx, by, u), { width: 5 * u, seed: 502, ink: 0.85, dry: 0.1, from: 0.78, to: 0.82 }));
	for (let i = 0; i < 4; i++) out.push(new Stroke([[bx - (60 + i * 26) * u, by + (13 + i * 9) * u, 0.1], [bx, by + (15 + i * 9) * u, 1], [bx + (80 + i * 50) * u, by + (12 + i * 9) * u, 0.05]], { width: 6 * u, seed: 510 + i, ink: 0.24, dry: 0.82, wet: 0, color: INDIGO, from: 0.8 + i * 0.03, to: 0.9 + i * 0.03 }));
	return out;
};

/** The signature's flourish. */
export const flourish: Scene = (w, h) => [
	new Stroke([[w * 0.03, h * 0.56, 0.8], [w * 0.3, h * 0.36, 1], [w * 0.62, h * 0.5, 0.75], [w * 0.97, h * 0.3, 0.06]], { width: h * 0.42, seed: 601, ink: 0.92, dry: 0.72, wet: 0.05, from: 0, to: 1 })
];

/** Drawn around 0, 0 in a square 200 wide, and fitted to the canvas. */
const small =
	(draw: (add: (points: Point[], width: number, o?: Partial<Brush>) => void, extra: (make: (x: (n: number) => number, y: (n: number) => number, k: number) => Mark) => void) => void): Scene =>
	(w, h) => {
		const k = Math.min(w, h) / 200;
		const out: Mark[] = [];
		let n = 0;
		draw(
			(points, width, o = {}) => out.push(new Stroke(put(points, w / 2, h / 2, k), { seed: 700 + n++ + width, ink: 0.88, dry: 0.4, wet: 0.12, ...o, width: Math.max(1.2, width * k) })),
			(make) => out.push(make((v) => w / 2 + v * k, (v) => h / 2 + v * k, k))
		);
		// Painted one after another, with a little overlap.
		out.forEach((m, i) => {
			m.from = (i / out.length) * 0.9;
			m.to = m.from + 1 / out.length + 0.04;
		});
		return out;
	};

/** A flat shape with soft, uneven edges, for things that a single stroke can't fill. */
const slab = (x0: number, y0: number, x1: number, y1: number, ink: number, seed: number, lean = 0) =>
	new Field([Math.min(x0, x0 + lean) - 6, y0 - 6, x1 - x0 + Math.abs(lean) + 12, y1 - y0 + 12], (x, y) => {
		const t = (y - y0) / (y1 - y0);
		const sx = x - lean * t;
		const d = Math.min(sx - x0, x1 - sx, y - y0, y1 - y) - noise(x / 9 + seed, y / 9) * 3;
		if (d < -1) return 0;
		return ink * Math.min(1, d + 1) * (0.62 + 0.5 * noise(x / 26 + seed, y / 16) + 0.3 * Math.exp(-d / 3) + 0.12 * noise(x / 1.5, y / 1.5));
	}, { coarse: 2 });

/** The four treasures of the study, by the part of the harness each stands for. */
export const treasures: Record<string, Scene> = {
	context: small((add, extra) => {
		extra((x, y) => slab(x(-54), y(-58), x(46), y(56), 0.1, 1, 6));
		add([[-74, -62, 1], [0, -66, 0.9], [70, -60, 0.9]], 17, { dry: 0.55, ink: 0.8 });
		add([[-84, -62, 1], [-76, -62, 1]], 11, { dry: 0 });
		add([[70, -60, 1], [80, -60, 1]], 11, { dry: 0 });
		add([[-58, -52, 0.6], [-56, 4, 0.8], [-50, 54, 0.5]], 4);
		add([[54, -50, 0.6], [55, 6, 0.8], [58, 54, 0.5]], 4);
		add([[-66, 60, 0.9], [2, 66, 1], [72, 58, 0.9]], 21, { dry: 0.6, ink: 0.7 });
		add([[-30, 22, 0.3], [-14, -12, 0.9], [-4, 2, 0.6], [12, -24, 1], [34, 20, 0.08]], 8, { ink: 0.75 });
	}),
	permissions: small((add) => {
		add([[72, -88, 0.8], [30, -36, 1], [-12, 18, 1]], 13, { dry: 0.72, ink: 0.62, color: INDIGO });
		add([[-10, 15, 1], [-20, 28, 1.05]], 18, { dry: 0.1, ink: 0.9 });
		add([[-18, 26, 0.8], [-34, 46, 1.15], [-52, 66, 0.7], [-68, 84, 0.02]], 26, { dry: 0.22, ink: 1 });
		add([[-66, 88, 0.5], [-8, 82, 1], [40, 90, 0.7], [82, 80, 0.03]], 11, { dry: 0.75 });
		add([[72, -90, 0.4], [80, -102, 0.8], [90, -94, 0.6], [80, -84, 0.2]], 3);
	}),
	verification: small((add, extra) => {
		extra((x, y) => slab(x(-78), y(-34), x(74), y(48), 0.72, 5, 5));
		extra((x, y, k) => blot(x(30), y(4), 30 * k, { seed: 12, ink: 0.85, flat: 0.62, fray: 0.15 }));
		add([[-80, -36, 0.8], [-4, -42, 1], [78, -36, 0.8]], 8, { dry: 0.3 });
		add([[-74, 52, 0.8], [6, 56, 1], [82, 50, 0.7]], 13, { dry: 0.5, ink: 1 });
		add([[-60, -20, 0.5], [-48, 14, 0.9], [-52, 36, 0.3]], 5, { ink: 0.6 });
		add([[-90, 70, 0.1], [0, 74, 1], [98, 68, 0.05]], 12, { ink: 0.22, dry: 0.7 });
	}),
	evals: small((add, extra) => {
		extra((x, y) => slab(x(-26), y(-64), x(20), y(58), 0.88, 9, 16));
		add([[-30, -66, 0.8], [-22, 0, 1], [-10, 62, 0.6]], 6, { ink: 1 });
		add([[28, -60, 0.6], [36, -4, 1], [42, 54, 0.6]], 5, { ink: 1 });
		add([[-26, 64, 0.9], [14, 68, 1], [44, 60, 0.4]], 10, { ink: 1, dry: 0.4 });
		add([[-70, 82, 0.5], [-10, 74, 1], [44, 86, 0.8], [84, 78, 0.03]], 22, { ink: 0.5, dry: 0.7 });
		add([[-2, -78, 0.2], [-14, -90, 0.8], [2, -102, 0.04]], 6, { ink: 0.25, wet: 0.7 });
	})
};

/** One tiny scene for each panel of the folding screen. */
export const panels: Scene[] = [
	// Three sheets of paper
	small((add, extra) => {
		[[-70, 4, -5], [-18, -18, 4], [36, 8, -3]].forEach(([x, y, lean], i) => {
			extra((px, py) => slab(px(x - 6), py(y - 26), px(x + 38), py(y + 36), 0.13, 20 + i, lean));
			add([[x - 6, y - 27, 0.7], [x + 16, y - 30, 1], [x + 39, y - 27, 0.6]], 5);
			add([[x + 6, y - 8, 0.3], [x + 18, y - 10, 1], [x + 28, y - 8, 0.1]], 5, { ink: 0.6 });
			add([[x + 6, y + 8, 0.3], [x + 14, y + 7, 1], [x + 24, y + 9, 0.1]], 5, { ink: 0.6 });
		});
		add([[-90, 58, 0.2], [0, 62, 1], [92, 56, 0.03]], 9, { ink: 0.3, dry: 0.75 });
	}),
	// The gate, left as it stands
	small((add) => {
		add([[-42, -34, 0.9], [-46, 12, 1], [-50, 62, 1.1]], 13, { dry: 0.55 });
		add([[42, -34, 0.9], [46, 12, 1], [50, 62, 1.1]], 13, { dry: 0.55 });
		add([[-86, -60, 0.4], [-50, -48, 1], [4, -46, 0.9], [54, -50, 1], [90, -66, 0.2]], 17, { dry: 0.45, ink: 0.95 });
		add([[-62, -18, 0.8], [0, -16, 0.9], [66, -19, 0.6]], 9);
		add([[-92, 70, 0.2], [0, 74, 1], [96, 66, 0.03]], 10, { ink: 0.3, dry: 0.75 });
	}),
	// Bamboo, tried twice
	small((add) => {
		add([[-34, 84, 1], [-32, 26, 1]], 14, { ink: 0.6, dry: 0.6 });
		add([[-31, 18, 1], [-27, -42, 1]], 13, { ink: 0.6, dry: 0.6 });
		add([[-26, -50, 1], [-20, -92, 0.9]], 12, { ink: 0.6, dry: 0.6 });
		add([[-30, 22, 0.3], [6, -4, 0.6], [26, -10, 0.1]], 4);
		[[24, -10, 0.5, 58], [22, -12, 1.1, 50], [18, -8, 1.7, 46], [26, -12, -0.1, 54], [-24, -46, 2.6, 52], [-24, -46, 2.1, 44]].forEach(([x, y, a, l], i) =>
			add(put([[0, 0, 0.12], [l * 0.35, 2, 1], [l * 0.65, 3, 0.7], [l, 0, 0.02]], x, y, 1, a), 12, { ink: 0.6 + (i % 3) * 0.17, seed: 760 + i })
		);
	}),
	// A stream, and a stone that says stop
	small((add, extra) => {
		extra((x, y, k) => blot(x(26), y(6), 30 * k, { seed: 31, ink: 0.8, flat: 0.72, fray: 0.3 }));
		extra((x, y, k) => blot(x(-30), y(24), 17 * k, { seed: 32, ink: 0.55, flat: 0.7, fray: 0.3 }));
		[[-88, -28, 60], [-92, -4, 78], [-70, 50, 150], [-40, 68, 120], [-10, -44, 96]].forEach(([x, y, l], i) =>
			add([[x, y, 0.2], [x + l * 0.35, y + 5, 1], [x + l * 0.7, y - 4, 0.8], [x + l, y + 2, 0.04]], 7, { ink: 0.5, dry: 0.7, color: INDIGO, seed: 770 + i })
		);
	}),
	// The same mountain, copied
	small((add, extra) => {
		extra((x, y, k) => hills(x(-98), x(6), ridge(y(48), [[x(-50), 96 * k, 24 * k]], 10 * k, 44), { ink: 0.6, depth: 34 * k, seed: 44, rock: 0.7, feather: 14 * k }));
		extra((x, y, k) => hills(x(0), x(98), ridge(y(48), [[x(46), 92 * k, 24 * k]], 10 * k, 45), { ink: 0.3, depth: 34 * k, seed: 44, rock: 0.4, feather: 14 * k }));
		add([[-84, 66, 0.2], [0, 70, 1], [90, 64, 0.03]], 9, { ink: 0.3, dry: 0.75 });
	})
];

/** The accident. */
export const spill: Scene = (w, h) => {
	const r = Math.min(w, h) * 0.33;
	return [blot(w * 0.52, h * 0.5, r, { seed: 77, ink: 0.97, fray: 0.42, splash: 26 })];
};

/**
 * One stalk with a segment for every job. The joints sit where the jobs begin,
 * so the list tells the painter where they are.
 */
export const bamboo: Scene = (w, h, canvas) => {
	const list = canvas.closest('.stalk')?.querySelectorAll('li') ?? [];
	const home = canvas.getBoundingClientRect();
	const jobs = [...list].map((li) => {
		const r = li.getBoundingClientRect();
		const text = (li.firstElementChild ?? li).getBoundingClientRect();
		return { top: r.top - home.top, text: text.left - home.left };
	});
	const out: Mark[] = [];
	const x = parseFloat(getComputedStyle(canvas.closest('.stalk')!).getPropertyValue('--stem')) * w || w * 0.1;
	const thick = Math.max(15, Math.min(46, w * 0.036));
	const joints = [...jobs.map((j) => j.top), h - 6];
	const next = random(9);
	const at = (y: number) => x + Math.sin((y / h) * 2.6) * thick * 0.5;
	// A thinner stalk behind, in pale ink
	const room = jobs.length ? jobs[0].text - x : w;
	if (room > thick * 4) {
		const bx = x - thick * 1.5;
		for (let y = 0, i = 0; y < h - 60; i++) {
			const l = 150 + next() * 70;
			out.push(new Stroke([[bx + y * 0.018, y + 5, 1], [bx + (y + l) * 0.018, Math.min(h, y + l) - 5, 1]], { width: thick * 0.42, seed: 800 + i, ink: 0.24, dry: 0.5, from: (y / h) * 0.9, to: ((y + l) / h) * 0.9 + 0.02 }));
			y += l;
		}
	}
	const spray = (sx: number, sy: number, long: number, limit: number, seed: number, from: number) => {
		const n = long > 60 ? 4 : 3;
		for (let j = 0; j < n; j++) {
			const l = long * (0.62 + next() * 0.45);
			const wish = 0.75 + (j / (n - 1)) * 1.7 + (next() - 0.5) * 0.35;
			const a = Math.max(wish, Math.acos(Math.max(-1, Math.min(1, (limit - sx) / l))));
			out.push(leaf(sx, sy, a, l, { seed: seed + j, ink: 0.35 + next() * 0.6, color: next() > 0.78 ? INDIGO : undefined, from: from + j * 0.005, to: from + 0.02 + j * 0.005 }));
		}
	};
	// Where the words leave room, a pale stalk stands far off on the other side.
	const right = Math.max(0, ...[...list].map((li) => (li.firstElementChild ?? li).getBoundingClientRect().right - home.left));
	if (w - right > 110) {
		const gx = right + (w - right) * 0.62;
		for (let y = -40, i = 0; y < h; i++) {
			const l = 170 + next() * 60;
			const lean = (v: number) => gx + Math.sin((v / h) * 3 + 1) * 22;
			const from = Math.max(0, (y / h) * 0.9);
			out.push(new Stroke([[lean(y + 5), y + 5, 1], [lean(y + l / 2), y + l / 2, 0.92], [lean(y + l - 5), y + l - 5, 1]], { width: thick * 0.62, seed: 1000 + i, ink: 0.2, dry: 0.5, from, to: from + 0.08 }));
			if (i % 2) spray(lean(y) - 4, y, 92, w - 6, 1100 + i * 5, from + 0.03);
			y += l;
		}
	}
	jobs.forEach((job, i) => {
		const y0 = joints[i] + 6;
		const y1 = joints[i + 1] - 5;
		const f = (v: number) => Math.min(0.96, (v / h) * 0.94);
		out.push(new Stroke([[at(y0), y0, 1.05], [at((y0 + y1) / 2), (y0 + y1) / 2, 0.92], [at(y1), y1, 1.06]], { width: thick, seed: 820 + i, ink: 0.66, dry: 0.62, wet: 0.1, from: f(y0), to: f(y1) + 0.02 }));
		// The joint
		out.push(new Stroke([[at(y0) - thick * 0.62, y0 - 8, 0.3], [at(y0) - thick * 0.2, y0 - 3, 1], [at(y0) + thick * 0.25, y0 - 3, 1], [at(y0) + thick * 0.64, y0 - 9, 0.2]], { width: Math.max(4, thick * 0.2), seed: 830 + i, ink: 1, dry: 0.1, from: f(y0), to: f(y0) + 0.02 }));
		// A twig points at the words, with leaves where it has room for them.
		const start = at(y0) + thick * 0.4;
		const reach = job.text - start - 10;
		if (reach > 26) {
			const y = y0 - 4;
			const tip = start + reach * 0.8;
			const rise = Math.min(34, reach * 0.2);
			out.push(new Stroke([[start, y, 0.9], [start + reach * 0.4, y - rise * 0.3, 0.7], [tip, y - rise, 0.1]], { width: Math.max(3, thick * 0.13), seed: 840 + i, ink: 0.9, dry: 0.3, from: f(y0) + 0.01, to: f(y0) + 0.04 }));
			// Leaves hang in sprays from a few points, and stay clear of the words.
			const sprays = reach > 200 ? [0.45, 0.72, 1] : reach > 90 ? [0.55, 1] : [0.8];
			sprays.forEach((t, c) => spray(start + (tip - start) * t, y - rise * t, Math.min(104, reach * 0.62), job.text - 14, 850 + i * 20 + c * 5, f(y0) + 0.03 + c * 0.008));
		}
	});
	return out;
};
