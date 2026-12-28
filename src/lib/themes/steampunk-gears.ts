/** Gear geometry shared by the canvases, the wall of cogs and the door. */
const TAU = Math.PI * 2;
const n2 = (v: number) => v.toFixed(2);

/**
 * The outline of a spur gear centred on 0, 0 with a tooth pointing along the x axis.
 * Its pitch radius is teeth * mod / 2, and two gears of the same `mod` whose centres
 * are the sum of their pitch radii apart will mesh.
 */
export function gearOutline(teeth: number, mod: number) {
	const r = (teeth * mod) / 2;
	const half = Math.PI / teeth;
	// Radius, and how much of half a pitch the flank stands off the middle of the tooth.
	const flank: [number, number][] = [
		[r - mod * 1.15, 0.72],
		[r - mod * 0.45, 0.56],
		[r, 0.46],
		[r + mod * 0.55, 0.34],
		[r + mod * 0.92, 0.21]
	];
	const rise = [...flank.map(([d, k]) => [d, -k]), ...flank.toReversed()] as [number, number][];
	let path = '';
	for (let i = 0; i < teeth; i++) {
		for (const [d, k] of rise) {
			const a = (i / teeth) * TAU + k * half;
			path += `${path ? 'L' : 'M'}${n2(Math.cos(a) * d)} ${n2(Math.sin(a) * d)}`;
		}
	}
	return path + 'Z';
}

/** Openings between spokes, to be cut out with the even-odd rule. */
export function windows(spokes: number, inner: number, outer: number, thick: number) {
	let path = '';
	const [i, o] = [Math.asin(thick / inner), Math.asin(thick / outer)];
	for (let k = 0; k < spokes; k++) {
		const a = (k / spokes) * TAU;
		const b = ((k + 1) / spokes) * TAU;
		const at = (angle: number, d: number) => `${n2(Math.cos(angle) * d)} ${n2(Math.sin(angle) * d)}`;
		path += `M${at(a + o, outer)}A${n2(outer)} ${n2(outer)} 0 0 1 ${at(b - o, outer)}`;
		path += `L${at(b - i, inner)}A${n2(inner)} ${n2(inner)} 0 0 0 ${at(a + i, inner)}Z`;
	}
	return path;
}

export const circle = (r: number, x = 0, y = 0) =>
	`M${n2(x - r)} ${n2(y)}a${n2(r)} ${n2(r)} 0 1 0 ${n2(r * 2)} 0a${n2(r)} ${n2(r)} 0 1 0 ${n2(-r * 2)} 0Z`;

/**
 * The turn of a gear driven by another. `bearing` is the direction from the driver's
 * centre to its own. A tooth of one always meets a gap of the other.
 */
export const driven = (turn: number, driver: number, teeth: number, bearing: number) =>
	-(driver / teeth) * turn + bearing * (1 + driver / teeth) + Math.PI + Math.PI / teeth;
