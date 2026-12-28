import { flavours, groups, profile, record, scenarios, techs, type GroupId, type Tech } from '../data/content.ts';
import { parts, type PartId } from '../harness.ts';

/**
 * The prompt: what a typed line means, how it can be completed, and what the
 * agent says to free text. All of it is plain matching. No model is called.
 */
export type Colour = 'green' | 'amber' | 'ice';
export const colours: Colour[] = ['green', 'amber', 'ice'];

export type LinkName = keyof typeof profile.links;
const linkNames = Object.keys(profile.links) as LinkName[];

export type Command =
	| { kind: 'empty' | 'whoami' | 'jobs' | 'harness' | 'log' | 'contact' | 'clear' | 'exit' | 'matrix' | 'help' }
	| { kind: 'run'; job: number }
	| { kind: 'switch'; part: PartId; on: boolean }
	| { kind: 'stack'; group?: GroupId }
	| { kind: 'open'; link: LinkName }
	| { kind: 'colour'; colour: Colour }
	| { kind: 'spin'; shape?: string }
	| { kind: 'say'; lines: string[]; agent?: boolean; next?: string[] };

export const help: [string, string][] = [
	['whoami', 'who Jaro is, in short'],
	['jobs', 'four example jobs for an agent'],
	['run 1..4', 'run one of them, step by step'],
	['harness', 'an agent run with four safety switches'],
	['off <part>', `switch a part off: ${parts.map((p) => p.id).join(', ')}`],
	['on <part>', 'switch it back on'],
	['stack [group]', `the tools: ${groups.map((g) => g.id).join(', ')}`],
	['log', 'where Jaro has worked'],
	['contact', 'how to get in touch'],
	['open <site>', 'linkedin, github, udemy or facebook'],
	['colour <name>', `the screen: ${colours.join(', ')}`],
	['spin <shape>', 'the thing at the top: knot, donut, cube'],
	['clear', 'close the answers'],
	['exit', 'leave, and pick another flavour']
];

/** Every full line that Tab can complete to, most useful first. */
export const lines = [
	'help',
	'whoami',
	'jobs',
	...scenarios.map((_, i) => `run ${i + 1}`),
	'harness',
	...parts.map((p) => `off ${p.id}`),
	...parts.map((p) => `on ${p.id}`),
	'stack',
	...groups.map((g) => `stack ${g.id}`),
	'log',
	'contact',
	...linkNames.map((l) => `open ${l.toLowerCase()}`),
	...colours.map((c) => `colour ${c}`),
	'spin knot',
	'spin donut',
	'spin cube',
	'matrix',
	'sudo hire jaro',
	'clear',
	'exit'
];

/** Ready to press, for anyone who would rather not type. */
export const suggestions = ['help', 'run 2', 'off permissions', 'what did you do at UBS?', 'do you know Kafka?', 'what is a harness?', 'matrix'];

export const complete = (typed: string) => {
	const start = typed.trimStart().toLowerCase();
	return start ? lines.filter((l) => l.startsWith(start) && l !== start) : [];
};

/** What Tab turns the line into: the longest start that all candidates share, or the first of them. */
export function tab(typed: string) {
	const found = complete(typed);
	if (!found.length) return typed;
	let shared = found[0];
	for (const f of found) while (!f.startsWith(shared)) shared = shared.slice(0, -1);
	return shared.length > typed.trimStart().length ? shared : found[0];
}

const say = (...text: string[]): Command => ({ kind: 'say', lines: text });

