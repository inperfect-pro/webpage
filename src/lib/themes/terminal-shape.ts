/** Solid shapes, turned and lit by hand, and printed as characters. */
export const shapes = ['knot', 'donut', 'cube'] as const;
export type Shape = (typeof shapes)[number];

export const COLS = 72;
export const ROWS = 36;
/** From shadow to highlight. */
const RAMP = '.,:;-~=+*#%@';

/** Six numbers for every point: where it is, and which way its surface faces. */
type Cloud = Float32Array;
type V = [number, number, number];

const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: V): V => {
	const l = Math.hypot(...v);
	return [v[0] / l, v[1] / l, v[2] / l];
};

/** A tube of radius `r` around a closed line. The line must never run straight along z. */
function tube(line: (u: number) => V, r: number, along: number, around: number, size: number): Cloud {
	const out = new Float32Array(along * around * 6);
	let o = 0;
	for (let i = 0; i < along; i++) {
		const u = (i / along) * Math.PI * 2;
		const p = line(u);
		const q = line(u + 0.001);
		const t = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]);
		const n = unit(cross(t, [0, 0, 1]));
		const b = cross(t, n);
		for (let k = 0; k < around; k++) {
			const [c, s] = [Math.cos((k / around) * Math.PI * 2), Math.sin((k / around) * Math.PI * 2)];
			const f: V = [n[0] * c + b[0] * s, n[1] * c + b[1] * s, n[2] * c + b[2] * s];
			for (let a = 0; a < 3; a++) out[o++] = (p[a] + f[a] * r) * size;
			for (let a = 0; a < 3; a++) out[o++] = f[a];
		}
	}
	return out;
}

/** A cube with square windows cut in its faces, so the far side shows through. */
function cube(): Cloud {
	const out: number[] = [];
	const n = 64;
	const half = 0.6;
	for (let axis = 0; axis < 3; axis++)
		for (const side of [-1, 1])
			for (let i = 0; i <= n; i++)
				for (let j = 0; j <= n; j++) {
					const [a, b] = [(i / n) * 2 - 1, (j / n) * 2 - 1];
					if (Math.max(Math.abs(a), Math.abs(b)) < 0.62) continue;
					const p = [0, 0, 0];
					const f = [0, 0, 0];
					p[axis] = side * half;
					p[(axis + 1) % 3] = a * half;
					p[(axis + 2) % 3] = b * half;
					f[axis] = side;
					out.push(...p, ...f);
				}
	return new Float32Array(out);
}

const make: Record<Shape, () => Cloud> = {
	knot: () => tube((u) => [Math.sin(u) + 2 * Math.sin(2 * u), Math.cos(u) - 2 * Math.cos(2 * u), -Math.sin(3 * u)], 0.5, 600, 32, 0.31),
	donut: () => tube((u) => [Math.cos(u), Math.sin(u), 0], 0.48, 320, 84, 0.7),
	cube
};
const made = new Map<Shape, Cloud>();

/** Three sheets of characters to lay over each other: shadow, body and highlight. */
export function print(shape: Shape, turn: number, tilt: number): [string, string, string] {
	if (!made.has(shape)) made.set(shape, make[shape]());
	const cloud = made.get(shape)!;
	const near = new Float32Array(COLS * ROWS);
	const light = new Int8Array(COLS * ROWS).fill(-1);
	const [ct, st, cl, sl] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
	for (let i = 0; i < cloud.length; i += 6) {
		// Turn around the upright axis, then tip towards the viewer.
		const x = cloud[i] * ct + cloud[i + 2] * st;
		const z0 = cloud[i + 2] * ct - cloud[i] * st;
		const y = cloud[i + 1] * cl - z0 * sl;
		const z = cloud[i + 1] * sl + z0 * cl;
		const depth = 1 / (3.4 - z);
		const col = Math.round(COLS / 2 + x * depth * COLS * 1.5);
		const row = Math.round(ROWS / 2 - y * depth * ROWS * 1.5);
		if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;
		const at = row * COLS + col;
		if (depth <= near[at]) continue;
		near[at] = depth;
		const nx = cloud[i + 3] * ct + cloud[i + 5] * st;
		const nz0 = cloud[i + 5] * ct - cloud[i + 3] * st;
		const ny = cloud[i + 4] * cl - nz0 * sl;
		const nz = cloud[i + 4] * sl + nz0 * cl;
		const lit = Math.max(0, nx * -0.48 + ny * 0.6 + nz * 0.64);
		// Things further back get a little less light.
		light[at] = Math.min(RAMP.length - 1, Math.floor((0.05 + lit * 1.05) * (0.3 + (depth - 0.23) * 5.5) * RAMP.length));
	}
	const sheets: [string, string, string] = ['', '', ''];
	for (let row = 0; row < ROWS; row++) {
		for (let col = 0; col < COLS; col++) {
			const l = light[row * COLS + col];
			const sheet = l < 0 ? -1 : l < 4 ? 0 : l < 9 ? 1 : 2;
			for (let s = 0; s < 3; s++) sheets[s] += s === sheet ? RAMP[Math.max(0, l)] : ' ';
		}
		for (let s = 0; s < 3; s++) sheets[s] += '\n';
	}
	return sheets;
}
