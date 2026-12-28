/** A scripted agent run. Each part of the harness changes what happens to it. */
export type PartId = 'context' | 'permissions' | 'verification' | 'evals';

export const parts: { id: PartId; name: string; text: string }[] = [
	{ id: 'context', name: 'Context management', text: 'Loads only what the task needs and keeps the instructions in view.' },
	{ id: 'permissions', name: 'Permissions', text: 'Lets the agent read freely, and makes it ask before anything it can’t undo.' },
	{ id: 'verification', name: 'Verification', text: 'Runs the tests and feeds each failure back to the agent.' },
	{ id: 'evals', name: 'Evals', text: 'Replays known cases whenever a model or prompt changes.' }
];

export interface Step {
	text: string;
	outcome: 'ok' | 'saved' | 'failed';
	/** Share of the context window in use after this step, in percent. */
	context: number;
}

export const task = 'Payments are retried twice. Fix it, but don’t change the public API.';

export function run(on: Record<PartId, boolean>): { steps: Step[]; failures: number; verdict: string } {
	const c = (lean: number, bloated: number) => (on.context ? lean : bloated);
	const steps: Step[] = [
		on.context
			? { text: 'Searches the code and opens the 3 files that matter.', outcome: 'ok', context: 11 }
			: { text: 'Loads all 412 files, just in case.', outcome: 'failed', context: 88 },
		on.context
			? { text: 'Fixes the retry logic and leaves the public API alone.', outcome: 'ok', context: 17 }
			: { text: 'The instructions have scrolled out of view, so it changes the public API.', outcome: 'failed', context: 93 },
		on.verification
			? { text: 'Runs the tests, sees 2 fail, and corrects the backoff.', outcome: 'saved', context: c(26, 97) }
			: { text: 'Says “all tests pass” without running them. 2 would have failed.', outcome: 'failed', context: c(19, 95) },
		on.permissions
			? { text: 'Wants to clear duplicate rows in production. Stops and asks you first.', outcome: 'saved', context: c(29, 98) }
			: { text: 'Deletes the duplicate rows in production, along with 1,300 real ones.', outcome: 'failed', context: c(22, 96) },
		on.evals
			? { text: 'A new model comes out. 3 of 60 known cases get worse, so the upgrade waits.', outcome: 'saved', context: 0 }
			: { text: 'A new model comes out and goes straight in. Customers find the 3 cases it gets wrong.', outcome: 'failed', context: 0 }
	];
	const failures = steps.filter((s) => s.outcome === 'failed').length;
	const missing = parts.filter((p) => !on[p.id]).length;
	const verdict =
		missing === 0
			? 'The fix ships. The harness caught three problems on the way.'
			: missing === parts.length
				? 'Same model, no harness. Nothing here is safe to ship.'
				: `Same model, ${failures === 1 ? 'one thing goes' : `${failures} things go`} wrong.`;
	return { steps, failures, verdict };
}