export function parse(raw: string): Command {
	const line = raw.trim().replace(/\s+/g, ' ');
	if (!line) return { kind: 'empty' };
	// `-h`, `--help`, `run --help` and `jobs -h` all mean the same thing.
	if (/(^| )(-h|-help|--help)$/i.test(line)) return { kind: 'help' };
	const low = line.toLowerCase();
	const [word, ...rest] = low.split(' ');
	const arg = rest.join(' ');

	switch (low) {
		case 'whoami':
		case 'about':
			return { kind: 'whoami' };
		case 'help':
		case '?':
		case 'man':
			return { kind: 'help' };
		case 'jobs':
		case 'ps':
		case 'top':
			return { kind: 'jobs' };
		case 'harness':
			return { kind: 'harness' };
		case 'log':
		case 'git log':
		case 'record':
		case 'cv':
			return { kind: 'log' };
		case 'contact':
			return { kind: 'contact' };
		case 'clear':
		case 'cls':
			return { kind: 'clear' };
		case 'exit':
		case 'logout':
		case 'quit':
		case ':q':
		case ':q!':
		case ':wq':
			return { kind: 'exit' };
		case 'matrix':
		case 'cmatrix':
			return { kind: 'matrix' };
		case 'ls':
		case 'ls -la':
		case 'ls -l':
		case 'dir':
			return say('whoami  jobs  harness  stack/  log  contact', 'Everything here is executable. Type a name to run it.');
		case 'pwd':
			return say('/home/guest/inperfect.pro/terminal');
		case 'uptime':
			return say('up for over a decade. Load average: healthy.');
		case 'make coffee':
		case 'coffee':
			return say('418: I am a terminal, not a teapot.');
		case 'vim':
		case 'vi':
		case 'emacs':
		case 'nano':
			return say(`${word}: opened, and closed again for you. You are welcome.`);
	}

	switch (word) {
		case 'run': {
			const n = Number(rest[0]);
			if (rest.length === 1 && n >= 1 && n <= scenarios.length && Number.isInteger(n)) return { kind: 'run', job: n - 1 };
			if (rest.length < 2) return say(`usage: run 1..${scenarios.length}`, 'Type jobs to see what each number does.');
			break;
		}
		case 'on':
		case 'off': {
			const part = parts.find((p) => p.id === arg);
			if (part) return { kind: 'switch', part: part.id, on: word === 'on' };
			if (rest.length < 2) return say(`usage: ${word} ${parts.map((p) => p.id).join('|')}`);
			break;
		}
		case 'stack': {
			if (!arg) return { kind: 'stack' };
			const group = groups.find((g) => g.id === arg);
			if (group) return { kind: 'stack', group: group.id };
			if (rest.length < 2) return say(`stack: no group called "${arg}". Try ${groups.map((g) => g.id).join(', ')}.`);
			break;
		}
		case 'open': {
			const link = linkNames.find((l) => l.toLowerCase() === arg);
			if (link) return { kind: 'open', link };
			if (rest.length < 2) return say(`usage: open ${linkNames.map((l) => l.toLowerCase()).join('|')}`);
			break;
		}
		case 'colour':
		case 'color': {
			const colour = colours.find((c) => c === arg);
			if (colour) return { kind: 'colour', colour };
			if (rest.length < 2) return { kind: 'say', lines: ['Pick a colour for the screen.'], next: colours.map((c) => `colour ${c}`) };
			break;
		}
		case 'spin':
			if (rest.length < 2) return { kind: 'spin', shape: rest[0] };
			break;
		case 'sudo':
			if (/hire|jaro/.test(arg)) return { kind: 'say', lines: ['[sudo] permission granted. The fastest way is a message on LinkedIn.'], next: ['open linkedin'] };
			return say('guest is not in the sudoers file. This incident will be reported to nobody.');
		case 'rm':
			return say(
				'rm: this can’t be undone, so the harness stopped it and is asking a person first.',
				'The person said no. Nothing was deleted. That is what the permissions switch is for.'
			);
		case 'cd':
			return say('You are already where you need to be. To see the other flavours, type exit.');
		case 'echo':
			return say(line.slice(5) || ' ');
		case 'cat':
			return say(`cat: ${arg || 'meow'}: it reads better as a command. Try whoami, log or stack.`);
		case 'ping':
			return { kind: 'say', lines: ['pong. For an answer from the real Jaro, use LinkedIn.'], next: ['open linkedin'] };
	}
	return { kind: 'say', agent: true, ...ask(line) };
}

export interface Answer {
	lines: string[];
	/** Lines worth typing next. */
	next?: string[];
}

/** Lower case, without accents or punctuation, with a space at both ends so whole words can be found. */
const flat = (text: string) =>
	` ${text
		.toLowerCase()
		.replace(/ł/g, 'l')
		.normalize('NFD')
		.replace(/[\u0300-\u036f’']/g, '')
		.replace(/\.(?=js)/g, '')
		.replace(/[^a-z0-9]+/g, ' ')
		.trim()} `;

const nicknames: Record<string, string[]> = {
	mcp: ['mcp'],
	postgres: ['postgres', 'postgre'],
	kubernetes: ['k8s'],
	otel: ['otel', 'open telemetry'],
	typescript: ['ts'],
	nextjs: ['next js', 'nextjs'],
	mongodb: ['mongo'],
	javascript: ['js'],
	copilot: ['copilot'],
	openai: ['gpt', 'open ai', 'chatgpt'],
	spring: ['spring boot', 'springboot'],
	react: ['reactjs'],
	git: ['github actions']
};
/** Longest names first, so that Claude Code is not taken for Claude. */
const names = techs
	.flatMap((tech) => [flat(tech.name), ...(nicknames[tech.id] ?? []).map((n) => ` ${n} `)].map((name) => ({ name, tech })))
	.sort((a, b) => b.name.length - a.name.length);

