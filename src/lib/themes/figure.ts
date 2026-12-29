import type { PartId } from '../harness.ts';

const TAU = Math.PI * 2;
const SKIN = '#e9b48c';
const SHADE = '#c98a63';
const HAIR = '#2c1d18';
const SHIRT = '#7fb0dc';
const FOLD = '#5587b5';
const TROUSERS = '#23283c';
const LEATHER = '#3d3066';

type Ctx = CanvasRenderingContext2D;

function limb(ctx: Ctx, points: number[], width: number, color: string) {
	ctx.strokeStyle = color;
	ctx.lineWidth = width;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	ctx.beginPath();
	for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
	ctx.stroke();
}

function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, turn = 0) {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
	ctx.fill();
}

export function microphone(ctx: Ctx, x: number, y: number, turn: number) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(turn);
	ctx.fillStyle = '#17171d';
	ctx.beginPath();
	ctx.moveTo(-3.6, 0);
	ctx.lineTo(3.6, 0);
	ctx.lineTo(2.4, 24);
	ctx.lineTo(-2.4, 24);
	ctx.fill();
	blob(ctx, 0, -4, 6.4, 7, '#aeb3bd');
	ctx.strokeStyle = '#5f6470';
	ctx.lineWidth = 1;
	ctx.beginPath();
	for (const d of [-3, 0, 3]) {
		ctx.moveTo(d, -10);
		ctx.lineTo(d, 2);
		ctx.moveTo(-6, -4 + d);
		ctx.lineTo(6, -4 + d);
	}
	ctx.stroke();
	ctx.restore();
}

interface Mood {
	time: number;
	/** 0 calm to 1 in agony. */
	pain: number;
	/** Whether the mouth is moving. */
	talks?: boolean;
	straps?: Partial<Record<PartId, boolean>>;
	/** Gives him the microphone. */
	mic?: boolean;
}

/** The head, around its own centre. It is a cartoon, not a likeness. */
export function head(ctx: Ctx, { time, pain, talks, straps }: Mood) {
	blob(ctx, -17.5, 1, 4, 5.5, SHADE);
	blob(ctx, 17.5, 1, 4, 5.5, SHADE);
	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.moveTo(-17, -8);
	ctx.bezierCurveTo(-18, 12, -11, 23, 0, 23);
	ctx.bezierCurveTo(11, 23, 18, 12, 17, -8);
	ctx.bezierCurveTo(14, -24, -14, -24, -17, -8);
	ctx.fill();
	ctx.fillStyle = HAIR;
	ctx.beginPath();
	ctx.moveTo(-18, -2);
	ctx.bezierCurveTo(-23, -27, -4, -29, 3, -26);
	ctx.bezierCurveTo(18, -27, 21, -12, 18, -2);
	ctx.bezierCurveTo(16, -8, 14, -11, 9, -13);
	ctx.bezierCurveTo(2, -10, -8, -11, -12, -13);
	ctx.bezierCurveTo(-15, -10, -16, -7, -18, -2);
	ctx.fill();
	// Eyes that keep checking where the heat comes from
	const look = Math.sin(time * 0.9) * 1.6;
	const shut = (time + 1) % 3.7 < 0.13;
	for (const side of [-1, 1]) {
		if (shut) {
			limb(ctx, [side * 7 - 3, -1, side * 7 + 3, -1], 1.6, HAIR);
		} else {
			blob(ctx, side * 7, -1, 4, 3.4 + pain * 1.2, '#fff');
			blob(ctx, side * 7 + look, -0.6, 1.9, 1.9, '#1b1b22');
		}
		limb(ctx, [side * 3, -7 - pain * 3, side * 11, -7 + pain * 1.5], 2.2, HAIR);
	}
	limb(ctx, [0, 2, 1.8, 7, -1, 7.5], 1.6, SHADE);
	if (talks) {
		blob(ctx, 0, 14, 5, 1.6 + Math.abs(Math.sin(time * 11) * Math.sin(time * 3.1)) * 3.6, '#5b1a1a');
	} else {
		ctx.strokeStyle = '#7a2d24';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(-7, 14 + pain);
		ctx.quadraticCurveTo(-3.5, 14 - pain * 5, 0, 14);
		ctx.quadraticCurveTo(3.5, 14 + pain * 5, 7, 14 - pain);
		ctx.stroke();
	}
	// Sweat
	for (let i = 0; i < 3; i++) {
		const t = (time * 0.55 + i / 3) % 1;
		ctx.globalAlpha = pain * (1 - t);
		blob(ctx, [-14, 15, -9][i], -14 + t * 32, 1.5, 2.5, '#bfe6ff');
	}
	ctx.globalAlpha = 1;
	if (straps?.context) {
		// Blinkers, so that he only sees what he has to
		ctx.fillStyle = LEATHER;
		ctx.fillRect(-19, -13, 38, 6);
		ctx.fillRect(-22, -14, 8, 18);
		ctx.fillRect(14, -14, 8, 18);
		ctx.fillStyle = '#b3a4ea';
		ctx.fillRect(-3, -14, 6, 8);
	}
}

