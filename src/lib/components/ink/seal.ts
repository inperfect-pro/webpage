import { random } from '#lib/themes/ink-brush.ts';

/** The outline of a hand-cut stone, never quite square, in a box 100 wide. */
export function stone(seed: number, w = 100, h = 100) {
	const next = random(seed + 40);
	const out: string[] = [];
	const wear = () => next() ** 2 * 3.4;
	const side = (n: number, at: (t: number, d: number) => [number, number]) => {
		for (let i = 0; i < n; i++) {
			// Corners are worn rounder than edges.
			const t = (i + 0.35 + next() * 0.3) / n;
			const corner = i === 0 || i === n - 1 ? 1.6 : 0;
			out.push(at(t, 2 + corner + wear()).map((v) => v.toFixed(1)).join(' '));
		}
	};
	const across = Math.max(8, Math.round(w / 11));
	side(across, (t, d) => [t * w, d]);
	side(9, (t, d) => [w - d, t * h]);
	side(across, (t, d) => [w - t * w, h - d]);
	side(9, (t, d) => [d, h - t * h]);
	return `M${out.join('L')}Z`;
}

/** Places where the red didn't take. */
export function flaws(seed: number, n = 7) {
	const next = random(seed + 900);
	return Array.from({ length: n }, () => {
		const edge = next() > 0.35;
		const a = next() * 100;
		const [x, y] = edge ? (next() > 0.5 ? [a, next() > 0.5 ? 6 : 94] : [next() > 0.5 ? 6 : 94, a]) : [a, next() * 100];
		return { x: +x.toFixed(1), y: +y.toFixed(1), r: +(0.5 + next() * 1.7).toFixed(1) };
	});
}
