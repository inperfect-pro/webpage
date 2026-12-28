import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `“${problem}!” Stand clear, I’m raising steam.`,
		outro: 'She runs! A demonstration engine, I should add, not a real client’s works.'
	},
	jobs: {
		support: [
			'The complaints chute is jammed solid',
			'Fresh complaints (support tickets) arrive by the pneumatic tube already in your walls.',
			'The automaton consults the customer ledger. The ledger is behind glass: it may read, not write.',
			'It answers routine letters itself, and rings the bell for a human when one is difficult.',
			'A brass stylus records every reply, so each can be inspected and marked.'
		],
		legacy: [
			'Nobody dares open the old engine',
			'Automata sketch every cog of the old engine, and fit a gauge (a test) to each part that still turns.',
			'One replaces a cog while another holds the lamp and finds fault.',
			'Each new part is run on a test bench, against a copy of the real database.',
			'Both engines turn side by side until their dials agree.'
		],
		data: [
			'Our figures are stuck in three separate boilers',
			'We tap each boiler with a small pipe. Every change flows out, and no boiler is moved.',
			'One standard thread for every fitting: a shared schema for what a customer or an order is.',
			'Valves let people draw from the joined supply, with the keys they already carry.',
			'Speak plainly into the horn, and it answers, and names the boiler it drew from.'
		],
		demo: [
			'Our automaton dazzled the exhibition, then seized up',
			'Every fault from the exhibition becomes a trial it must pass on the bench (an eval).',
			'Governors, second attempts and a reservoir (a cache) go in front of the model.',
			'Each turn of the crank is measured: what it did, what it burned, how long it took.',
			'It serves one street first, and then the whole city.'
		]
	},
	harness: {
		parts: {
			context: { name: 'Feed valve', text: 'Context management. Lets in only the fuel this job needs.' },
			permissions: { name: 'Safety valve', text: 'Permissions. Stops the works before anything that can’t be undone.' },
			verification: { name: 'Water glass', text: 'Verification. Checks the true level, whatever the dial claims.' },
			evals: { name: 'Proving bench', text: 'Evals. A new engine repeats the old trials before it goes into service.' }
		},
		task: 'The till charges twice. Repair it, and leave the public couplings (the API) as they are.',
		steps: [
			['Fetches the 3 drawings that matter.', 'Shovels in all 412 drawings. The firebox chokes.'],
			['Repairs the retry gear. Every coupling still fits.', 'The work order has gone up in smoke. It re-cuts the public couplings.'],
			['Runs the tests. 2 fail. It adjusts the timing.', 'Taps the glass and declares it sound. 2 tests would have failed.'],
			['Wishes to scrap duplicate rows in production. Stops, and rings for you.', 'Scraps the duplicate rows in production, and 1,300 good ones besides.'],
			['A new model arrives. It fails 3 of 60 trials, so it stays on the bench.', 'A new model goes straight into service. The public discovers the 3 trials it fails.']
		],
		clean: 'Steady as she goes. The harness relieved the pressure three times.',
		bare: 'The same engine with every valve shut. Run!',
		wrong: (n) => `The same engine, and ${n === 1 ? 'one seam has' : `${n} seams have`} burst.`
	}
};
