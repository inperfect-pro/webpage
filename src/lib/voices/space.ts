import type { Voice } from '../voice.ts';

export const voice: Voice = {
	frame: {
		intro: (problem) => `Mission control, we have a problem. ${problem}.`,
		outro: 'Touchdown confirmed. This was a training flight, not a real client’s mission.'
	},
	jobs: {
		support: [
			'Support tickets are swarming the station',
			'Every incoming ticket rides the signal relay the team already flies.',
			'An agent pulls the account from the archive. It has read access and no thrusters.',
			'It answers routine calls itself and patches the hard ones through to a human, with notes.',
			'The black box records every answer, so any of them can be replayed and scored.'
		],
		legacy: [
			'Nobody dares board the old station',
			'Agents survey the old station module by module, and put sensors (tests) on whatever still works.',
			'One agent swaps a module while a second inspects the seals.',
			'Each swap is rehearsed in the simulator, against a copy of the real database.',
			'Old and new fly in formation until their instruments agree. Then we undock the old one.'
		],
		data: [
			'Our data is drifting on three planets',
			'Probes beam every change home from each planet. Nobody has to relocate.',
			'One star chart (a shared schema) settles what a customer or an order is.',
			'Airlocks expose the joined data, and open only for people already cleared to enter.',
			'The crew asks in plain language, and sees which planet each answer came from.'
		],
		demo: [
			'Our agent aced the demo and never left the pad',
			'Every failure from the demo becomes a simulator run it has to pass (an eval).',
			'Limits, retries and a cache go in front of the model, like a heat shield.',
			'Telemetry comes down for every step, with its cost and its delay.',
			'It flies with a small crew first. If all is well, everyone boards.'
		]
	},
	harness: {
		parts: {
			context: { name: 'Guidance', text: 'Context management. Loads only the charts this leg needs.' },
			permissions: { name: 'Flight director', text: 'Permissions. Nothing irreversible burns without a go from you.' },
			verification: { name: 'Systems check', text: 'Verification. Runs the tests before anyone calls it nominal.' },
			evals: { name: 'Simulator', text: 'Evals. A new model flies the old missions before it flies a new one.' }
		},
		task: 'The payment thruster fires twice. Fix it, and don’t touch the docking port (the public API).',
		steps: [
			['Pulls up the 3 charts that matter.', 'Loads all 412 charts. The console is buried.'],
			['Fixes the retry and leaves the docking port alone.', 'The orders have scrolled off the screen. It reshapes the docking port.'],
			['Runs the tests. 2 fail. It corrects the burn.', 'Radios “all systems nominal” without looking. 2 tests would have failed.'],
			['Wants to jettison duplicate rows in production. Holds, and asks you.', 'Jettisons the duplicates, and 1,300 real rows go out of the airlock too.'],
			['A new model arrives. It crashes 3 of 60 simulated flights, so it stays grounded.', 'A new model takes the controls untested. Passengers find the 3 flights it crashes.']
		],
		clean: 'Splashdown on target. The harness caught three problems on the way.',
		bare: 'Same pilot, no harness. Scrub the launch.',
		wrong: (n) => `Same pilot, and ${n === 1 ? 'one thing goes' : `${n} things go`} off course.`
	}
};