/** The chair and the man in it, about 190 units tall, standing on 0, 0. */
export function seated(ctx: Ctx, mood: Mood, empty = false) {
	const { time, pain, straps = {}, mic } = mood;
	const wood = '#4b3f72';
	const dark = '#2d2449';
	// Back of the chair
	ctx.fillStyle = dark;
	ctx.fillRect(-43, -176, 9, 176);
	ctx.fillRect(34, -176, 9, 176);
	ctx.fillStyle = wood;
	for (const y of [-172, -150, -128, -106]) ctx.fillRect(-36, y, 72, 15);
	for (const side of [-1, 1]) {
		ctx.fillStyle = '#c9ccd4';
		ctx.beginPath();
		ctx.moveTo(side * 33, -176);
		ctx.lineTo(side * 38.5, -192);
		ctx.lineTo(side * 44, -176);
		ctx.fill();
	}
	ctx.fillStyle = wood;
	ctx.fillRect(-46, -66, 92, 12);
	ctx.fillStyle = dark;
	ctx.fillRect(-46, -56, 10, 56);
	ctx.fillRect(36, -56, 10, 56);
	ctx.fillRect(-46, -30, 92, 6);

	if (!empty) {
		const breath = Math.sin(time * 2.2) * 1.2;
		const twitch = Math.sin(time * 17) * pain * 0.8;
		// Legs come towards us, so they are short
		for (const side of [-1, 1]) {
			limb(ctx, [side * 12, -62, side * 17, -48], 21, TROUSERS);
			limb(ctx, [side * 17, -46, side * 18 + twitch, -10], 15, TROUSERS);
			blob(ctx, side * 20, -4, 12, 6, '#121218');
		}
		// Shirt
		ctx.fillStyle = SHIRT;
		ctx.beginPath();
		ctx.moveTo(-24, -60);
		ctx.lineTo(-29, -118 + breath);
		ctx.quadraticCurveTo(-22, -130 + breath, -8, -131 + breath);
		ctx.lineTo(8, -131 + breath);
		ctx.quadraticCurveTo(22, -130 + breath, 29, -118 + breath);
		ctx.lineTo(24, -60);
		ctx.fill();
		limb(ctx, [0, -124 + breath, 0, -64], 1.6, FOLD);
		for (const y of [-110, -94, -78]) blob(ctx, 3, y + breath / 2, 1.3, 1.3, '#fff');
		ctx.fillStyle = SKIN;
		ctx.fillRect(-7, -140 + breath, 14, 13);
		limb(ctx, [-9, -131 + breath, 0, -120 + breath, 9, -131 + breath], 4, '#a9cdee');
		// Arms on the rests
		limb(ctx, [-27, -117 + breath, -40, -92, -38, -74], 13, SHIRT);
		blob(ctx, -38, -69, 6.5, 6, SKIN);
		if (mic) {
			limb(ctx, [27, -117 + breath, 39, -98, 18, -112 + breath], 12, SHIRT);
			microphone(ctx, 9, -127 + breath, -0.75);
			blob(ctx, 17, -115 + breath, 6.5, 6, SKIN);
		} else {
			limb(ctx, [27, -117 + breath, 40, -92, 38, -74], 13, SHIRT);
			blob(ctx, 38, -69, 6.5, 6, SKIN);
		}
		ctx.save();
		ctx.translate(twitch, -154 + breath);
		ctx.rotate(Math.sin(time * 0.7) * 0.05);
		head(ctx, mood);
		ctx.restore();
	}
	// The armrests, and whatever holds him to them
	for (const side of [-1, 1]) {
		ctx.fillStyle = wood;
		ctx.fillRect(side * 40 - 7, -64, 14, 8);
	}
	const strap = (x: number, y: number, w: number, h: number) => {
		ctx.fillStyle = LEATHER;
		ctx.fillRect(x, y, w, h);
		ctx.fillStyle = '#b3a4ea';
		ctx.fillRect(x + w / 2 - h / 2, y - 1.5, h, h + 3);
		ctx.fillStyle = LEATHER;
		ctx.fillRect(x + w / 2 - h / 2 + 2.4, y + 1, h - 4.8, h - 2);
	};
	if (straps.verification) {
		strap(-38, -100, 76, 11);
		strap(-38, -78, 76, 11);
	}
	if (straps.permissions) {
		strap(-49, -80, 21, 9);
		strap(28, -80, 21, 9);
	}
	if (straps.evals) {
		strap(-46, -22, 38, 9);
		strap(8, -22, 38, 9);
	}
}

