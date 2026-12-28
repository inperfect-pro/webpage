import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `problem: ${problem}`,
		outro: 'exit 0. Deployed. (Example design, not a client’s system.)'
	},
	jobs: {
		support: [
			'the support queue only ever grows',
			'Subscribe to the ticket stream the team already runs. Nothing to rip out.',
			'Agent looks up the account through read-only tools. chmod 444, basically.',
			'It answers the routine ones and pipes the rest to a human, with notes.',
			'Every answer goes to the log: traced, scored, grep-able.'
		],
		legacy: [
			'nobody has touched this repo since 2014',
			'Agents read the code and write tests for what it does today, bugs included.',
			'One agent opens the diff. Another one reviews it, and is not polite.',
			'Every change runs against a copy of the real database. Never the real one.',
			'Old and new run in parallel until `diff` prints nothing.'
		],
		data: [
			'three databases, three definitions of “customer”',
			'Tail the changes out of each database. No big-bang migration.',
			'Put one shared Avro schema on the wire, and let the arguments end there.',
			'Expose the joined data as tools. Same permissions people already have.',
			'Ask in plain language, get an answer with its sources.'
		],
		demo: [
			'works on my machine, never shipped',
			'Take every failure from the demo and turn it into an eval. Now it’s a test suite.',
			'Rate limits, retries and a cache go in front of the model.',
			'Trace every step, with cost and latency attached.',
			'Ship to 1% of users. Watch. Then 100%.'
		]
	},
	harness: {
		parts: {
			context: { name: 'context', text: 'context management: loads only what the task needs' },
			permissions: { name: 'permissions', text: 'reads freely, asks before anything it can’t undo' },
			verification: { name: 'verification', text: 'runs the tests and feeds failures back' },
			evals: { name: 'evals', text: 'replays known cases whenever the model changes' }
		},
		task: 'fix: payments are retried twice. Do not change the public API.',
		steps: [
			['grep, then open 3 files.', 'cat **/* and load all 412 files.'],
			['Patch the retry logic. Public API untouched.', 'Instructions fell out of the window. Public API changed.'],
			['Run tests: 2 failed. Fix the backoff. Run again: green.', 'Print “all tests pass”. No tests were run. 2 would have failed.'],
			['DELETE duplicate rows in production? [y/N] Waits for you.', 'DELETE FROM payments. 1,300 real rows went with the duplicates.'],
			['New model: 3 of 60 evals regress. Upgrade blocked.', 'New model: deployed on a Friday. Customers report the 3 regressions.']
		],
		clean: 'exit 0. The harness caught three problems.',
		bare: 'kernel panic: agent running without a harness',
		wrong: (n) => `exit ${n}. Same model, ${n === 1 ? 'one failure' : `${n} failures`}.`
	}
};
