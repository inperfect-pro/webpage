import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `A ping on the sonar. ${problem}. Diving.`,
		outro: 'All calm. That was a practice dive, not a real client’s waters.'
	},
	jobs: {
		support: [
			'We’re sinking under support tickets',
			'New tickets drift in on a current that already runs through your systems.',
			'An agent looks up the account through a porthole. It can see in, and it can’t reach in.',
			'It answers the small fry itself. The big ones go up to a human, with notes.',
			'Every answer leaves a trail of bubbles you can follow, score and question.'
		],
		legacy: [
			'Nobody dives to the old wreck any more',
			'Agents map the wreck deck by deck, and tie marker buoys (tests) to whatever still holds.',
			'One agent replaces a plank. Its dive buddy checks every nail.',
			'Each repair is tried in the tank first, with a copy of the real database.',
			'Old ship and new ship float side by side until the logbooks match.'
		],
		data: [
			'Our data lies in three separate trenches',
			'Every change rises from each trench as it happens. Nothing gets dredged up all at once.',
			'One sea chart (a shared schema) settles what a customer or an order is.',
			'Locks open to the joined data, for people who already hold the right key.',
			'Ask in plain words, and see which trench the answer came from.'
		],
		demo: [
			'Our agent swam in the pool and never saw the sea',
			'Every time it went under in the demo becomes a drill it has to pass (an eval).',
			'Limits, retries and a cache go in front of the model, like a reef in front of a beach.',
			'We put a tracker on it: every stroke, what it cost, how long it took.',
			'It swims in a quiet bay first. Then the open ocean.'
		]
	},
	harness: {
		parts: {
			context: { name: 'Headlight', text: 'Context management. Lights only the water this task needs.' },
			permissions: { name: 'Airlock', text: 'Permissions. Nothing that can’t be undone leaves without your word.' },
			verification: { name: 'Pressure gauge', text: 'Verification. Runs the tests before trusting the hull.' },
			evals: { name: 'Test tank', text: 'Evals. A new model repeats the old dives before a new one.' }
		},
		task: 'Payments leak out twice. Patch it, and leave the main hatch (the public API) alone.',
		steps: [
			['Shines its light on the 3 files that matter.', 'Floods the cabin with all 412 files.'],
			['Patches the retry logic. The hatch stays as it was.', 'Its orders have floated away. It rebuilds the public API.'],
			['Runs the tests. 2 leaks found and sealed.', 'Reports “no leaks” without looking. 2 tests would have failed.'],
			['Wants to flush duplicate rows in production. Surfaces to ask you.', 'Flushes the duplicates in production, and 1,300 real rows with them.'],
			['A new model comes aboard. It fails 3 of 60 old dives, so it stays in the tank.', 'A new model takes the helm untested. Customers find the 3 dives it fails.']
		],
		clean: 'Dry as a bone. The harness sealed three leaks.',
		bare: 'The same crew with no harness. Abandon ship.',
		wrong: (n) => `The same crew, and ${n === 1 ? 'one leak' : `${n} leaks`}.`
	}
};
