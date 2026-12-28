import { describe, expect, it } from 'vitest';
import { flavours, groups, record, scenarios, techs } from '../src/lib/data/content.ts';
import { icons } from '../src/lib/data/icons.ts';
import { placeShells, placeSystem } from '../src/lib/fireworks/layout.ts';
import { parts, run, script, verdicts, type PartId } from '../src/lib/harness.ts';
import { jobs, pile, rack, straps } from '../src/lib/themes/void.ts';
import { voiced, type Voice } from '../src/lib/voice.ts';

const ids = new Set(techs.map((t) => t.id));
const boxes = [
	[280, 420],
	[390, 560],
	[700, 540],
	[1000, 700],
	[2200, 900]
].map(([w, h]) => ({ x: 20, y: 30, w, h }));

describe('content', () => {
	it('has an icon for every technology', () => {
		expect(techs.filter((t) => !icons[t.id]?.path).map((t) => t.id)).toEqual([]);
		expect(ids.size).toBe(techs.length);
	});
	it.each(scenarios)('$id only uses technologies that are placed', ({ layers, edges, steps }) => {
		const placed = layers.flat();
		expect(placed.every((id) => ids.has(id))).toBe(true);
		expect(edges.flat().every((id) => placed.includes(id))).toBe(true);
		expect(steps.flatMap((s) => s.lights).every((id) => placed.includes(id))).toBe(true);
		expect(placed.every((id) => edges.flat().includes(id))).toBe(true);
	});
});

describe('layout', () => {
	it.each(boxes)('keeps shells apart in $w by $h', (box) => {
		const shells = placeShells(box, groups.map(() => 1));
		shells.forEach((a, i) => {
			expect(a.r).toBeGreaterThan(40);
			shells.slice(0, i).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r - 0.5));
		});
	});
	it.each(boxes)('leaves room for labels in $w by $h', (box) => {
		for (const s of scenarios) {
			const { at, r } = placeSystem(box, s.layers);
			const points = [...at.values()];
			points.forEach((a, i) => {
				expect(a.x).toBeGreaterThan(box.x);
				expect(a.x).toBeLessThan(box.x + box.w);
				points.slice(0, i).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * r));
			});
		}
	});
});

describe('harness', () => {
	const all = (v: boolean) => Object.fromEntries(parts.map((p) => [p.id, v])) as Record<PartId, boolean>;
	it('ships cleanly with every part on', () => expect(run(all(true)).failures).toBe(0));
	it('fails at every step with every part off', () => expect(run(all(false)).failures).toBe(5));
	it('lists every verdict, so the page can reserve room for it', () => {
		for (let bits = 0; bits < 16; bits++) {
			const on = Object.fromEntries(parts.map((p, i) => [p.id, Boolean(bits & (1 << i))])) as Record<PartId, boolean>;
			expect(verdicts).toContain(run(on).verdict);
		}
	});
	it.each(parts)('fails without $id', ({ id }) => {
		expect(run({ ...all(true), [id]: false }).failures).toBeGreaterThan(0);
	});
});

const voices = import.meta.glob<Voice>('../src/lib/voices/*.ts', { eager: true, import: 'voice' });

describe('voices', () => {
	it('gives every flavour but the plain one a voice', () => {
		const told = Object.keys(voices).map((p) => p.match(/(\w+)\.ts$/)![1]);
		expect(told.sort()).toEqual(flavours.map((f) => f.id).filter((id) => id !== 'modern').sort());
	});
	it.each(Object.entries(voices))('%s tells every job and every step', (_, voice) => {
		for (const job of voiced(voice)) {
			expect(job.problem).toBeTruthy();
			expect(job.steps.every((s) => s.text)).toBe(true);
		}
		expect(voice.harness.steps).toHaveLength(script.length);
	});
});

describe('the door without a sign', () => {
	it('roasts every job in the record, in the order they happened', () => {
		expect(jobs.map((j) => j.years)).toEqual(record.map((r) => r.years).reverse());
	});
	it('has a strap for every part of the harness', () => {
		expect(Object.keys(straps).sort()).toEqual(parts.map((p) => p.id).sort());
	});
	it.each([rack, pile])('starts at zero and climbs', (...list) => {
		const from = list.map((x) => x.from);
		expect(from[0]).toBe(0);
		expect(from).toEqual([...from].sort((a, b) => a - b));
	});
});