export function techsIn(question: string): Tech[] {
	let left = flat(question);
	const found: Tech[] = [];
	for (const { name, tech } of names)
		if (left.includes(name)) {
			left = left.replaceAll(name, ' | ');
			if (!found.includes(tech)) found.push(tech);
		}
	return found;
}

const mentions = (text: string, tech: Tech) => techsIn(text).includes(tech);
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** Where a technology turns up elsewhere on the page. */
export function grep(tech: Tech) {
	const jobs = scenarios.flatMap((s, i) => (s.layers.flat().includes(tech.id) ? [String(i + 1)] : []));
	const places = record.filter((r) => mentions(`${r.role} ${r.text}`, tech)).map((r) => r.place);
	const group = groups.find((g) => g.id === tech.group)!;
	return {
		group,
		jobs: jobs.length ? `example job${jobs.length > 1 ? 's' : ''} ${list(jobs)}` : 'none of the example jobs',
		places: places.length ? `named in the log at ${list([...new Set(places)])}` : 'not named in the log'
	};
}

const places: [RegExp, (typeof record)[number][]][] = [
	[/ ubs /, record.filter((r) => r.place.includes('UBS'))],
	[/ (abb|luxoft|nuclear) /, record.filter((r) => r.place.includes('ABB'))],
	[/ (circle k|circlek) /, record.filter((r) => r.place === 'Circle K')],
	[/ allegro /, record.filter((r) => r.place === 'Allegro')],
	[/ (autenti|signatures?) /, record.filter((r) => r.place === 'Autenti')],
	[/ (crypto\w*|exchange) /, record.filter((r) => r.place.startsWith('Crypto'))]
];

const jobWords: [RegExp, number][] = [
	[/ (support|tickets?|queue|helpdesk|customer service) /, 0],
	[/ (legacy|old code|rewrite|refactor\w*|monolith|migrat\w*) /, 1],
	[/ (silos?|databases|integrat\w*|join\w* data|our data) /, 2],
	[/ (demo|prototype|poc|proof of concept|production|ship) /, 3]
];

const HARNESS =
	'A harness is everything around a model that decides what it sees, what it may do, and how anyone finds out it was wrong.';

