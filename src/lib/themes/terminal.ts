import type { Scenario } from '../data/content.ts';

/** Everything on this page that is drawn with characters, as plain functions. */

/** What travels along each connection of the example jobs, by `from>to`. */
const payloads: Record<string, Record<string, string>> = {
	support: {
		'react>fastapi': 'question',
		'react>kafka': 'ticket',
		'fastapi>langgraph': 'question',
		'kafka>langgraph': 'ticket',
		'langgraph>claude': 'context',
		'langgraph>mcp': 'lookup',
		'mcp>postgres': 'SELECT',
		'claude>grafana': 'trace',
		'postgres>grafana': 'metrics'
	},
	legacy: {
		'git>claudecode': 'old code',
		'git>codex': 'diff',
		'claudecode>java': 'tests',
		'codex>spring': 'review',
		'java>docker': 'build',
		'spring>docker': 'build',
		'spring>postgres': 'SQL',
		'docker>kubernetes': 'image'
	},
	data: {
		'mongodb>kafka': 'change',
		'postgres>kafka': 'change',
		'timescale>avro': 'reading',
		'kafka>python': 'event',
		'avro>python': 'schema',
		'python>mcp': 'tools',
		'python>openai': 'facts',
		'mcp>openai': 'rows',
		'openai>svelte': 'answer'
	},
	demo: {
		'nextjs>fastapi': 'request',
		'fastapi>redis': 'lookup',
		'fastapi>langchain': 'request',
		'redis>claude': 'miss',
		'langchain>claude': 'prompt',
		'claude>otel': 'span',
		'langchain>docker': 'build',
		'otel>prometheus': 'metrics',
		'docker>kubernetes': 'image'
	}
};

export interface Wire {
	from: string;
	to: string;
	payload: string;
	/** `live` carries data right now, `laid` is connected and idle, `planned` comes in a later step. */
	state: 'live' | 'laid' | 'planned';
}

/** Which connections exist and which carry data at this step. Null shows the finished system at work. */
export function wires(job: Scenario, reached: number | null): Wire[] {
	const all = job.layers.flat();
	const done = reached === null || reached >= job.steps.length;
	const hot = new Set(done ? all : (job.steps[reached]?.lights ?? []));
	const due = new Set(done ? all : job.steps.slice(0, reached + 1).flatMap((s) => s.lights));
	const joined = job.edges.map(([from, to]) => due.has(from) && due.has(to) && (hot.has(from) || hot.has(to)));
	// A step that only lights the sources has no pair to join, so it shows data setting out from them.
	const leaving = !joined.includes(true);
	return job.edges.map(([from, to], i) => {
		const live = joined[i] || (leaving && hot.has(from));
		const laid = live || (due.has(from) && due.has(to));
		return { from, to, payload: payloads[job.id][`${from}>${to}`] ?? 'data', state: live ? 'live' : laid ? 'laid' : 'planned' };
	});
}

export interface Piece {
	text: string;
	packet: boolean;
}

/** `length` characters of wire with packets on it. Each tick moves them one character to the right. */
export function wire(w: Wire, length: number, tick: number, offset = 0): Piece[] {
	if (w.state === 'planned') return [{ text: '. '.repeat(Math.ceil(length / 2)).slice(0, length), packet: false }];
	if (w.state === 'laid') return [{ text: '-'.repeat(length), packet: false }];
	const packet = `[${w.payload}]`;
	const period = packet.length + 9;
	const pieces: Piece[] = [];
	for (let i = 0; i < length; i++) {
		const k = (((i - tick - offset * 7) % period) + period) % period;
		const inside = k < packet.length;
		const last = pieces.at(-1);
		const char = inside ? packet[k] : '=';
		if (last?.packet === inside) last.text += char;
		else pieces.push({ text: char, packet: inside });
	}
	return pieces;
}

/** A text gauge, such as `####......`. */
export const gauge = (percent: number, cells = 20) => {
	const full = Math.max(1, Math.round((percent / 100) * cells));
	return '#'.repeat(full) + '.'.repeat(cells - full);
};

/** Two characters for every year from 2015 to 2026, filled for the years of a job. */
export function span(years: string) {
	const [from, to = from] = years.split(' to ').map(Number);
	return Array.from({ length: 12 }, (_, i) => (2015 + i >= from && 2015 + i <= to ? '##' : '..')).join('');
}

const letters: Record<string, string> = {
	A: '.###. #...# ##### #...# #...#',
	E: '##### #.... ####. #.... #####',
	I: '##### ..#.. ..#.. ..#.. #####',
	J: '..### ...#. ...#. #..#. .##..',
	K: '#...# #..#. ###.. #..#. #...#',
	Ł: '.#... .#.#. .##.. ##... .####',
	M: '#...# ##.## #.#.# #...# #...#',
	Ń: '#...# ##..# #.#.# #..## #...#',
	O: '.###. #...# #...# #...# .###.',
	R: '####. #...# ####. #..#. #...#',
	S: '.#### #.... .###. ....# ####.',
	W: '#...# #...# #.#.# ##.## #...#',
	Z: '##### ...#. ..#.. .#... #####'
};

/** A word in block characters, as an SVG path with one square per block. */
export function blocks(word: string, top: number, tall = 1.2) {
	let d = '';
	[...word].forEach((letter, n) => {
		const rows = letters[letter].split(' ');
		// The accent sits in a row of its own above the letter.
		if (letter === 'Ń') rows.unshift('..##.');
		const lift = rows.length - 5;
		rows.forEach((row, y) =>
			[...row].forEach((c, x) => {
				if (c === '#') d += `M${n * 6 + x} ${(top + (y - lift) * tall).toFixed(2)}h.94v${(tall * 0.9).toFixed(2)}h-.94z`;
			})
		);
	});
	return d;
}

/** Calls `tick` at an even pace while the element is on screen. Returns the way to stop it. */
export function whileSeen(node: Element, ms: number, tick: () => void) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	let timer: ReturnType<typeof setInterval> | undefined;
	const seen = new IntersectionObserver(([e]) => {
		clearInterval(timer);
		timer = e.isIntersecting ? setInterval(tick, ms) : undefined;
	});
	seen.observe(node);
	return () => {
		clearInterval(timer);
		seen.disconnect();
	};
}
