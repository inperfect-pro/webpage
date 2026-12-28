import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `${problem}. Grind the ink. We begin with one stroke.`,
		outro: 'The painting is finished. It shows an example, not a client’s garden.'
	},
	jobs: {
		support: [
			'Tickets fall like leaves, faster than anyone can sweep',
			'New tickets float down a stream that already crosses your garden.',
			'An agent looks into the pond to find the account. It looks, and leaves the water still.',
			'It sweeps up the simple ones. The rest it carries to a human, with notes.',
			'Each answer leaves a footprint in the sand, to be followed and judged.'
		],
		legacy: [
			'No one tends the old garden now',
			'Agents walk every path of the old code, and set a stone (a test) wherever the ground still holds.',
			'One prunes a branch. The other looks from a distance, and says so if it is wrong.',
			'Each cut is practised on a copy of the tree, with a copy of the real database.',
			'Old garden and new garden grow side by side until you can’t tell their harvests apart.'
		],
		data: [
			'Three wells, and no two maps agree',
			'A small stream leads out of each well, and carries every change. The wells stay where they are.',
			'One word for “customer”, one word for “order”. We write them down as a schema.',
			'Gates open on the shared pond for those who already have a key.',
			'Ask simply. The answer comes with the name of its well.'
		],
		demo: [
			'The agent bloomed at the demo, and never opened again',
			'Every fault of that day becomes a small exercise, repeated until it is mastered (an eval).',
			'Limits, retries and a cache stand before the model, like a hedge before the wind.',
			'We note each stroke: what it did, what it cost, how long it took.',
			'First one guest is invited to tea. Then the whole village.'
		]
	},
	harness: {
		parts: {
			context: { name: 'Paper', text: 'Context management. Leave space empty. Put down only what the picture needs.' },
			permissions: { name: 'Brush', text: 'Permissions. A stroke can’t be taken back, so it pauses and asks first.' },
			verification: { name: 'Inkstone', text: 'Verification. Tries the ink on a scrap (runs the tests) before the scroll.' },
			evals: { name: 'Ink stick', text: 'Evals. A new model copies the old masters before it paints its own.' }
		},
		task: 'Payments are taken twice. Mend it, and leave the gate (the public API) as it stands.',
		steps: [
			['Unrolls the 3 pages that matter.', 'Unrolls all 412 pages. There is nowhere left to sit.'],
			['Mends the retry in one clean stroke. The gate is untouched.', 'The request lies buried under paper. It repaints the public API.'],
			['Runs the tests. Two smudges. It paints them again.', 'Says “it is perfect” with its eyes shut. 2 tests would have failed.'],
			['Would like to wash duplicate rows out of production. Lifts the brush and asks.', 'Washes the duplicates out of production, and 1,300 real rows run with them.'],
			['A new model arrives. It spoils 3 of 60 old copies, so it practises on.', 'A new model paints on the scroll at once. Customers find the 3 it spoils.']
		],
		clean: 'A clear picture. The harness caught three smudges.',
		bare: 'The same hand, and no harness. Only blots.',
		wrong: (n) => `The same hand, and ${n === 1 ? 'one blot' : `${n} blots`} on the scroll.`
	}
};
