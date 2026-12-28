/** A scripted agent run. Each part of the harness changes what happens to it. */
export type PartId = 'context' | 'permissions' | 'verification' | 'evals';

export const parts: { id: PartId; name: string; text: string }[] = [
	{ id: 'context', name: 'Context management', text: 'Loads only what the task needs and keeps the instructions in view.' },
	{ id: 'permissions', name: 'Permissions', text: 'Lets the agent read freely, and makes it ask before anything it can’t undo.' },
	{ id: 'verification', name: 'Verification', text: 'Runs the tests and feeds each failure back to the agent.' },
	{ id: 'evals', name: 'Evals', text: 'Replays known cases whenever a model or prompt changes.' }
];

type Outcome = 'ok' | 'saved' | 'failed';

export const task = 'Payments are retried twice. Fix it, but don’t change the public API.';

/** What happens at each step with the part that guards it in place, and without it. */
export const script: { part: PartId; good: Outcome; kept: string; missing: string }[] = [
	{
		part: 'context',
		good: 'ok',
		kept: 'Searches the code and opens the 3 files that matter.',
		missing: 'Loads all 412 files, just in case.'
	},
	{
		part: 'context',
		good: 'ok',
		kept: 'Fixes the retry logic and leaves the public API alone.',
		missing: 'The instructions have scrolled out of view, so it changes the public API.'
	},
	{
		part: 'verification',
		good: 'saved',
		kept: 'Runs the tests, sees 2 fail, and corrects the backoff.',
		missing: 'Says “all tests pass” without running them. 2 would have failed.'
	},
	{
		part: 'permissions',
		good: 'saved',
		kept: 'Wants to clear duplicate rows in production. Stops and asks you first.',
		missing: 'Deletes the duplicate rows in production, along with 1,300 real ones.'
	},
	{
		part: 'evals',
		good: 'saved',
		kept: 'A new model comes out. 3 of 60 known cases get worse, so the upgrade waits.',
		missing: 'A new model comes out and goes straight in. Customers find the 3 cases it gets wrong.'
	}
];

/** Share of the context window in use after each step, in percent. */
const lean = [11, 17, 26, 29, 12];
const bloated = [88, 93, 97, 98, 91];

/** The words of a run. Each flavour can tell the same run in its own voice. */
export interface Telling {
	parts: Record<PartId, { name: string; text: string }>;
	task: string;
	/** In the order of `script`: with the part in place, and without it. */
	steps: [string, string][];
	clean: string;
	bare: string;
	wrong: (count: number) => string;
}

export const verdictsOf = (t: Telling) => [t.clean, t.bare, ...[1, 2, 3, 4].map(t.wrong)];

/** The run as a flavour tells it, with both versions of each step so the page can keep room. */
export function tell(t: Telling, on: Record<PartId, boolean>) {
	const { steps, failures } = run(on);
	return {
		failures,
		steps: steps.map((s, i) => ({ ...s, text: t.steps[i][on[script[i].part] ? 0 : 1], options: t.steps[i] })),
		verdict: failures === 0 ? t.clean : failures === steps.length ? t.bare : t.wrong(failures)
	};
}

const CLEAN = 'The fix ships. The harness caught three problems on the way.';
const BARE = 'Same model, no harness. Nothing here is safe to ship.';
const wrong = (n: number) => `Same model, ${n === 1 ? 'one thing goes' : `${n} things go`} wrong.`;

/** Every verdict there can be, so the page can keep room for the longest. */
export const verdicts = [CLEAN, BARE, ...[1, 2, 3, 4].map(wrong)];

export function run(on: Record<PartId, boolean>) {
	const steps = script.map((s, i) => ({
		text: on[s.part] ? s.kept : s.missing,
		outcome: (on[s.part] ? s.good : 'failed') as Outcome,
		context: (on.context ? lean : bloated)[i]
	}));
	const failures = steps.filter((s) => s.outcome === 'failed').length;
	const verdict = failures === 0 ? CLEAN : failures === steps.length ? BARE : wrong(failures);
	return { steps, failures, verdict };
}
