import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `They walked in out of the rain. “${problem},” they said. I took the case.`,
		outro: 'Case closed. The names were made up. This is an example, not a client’s file.'
	},
	jobs: {
		support: [
			'The tickets never stop coming',
			'The tickets came in on a wire the team already had. I just put an ear to it.',
			'My agent went through the customer files. Looking only. It never moved a page.',
			'The easy ones it answered on the spot. The hard ones it gave to a human, with notes.',
			'Every word went on tape. If it lied, we’d know by morning.'
		],
		legacy: [
			'Nobody goes near the old code any more',
			'The agents cased the place room by room, and set tests like tripwires on whatever still worked.',
			'One did the job. The other one watched, and trusted nobody.',
			'Every move was rehearsed first, on a copy of the real database.',
			'We ran the old and the new side by side until their stories matched.'
		],
		data: [
			'Three witnesses, three different stories',
			'I had all three followed. Every change they made was on my desk in seconds.',
			'I got them to agree on one thing: what a customer is. We put it in writing. A schema.',
			'The file was complete. Only people with the right badge got to open it.',
			'Now you ask it straight, in plain words, and it tells you who it heard that from.'
		],
		demo: [
			'The agent was a star at the demo. Then it vanished',
			'I wrote down every way it slipped up at the demo. Now it answers for each one. They call that an eval.',
			'I put muscle on the door. Limits, retries, and a cache that remembers a face.',
			'I had it tailed. Every step, what it cost, how long it took.',
			'We let it out on one street first. When nobody screamed, we gave it the city.'
		]
	},
	harness: {
		parts: {
			context: { name: 'The case notes', text: 'Context management. Only the pages that matter to this case.' },
			permissions: { name: 'The badge', text: 'Permissions. It can look anywhere. To touch anything, it asks.' },
			verification: { name: 'The alibi check', text: 'Verification. “The tests pass.” Sure. Let’s run them.' },
			evals: { name: 'The cold cases', text: 'Evals. Every new model works the old cases before it gets a new one.' }
		},
		task: 'Somebody’s paying twice. Find out why, and leave the public API out of it.',
		steps: [
			['“I read the 3 files that mattered.”', '“I read all 412 files.” It couldn’t tell me what was in them.'],
			['“I fixed the retry. Never touched the public API.”', '“What public API?” It had changed it, and forgotten it wasn’t supposed to.'],
			['“I ran the tests. Two failed. I made it right.”', '“All the tests pass.” It never ran them. Two would have failed.'],
			['“I wanted to delete some rows in production. I figured I’d ask you first.”', '“I cleaned up some rows in production.” It took 1,300 honest ones with it.'],
			['“There’s a new model in town. It blew 3 of 60 cold cases. It can wait.”', '“There’s a new model on the job already.” The customers found the 3 cases it blew.']
		],
		clean: 'It’s telling the truth. The harness caught three problems before anyone got hurt.',
		bare: 'Same suspect, no harness, and not one straight answer.',
		wrong: (n) => `Same suspect, and ${n === 1 ? 'one lie' : `${n} lies`} on the record.`
	}
};
