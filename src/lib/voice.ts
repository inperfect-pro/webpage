import { scenarios, type Scenario } from './data/content.ts';
import type { Telling } from './harness.ts';
import type { Frame } from './runner.svelte.ts';

/**
 * How a flavour talks. The systems and the harness run are the same behind every
 * door; only the telling changes, and it should stay clear to someone who has
 * never read the plain version. Each flavour keeps its voice in `voices/<id>.ts`.
 */
export interface Voice {
	frame: Frame;
	/** By scenario id: the problem, then its four steps. */
	jobs: Record<string, [string, string, string, string, string]>;
	harness: Telling;
}

/** The scenarios, told in a flavour's voice. */
export const voiced = (v: Voice): Scenario[] =>
	scenarios.map((s) => {
		const [problem, ...steps] = v.jobs[s.id];
		return { ...s, problem, steps: s.steps.map((step, i) => ({ ...step, text: steps[i] })) };
	});
