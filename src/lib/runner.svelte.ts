import type { Scenario } from './data/content.ts';
import { voiced, type Voice } from './voice.ts';

const STEP_MS = 2800;

interface Hooks {
	assemble?: (scenario: Scenario) => void;
	step?: (scenario: Scenario, step: number) => void;
	release?: () => void;
}

/** Plays a scenario one step at a time. Step `steps.length` means it has shipped. */
export class Runner {
	// Raw, because buttons compare it by identity and a proxy would never match.
	active = $state.raw<Scenario | null>(null);
	reached = $state(-1);
	private timers: ReturnType<typeof setTimeout>[] = [];

	constructor(private hooks: Hooks = {}) {}

	/** Ids lit by the current step. Everything is lit once it has shipped. */
	get lights(): string[] {
		if (!this.active || this.reached < 0) return [];
		return this.active.steps[this.reached]?.lights ?? this.active.layers.flat();
	}

	play(scenario: Scenario, still: boolean) {
		this.stop();
		this.active = scenario;
		this.reached = -1;
		this.hooks.assemble?.(scenario);
		if (still) return this.goTo(0);
		for (let i = 0; i <= scenario.steps.length; i++)
			this.timers.push(setTimeout(() => this.goTo(i), 1000 + i * STEP_MS));
	}

	/** Choosing a step by hand stops the run there, to read at leisure. */
	revisit(step: number) {
		this.stop();
		this.goTo(step);
	}

	release() {
		this.stop();
		this.active = null;
		this.reached = -1;
		this.hooks.release?.();
	}

	stop() {
		this.timers.forEach(clearTimeout);
		this.timers = [];
	}

	private goTo(step: number) {
		if (!this.active) return;
		this.reached = step;
		this.hooks.step?.(this.active, step);
	}
}

/** What the caption says before the first step and after the last. */
export interface Frame {
	intro: (problem: string) => string;
	outro: string;
}

const plain: Frame = {
	intro: (problem) => `${problem}? Here’s one way in.`,
	outro: 'And it’s live. This is an example design, not a client’s system.'
};

/** Every line the caption can show, so the page can keep room for the longest. */
export const captions = (all: Scenario[], f = plain) => [
	...all.flatMap((s) => [f.intro(s.problem), ...s.steps.map((x) => x.text)]),
	f.outro
];

export function caption(s: Scenario, reached: number, f = plain) {
	return reached < 0 ? f.intro(s.problem) : (s.steps[reached]?.text ?? f.outro);
}

/** What a themed page needs to tell the scenarios: the list, the one being told, and its caption. */
export class Desk {
	readonly jobs: Scenario[];
	/** Every caption there can be, so the page can keep room for the longest. */
	readonly lines: string[];
	private runner = new Runner();

	constructor(private voice: Voice) {
		this.jobs = voiced(voice);
		this.lines = captions(this.jobs, voice.frame);
	}

	/** The first job is on show until someone picks one. */
	get job() {
		return this.runner.active ?? this.jobs[0];
	}
	/** Null until someone picks a job, which draws the whole system at work. */
	get reached() {
		return this.runner.active ? this.runner.reached : null;
	}
	get line() {
		return caption(this.job, this.runner.reached, this.voice.frame);
	}
	pick(job: Scenario) {
		this.runner.play(job, matchMedia('(prefers-reduced-motion: reduce)').matches);
	}
	revisit(step: number) {
		this.runner.active ??= this.jobs[0];
		this.runner.revisit(step);
	}
	stop() {
		this.runner.stop();
	}
}
