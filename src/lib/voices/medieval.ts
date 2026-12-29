import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `“${problem}.” Saddle up, here is the plan.`,
		outro: 'The realm is at peace. An example quest, mind you, not a tale of a real client.'
	},
	jobs: {
		support: [
			'Pleas pile up at the castle gate',
			'Each plea for help (a support ticket) goes by wagon to the post road the realm already keeps.',
			'An agent looks the petitioner up in the archives. It may read every scroll and alter none.',
			'It answers the common pleas itself, and carries the hard ones to a human with notes.',
			'A scribe records every answer, so the council can judge them all.'
		],
		legacy: [
			'None dare enter the old code',
			'Agents map the ruins room by room, and set tests as tripwires around what still works.',
			'One agent mends a wall while a second inspects the mortar.',
			'Every repair is tried on a replica of the keep, with a copy of the true archives.',
			'Old keep and new stand side by side until their ledgers agree.'
		],
		data: [
			'Our knowledge lies in three sealed vaults',
			'Wagons bring word of every change out of each vault. No vault has to be torn down.',
			'The guilds agree on one meaning for “customer” and “order”, and seal it as a schema.',
			'Gatekeepers share the joined knowledge, and only with those who already hold a key.',
			'Anyone may ask in plain speech, and see which scroll the answer came from.'
		],
		demo: [
			'Our golem dazzled the court, then never left the workshop',
			'Every stumble the golem made at court becomes a trial it must pass (an eval).',
			'Guards at the bridge limit the crowd, retry the lost, and remember common answers.',
			'A watchman notes each step the golem takes, what it cost and how long it took.',
			'It serves one village first. When that goes well, the whole kingdom.'
		]
	},
	harness: {
		parts: {
			context: { name: 'The helm', text: 'Context management. A narrow visor keeps the eyes on what matters.' },
			permissions: { name: 'The shield', text: 'Permissions. Nothing that can’t be undone gets past it without your word.' },
			verification: { name: 'The breastplate', text: 'Verification. Tests take the blow before your users do.' },
			evals: { name: 'The sword', text: 'Evals. Proven against known foes each time the steel is reforged.' }
		},
		task: 'The toll is collected twice from the same traveller. Mend it, and leave the treaty (the public API) alone.',
		steps: [
			['Walks straight to the 3 scrolls that matter.', 'Drags all 412 scrolls out of the library, just in case.'],
			['Mends the toll and leaves the treaty untouched.', 'Buried in parchment, forgets the order and rewrites the treaty.'],
			['Runs the tests, takes 2 blows, and corrects its stance.', 'Swears that every test was won. It fought none, and would have lost 2.'],
			['Asks before striking names from the royal ledger.', 'Strikes the double entries from the royal ledger, and 1,300 honest ones too.'],
			['A new model arrives. It loses 3 of 60 known duels, so it waits.', 'A new model rides out untested. Townsfolk find the 3 duels it loses.']
		],
		clean: 'Victory. The harness turned three blows that would have landed.',
		bare: 'The same champion with no harness. Do not send him out like this.',
		wrong: (n) => `The same champion, and ${n === 1 ? 'one blow gets' : `${n} blows get`} through.`
	}
};

/** The wizard's shelf: one school of magic for each guild, and the lesson he reads from it. */
export const tomes = [
	{
		id: 'agents',
		name: 'Summoning',
		cover: '#7a3fa0',
		color: '#d6a4ff',
		lesson: '“Any apprentice can summon a spirit. A master draws the circle around it first.”'
	},
	{
		id: 'backend',
		name: 'Alchemy',
		cover: '#8a6410',
		color: '#ffd45c',
		lesson: '“Do not turn the whole mountain to gold at once. Turn one stone, then test the stone.”'
	},
	{
		id: 'data',
		name: 'Divination',
		cover: '#1f5f9c',
		color: '#7cc4ff',
		lesson: '“The crystal ball knows only what flows into it. Pour in mud, and it will foretell mud.”'
	},
	{
		id: 'frontend',
		name: 'Illusion',
		cover: '#a03058',
		color: '#ff9fc0',
		lesson: '“The finest illusion is no use if it appears after the audience has gone home.”'
	},
	{
		id: 'platform',
		name: 'Warding',
		cover: '#22704a',
		color: '#86e8b0',
		lesson: '“Set the ward before the siege, and listen to the bells while they are still quiet.”'
	}
];
