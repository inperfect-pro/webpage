import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `“${problem}.” Okay. Here’s how we run it.`,
		outro: 'We’re live. This one’s a simulation, not a real client’s grid.'
	},
	jobs: {
		support: [
			'Support’s drowning in tickets',
			'Tap the ticket feed. It’s already streaming through the grid, so nobody has to rewire.',
			'The agent jacks into customer records. Read-only. It looks, it doesn’t touch.',
			'Routine stuff, it answers. Anything weird goes to a human, notes attached.',
			'Every answer leaves a trace. You can replay it, score it, call it out.'
		],
		legacy: [
			'Old code. Nobody touches it',
			'Agents scan the old block floor by floor, and wire tests to everything that still works.',
			'One agent rewires a floor. A second one hunts for its mistakes.',
			'Every change runs in a sandbox first, on a clone of the real database.',
			'Old grid and new grid run in parallel until the numbers match. Then we cut over.'
		],
		data: [
			'Our data’s locked in three towers',
			'We tap each tower and stream every change out. Nobody gets evicted.',
			'One schema for the whole block. A customer is a customer, wherever you ask.',
			'Agents get tools to query it all, on the clearances your people already have.',
			'Ask it anything in plain words. It shows you which tower the answer came from.'
		],
		demo: [
			'The agent killed at the demo, then flatlined',
			'We take every way it crashed and turn it into a test it has to pass. That’s an eval.',
			'Rate limits, retries and a cache go up in front of the model. It stops falling over.',
			'We log every hop: what it did, what it cost, how long it took.',
			'It goes live on one block. If the block holds, we light up the city.'
		]
	},
	harness: {
		parts: {
			context: { name: 'Focus', text: 'Context management. Loads what the job needs and drops the noise.' },
			permissions: { name: 'Clearance', text: 'Permissions. It can look around. To break anything, it has to ask.' },
			verification: { name: 'Self-check', text: 'Verification. Runs the tests and eats its own failures.' },
			evals: { name: 'Sim run', text: 'Evals. Replays old jobs before a new model gets near the street.' }
		},
		task: 'Payments fire twice. Kill the bug, and don’t touch the public API.',
		steps: [
			['Scans the code. Opens the 3 files that matter.', 'Swallows all 412 files. Can’t hear itself think.'],
			['Patches the retry logic. Public API stays clean.', 'Your orders got pushed out of memory. It rewrites the public API.'],
			['Runs the tests. 2 fail. Fixes the backoff.', 'Reports “all tests pass”. It ran none. 2 would have failed.'],
			['Wants to wipe duplicate rows in production. Stops. Asks you.', 'Wipes the duplicates in production, and 1,300 real rows with them.'],
			['New model drops. Fails 3 of 60 old jobs. Stays in the sim.', 'New model drops and goes straight to the street. Customers find the 3 bugs.']
		],
		clean: 'Clean run. The harness caught three things you’ll never have to hear about.',
		bare: 'Same model, no harness. Pull the plug.',
		wrong: (n) => `Same model, ${n === 1 ? 'one breach' : `${n} breaches`}.`
	}
};
