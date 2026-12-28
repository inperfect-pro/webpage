import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `New quest! ${problem}. Ready, player one?`,
		outro: 'Level clear! This was a practice level, not a real client’s system.'
	},
	jobs: {
		support: [
			'Support tickets keep respawning',
			'New tickets slide down a pipe your team has already built.',
			'The agent opens the save file to look up the player. Read-only, so no cheating.',
			'It beats the easy tickets by itself. Hard ones go to a human, with a strategy guide.',
			'Every move is recorded, so you can watch the replay and give it a score.'
		],
		legacy: [
			'Nobody dares enter the legacy dungeon',
			'Agents draw a map of the dungeon, and place checkpoints (tests) on what still works.',
			'Two-player mode. One agent changes a room while the other hunts for traps.',
			'Every change is tried in a practice level, with a copy of the real database.',
			'Old game and new game run side by side until the scores match.'
		],
		data: [
			'Our data is locked in three castles',
			'Every change pops out of each castle as it happens. No castle gets demolished.',
			'One rulebook (a shared schema) says what a customer or an order is.',
			'Doors open to the joined data, but only for players who already hold the key.',
			'Ask in plain words, and see which castle the answer came from.'
		],
		demo: [
			'Our agent beat the demo, then got stuck on level one',
			'Every way it lost in the demo becomes a level it has to beat (an eval).',
			'Extra lives, a speed limit and a memory card go in front of the model.',
			'The scoreboard shows each step, what it cost and how long it took.',
			'A few players get early access. Then it’s open to everyone.'
		]
	},
	harness: {
		parts: {
			context: { name: 'Mini-map', text: 'Context management. Shows only the rooms that matter.' },
			permissions: { name: 'Pause button', text: 'Permissions. The game stops and asks before any move you can’t undo.' },
			verification: { name: 'Shield', text: 'Verification. Runs the tests, so the hit lands here and not on your users.' },
			evals: { name: 'Practice mode', text: 'Evals. A new model replays the old levels first.' }
		},
		task: 'Quest: payments are charged twice. Fix it, but don’t touch the public API.',
		steps: [
			['Checks the map and opens the 3 rooms that matter.', 'Opens all 412 rooms and gets lost.'],
			['Fixes the retry bug. The public API is safe.', 'Forgets the quest and smashes the public API.'],
			['Runs the tests. 2 hits blocked. Tries again and wins.', 'Shouts “You win!” without playing. 2 tests would have failed.'],
			['Wants to delete duplicate rows in production. Pauses and asks you.', 'Deletes the duplicates in production, plus 1,300 real rows. No undo.'],
			['New model! It loses 3 of 60 old levels, so it stays in practice.', 'New model! It goes straight into the real game. Customers hit the 3 bugs.']
		],
		clean: 'You win! The harness blocked three hits.',
		bare: 'Game over. Same hero, no gear.',
		wrong: (n) => `Same hero, ${n === 1 ? 'one hit' : `${n} hits`} taken.`
	}
};