/** Subjects that are not a tool, an employer or a job. The first match wins. */
const topics: [RegExp, Answer][] = [
	[
		/ (are you (an? )?(ai|real|bot|human|llm|model|agent|robot|person|jaro)|which model|what model|who are you|what are you) /,
		{
			lines: [
				'I am a scripted agent: a list of keywords and some careful answers, running in your browser. No model is called and nothing you type is sent anywhere.',
				'The agents Jaro builds are the other kind.'
			],
			next: ['harness', 'jobs']
		}
	],
	[
		/ (salary|rates?|price|cost|charge|available|availability|notice|visa|remote|relocat\w*|where (do|does|are|is)|live|based) /,
		{ lines: ['That isn’t in my files, and I would rather not guess. Jaro can tell you on LinkedIn.'], next: ['open linkedin', 'contact'] }
	],
	[
		/ (certificat\w*|certified|degree|universit\w*|diploma|learning|studying|courses?|udemy) /,
		{ lines: ['I have no certificates on file to show you. What Jaro is studying at the moment is on his Udemy profile.'], next: ['open udemy', 'log'] }
	],
	[
		/ (harness\w*|guardrails?) /,
		{ lines: [HARNESS, 'This one has four parts: context management, permissions, verification and evals. You can switch each one off and see what breaks.'], next: ['harness', 'off permissions'] }
	],
	[
		/ (forward deployed|fde|who is|who s|whos|tell me about (jaro|him|yourself)|what do you do|what does (he|jaro) do|role|job title) /,
		{ lines: ['Jaro is a principal engineer who connects AI agents to systems that already run, and stays until it works in production.'], next: ['whoami', 'jobs'] }
	],
	[
		/ (contact|email|mail|phone|reach|hire|hiring|talk|call|linkedin|message|meet) /,
		{ lines: ['LinkedIn is the quickest way to reach Jaro. The other links are under contact.'], next: ['open linkedin', 'contact'] }
	],
	[/ (facebook|github) /, { lines: ['Both GitHub and Facebook are one command away.'], next: ['open github', 'open facebook'] }],
	[
		/ (experience|career|worked|work|years|history|background|cv|resume|employers?|companies) /,
		{
			lines: [
				'Jaro has written production software since 2015: Java first, then architecture and leading teams, and now AI agents.',
				`Latest first: ${record.map((r) => r.place).join('; ')}.`
			],
			next: ['log', 'what did you do at UBS?']
		}
	],
	[
		/ (ai|agents?|llms?|rag|prompts?|context engineering|subagents?|sub agents?) /,
		{ lines: [`At UBS, Jaro built an LLM support agent that cut support tickets by 30%. ${groups[0].note}`], next: ['stack agents', 'jobs', 'harness'] }
	],
	[
		/ (stack|tools?|technolog\w*|languages?|skills?|frameworks?|know|use) /,
		{ lines: [`There are ${techs.length} tools on the list, in ${groups.length} groups. Name one and I will look it up.`], next: ['stack', 'do you know Kafka?'] }
	],
	[/ (jobs?|help me|projects?|examples?|can you do|build) /, { lines: ['There are four example jobs here, and each one can be run. They are designs, not client systems.'], next: ['jobs', 'run 1'] }],
	[/ (hi|hello|hey|czesc|dzien dobry|good (morning|evening|afternoon)|siema) /, { lines: ['Hello. Ask me about a tool, an employer or a problem you have, or type help.'], next: ['help', 'whoami'] }],
	[/ (thanks|thank you|dzieki|cheers|great|nice|cool) /, { lines: ['exit 0. Glad it helped.'], next: ['contact'] }],
	[/ (website|site|page|source|made|svelte|flavours?|doors?) /, { lines: [`This page is one of ${flavours.length} flavours of the same site. The rest are behind the other doors.`], next: ['exit'] }]
];

/** What each part of the harness is for, when someone asks for it by name. */
const partOf = (q: string) => parts.find((p) => new RegExp(` (${p.id}|${p.id.replace(/s$/, '')}) `).test(q));

export function ask(question: string): Answer {
	const q = flat(question);
	const tools = techsIn(question);
	const where = places.find(([words]) => words.test(q))?.[1];

	if (where) {
		const answer = where.map((r) => `${r.years}, ${r.place}. ${r.role}. ${r.text}`);
		if (tools.length)
			answer.push(
				...tools.map((t) =>
					where.some((r) => mentions(`${r.role} ${r.text}`, t))
						? `So yes, ${t.name} was part of it.`
						: `The log doesn’t mention ${t.name} there, so I won’t claim it.`
				)
			);
		return { lines: answer, next: ['log', 'contact'] };
	}
	// "Which model are you?" and the like come before the tools, because tools have common names.
	if (topics[0][0].test(q)) return topics[0][1];
	if (tools.length) {
		const shown = tools.slice(0, 3);
		return {
			lines: shown.map((t) => {
				const g = grep(t);
				return `${t.name}: yes, it is in the stack under ${g.group.name.toLowerCase()}. It is ${g.places}, and it appears in ${g.jobs}.`;
			}),
			next: [`stack ${shown[0].group}`, 'log']
		};
	}
	const part = partOf(q);
	if (part) return { lines: [`${part.name}: ${part.text}`, 'It is one of the four parts of a harness. Switch it off to see what goes wrong.'], next: [`off ${part.id}`, 'harness'] };
	const topic = topics.find(([words]) => words.test(q));
	const job = jobWords.find(([words]) => words.test(q))?.[1];
	if (job !== undefined && !(topic && topics.indexOf(topic) < 6))
		return {
			lines: [
				`That sounds like example job ${job + 1}: “${scenarios[job].problem}”.`,
				scenarios[job].steps.map((s) => s.text).join(' '),
				'It is an example design, not a client’s system.'
			],
			next: [`run ${job + 1}`, 'contact']
		};
	if (topic) return topic[1];
	const single = !question.trim().includes(' ');
	return {
		lines: [
			`${single ? `${question.trim().slice(0, 40)}: command not found. ` : ''}I don’t have an answer to that. I am a scripted agent, not a model, so I only know what is on this page.`,
			'Ask about a tool, an employer, harnesses or a problem you have. For anything else, ask Jaro.'
		],
		next: ['help', 'what is a harness?', 'open linkedin']
	};
}