/** Walking to the right, about 180 units tall. */
export function walking(ctx: Ctx, time: number) {
	const swing = Math.sin(time * 8);
	const lift = Math.abs(Math.cos(time * 8)) * 3;
	ctx.save();
	ctx.translate(0, -lift);
	limb(ctx, [0, -112, -swing * 15 - 3, -90, -swing * 20 + 6, -72], 11, FOLD);
	limb(ctx, [0, -72, -swing * 14 + 3, -38, -swing * 24, -6 + lift], 15, '#1a1e2e');
	blob(ctx, -swing * 24 + 5, -3 + lift, 10, 5, '#121218');
	limb(ctx, [0, -72, swing * 14 + 3, -38, swing * 24, -6 + lift], 15, TROUSERS);
	blob(ctx, swing * 24 + 5, -3 + lift, 10, 5, '#121218');
	limb(ctx, [0, -112, 0, -78], 32, SHIRT);
	limb(ctx, [0, -112, swing * 15 - 3, -90, swing * 20 + 6, -72], 11, '#94c0e6');
	blob(ctx, swing * 20 + 7, -70, 6, 6, SKIN);
	ctx.fillStyle = SKIN;
	ctx.fillRect(-6, -138, 13, 14);
	ctx.translate(4, -152);
	head(ctx, { time, pain: 0.2 });
	ctx.restore();
}

/** Flat on his back with his head to the left. `squash` is how much of him is left, from 1 to 0. */
export function lying(ctx: Ctx, part: 'body' | 'head', time: number, squash: number, pain: number) {
	if (part === 'head') {
		ctx.save();
		ctx.translate(-72, -19);
		ctx.rotate(-1.15 + Math.sin(time * 1.3) * 0.05);
		head(ctx, { time, pain });
		ctx.restore();
		return;
	}
	const belly = 13 + 20 * squash;
	limb(ctx, [34, -10, 96, -9], 15, TROUSERS);
	limb(ctx, [34, -9, 100, -7], 14, '#1a1e2e');
	for (const x of [103, 110]) blob(ctx, x, -14 - Math.sin(time * 9 + x) * pain * 2, 5, 12, '#121218', 0.2);
	ctx.fillStyle = SHIRT;
	ctx.beginPath();
	ctx.moveTo(-52, 0);
	ctx.bezierCurveTo(-60, -belly * 1.2, -20, -belly * 1.25, 6, -belly);
	ctx.bezierCurveTo(26, -belly * 0.9, 42, -18, 42, 0);
	ctx.fill();
	limb(ctx, [-44, -12, -56, -4 - Math.abs(Math.sin(time * 7)) * pain * 9], 10, SHIRT);
}

/** Tongues of fire along a line, each with a hotter one inside. */
export function flames(ctx: Ctx, x: number, y: number, width: number, height: number, time: number, seed = 0) {
	const step = Math.max(12, height * 0.34);
	const n = Math.ceil(width / step);
	const layers: [string, number, number][] = [
		['#3a2a8c', 1, 1],
		['#7659ea', 0.7, 0.72],
		['#cfc4ff', 0.38, 0.4]
	];
	for (const [color, tall, wide] of layers) {
		ctx.fillStyle = color;
		ctx.beginPath();
		for (let i = 0; i <= n; i++) {
			const k = i + seed;
			const cx = x + (i / n) * width;
			const lick = 0.62 + 0.24 * Math.sin(time * 5.3 + k * 2.1) + 0.14 * Math.sin(time * 9.1 + k * 4.7);
			const h = height * tall * lick;
			const half = step * 0.78 * wide;
			const lean = Math.sin(time * 3.4 + k * 1.7) * step * 0.35;
			ctx.moveTo(cx - half, y);
			ctx.bezierCurveTo(cx - half * 1.1, y - h * 0.45, cx + lean - half * 0.3, y - h * 0.6, cx + lean, y - h);
			ctx.bezierCurveTo(cx + lean * 0.4 + half * 0.35, y - h * 0.6, cx + half * 1.1, y - h * 0.4, cx + half, y);
		}
		ctx.fill();
	}
}
